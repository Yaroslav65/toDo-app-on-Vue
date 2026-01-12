<script>
import StatusFilter from './StatusFilter.vue';
import TodoItem from './TodoItem.vue';
import Message from './Message.vue';
import { getTodos, createTodo, updateTodo, deleteTodo } from './api/todos';

export default {
  components: {
    StatusFilter,
    TodoItem,
    Message,
  },
  emits: ['update'],
  data() {
    return {
      todos: [],
      title: '',
      status: 'all',
      errorMessages: '',
    };
  },
  computed: {
    activeTodos() {
      return this.todos.filter(todo => !todo.completed);
    },
    completedTodos() {
      return this.todos.filter(todo => todo.completed);
    },
    visibleTodos() {
      switch (this.status) {
        case 'active':
          return this.activeTodos;

        case 'completed':
          return this.completedTodos;

        default:
          return this.todos;
      }
    },
  },
  mounted() {
    getTodos()
      .then(({ data }) => {
        this.todos = data;
      })
      .catch(() => {
        this.errorMessages = 'Unable to load todos';
      });
  },
  methods: {
    handleSubmit() {
      const trimmedTitle = this.title.trim();
      if (!trimmedTitle) return;

      createTodo(trimmedTitle).then(({ data }) => {
        this.todos = [...this.todos, data];
        this.title = '';
      });
    },
    updateTodo({ id, title, completed }) {
      updateTodo({ id, title, completed }).then(({ data }) => {
        this.todos = this.todos.map(todo => (todo.id !== id ? todo : data));
      });
    },
    toggleAll() {
      const hasNoCompletedTodos = this.todos.some(todo => !todo.completed);
      const newCompletionState = hasNoCompletedTodos ? true : false;

      this.todos.forEach(todo => {
        this.updateTodo({
          id: todo.id,
          title: todo.title,
          completed: newCompletionState,
        });
      });
    },
    deleteTodo(todoId) {
      deleteTodo(todoId).then(() => {
        this.todos = this.todos.filter(todo => todo.id !== todoId);
      });
    },
    clearCompleted() {
      const completedTodos = this.todos.filter(todo => todo.completed);
      const deleteTodos = completedTodos.map(todo => deleteTodo(todo.id));

      Promise.all(deleteTodos).then(() => {
        this.todos = this.todos.filter(todo => !todo.completed);
      });
    },
  },
};
</script>

<template>
  <div class="todoapp">
    <h1 class="todoapp__title">todos</h1>

    <div class="todoapp__content">
      <header class="todoapp__header">
        <button
          class="todoapp__toggle-all"
          :class="{ active: activeTodos.length === 0 }"
          @click="toggleAll"
        ></button>

        <form @submit.prevent="handleSubmit">
          <input
            type="text"
            class="todoapp__new-todo"
            placeholder="What needs to be done?"
            v-model="title"
          />
        </form>
      </header>

      <TransitionGroup name="list" tag="section" class="todoapp__main">
        <TodoItem
          v-for="(todo, index) of visibleTodos"
          :key="todo.id"
          :todo="todo"
          @update="updateTodo"
          @delete="deleteTodo(todo.id)"
        />
      </TransitionGroup>

      <footer class="todoapp__footer">
        <div class="todoapp__filters">
          <span class="todo-count"> {{ activeTodos.length }} items left </span>
          <StatusFilter v-model="status" />
        </div>

        <button
          type="button"
          class="todoapp__clear-completed"
          v-if="completedTodos.length > 0"
          @click="clearCompleted"
        >
          Clear completed
        </button>
      </footer>
    </div>

    <TransitionGroup name="fade">
      <Message
        v-if="errorMessages"
        class="is-warning"
        @hide="errorMessages = ''"
      >
        <template #default>
          <p>{{ errorMessages }}</p>
        </template>

        <template #header>
          <p>Error</p>
        </template>
      </Message>
    </TransitionGroup>
  </div>
</template>

<style>
.list-enter-active,
.list-leave-active {
  max-height: 60px;
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  max-height: 0;
  transform: scaleY(0);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
