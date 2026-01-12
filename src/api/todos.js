import { client } from '../httpClient';

export const getTodos = () => {
  return client.get('/todos?userId=6330');
};

export const createTodo = title => {
  return client.post('/todos', {
    title,
    completed: false,
    userId: 6330,
  });
};

export const updateTodo = ({ id, title, completed }) => {
  return client.patch(`/todos/${id}`, {
    title,
    completed,
  });
};

export const deleteTodo = todoId => {
  return client.delete(`/todos/${todoId}`);
};

// export const clearCompleted = () => {
//   return client.delete('/todos/completed');
// };
