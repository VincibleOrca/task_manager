const taskRepo = require('../repositories/taskRepository');

const getAllTasks = (filters) => taskRepo.findAll(filters);

const getTaskById = (id) => {
  const task = taskRepo.findById(id);
  if (!task) throw new Error('Task not found');
  return task;
};

const createTask = (data) => {
  const id = taskRepo.create(data);
  return taskRepo.findById(id);
};

const updateTask = (id, data, user) => {
  const task = taskRepo.findById(id);
  if (!task) throw new Error('Task not found');
  if (user.role === 'user' && task.assignee_id !== user.id) throw new Error('Access denied');
  taskRepo.update(id, data);
  return taskRepo.findById(id);
};

const completeTask = (id, user) => {
  const task = taskRepo.findById(id);
  if (!task) throw new Error('Task not found');
  if (user.role === 'user' && task.assignee_id !== user.id) throw new Error('Access denied');
  taskRepo.updateStatus(id, 'done');
  return taskRepo.findById(id);
};

const deleteTask = (id) => {
  const changes = taskRepo.remove(id);
  if (!changes) throw new Error('Task not found');
};

const getStats = () => taskRepo.getStats();

module.exports = { getAllTasks, getTaskById, createTask, updateTask, completeTask, deleteTask, getStats };
