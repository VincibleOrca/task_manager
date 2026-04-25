const taskRepo = require('../src/repositories/taskRepository');
const taskService = require('../src/services/taskService');

jest.mock('../src/repositories/taskRepository');

describe('TaskService', () => {
  beforeEach(() => jest.clearAllMocks());

  test('getAllTasks returns task list', async () => {
    const mockTasks = [{ id: 1, title: 'Test task', status: 'todo' }];
    taskRepo.findAll.mockResolvedValue(mockTasks);
    const result = await taskService.getAllTasks({});
    expect(result).toEqual(mockTasks);
    expect(taskRepo.findAll).toHaveBeenCalledTimes(1);
  });

  test('getTaskById returns task when found', async () => {
    const mockTask = { id: 1, title: 'Test', status: 'todo' };
    taskRepo.findById.mockResolvedValue(mockTask);
    const result = await taskService.getTaskById(1);
    expect(result).toEqual(mockTask);
  });

  test('getTaskById throws when not found', async () => {
    taskRepo.findById.mockResolvedValue(null);
    await expect(taskService.getTaskById(999)).rejects.toThrow('Task not found');
  });

  test('createTask creates and returns task', async () => {
    const newTask = { title: 'New', description: 'Desc', status: 'todo', priority: 'high', project_id: 1, assignee_id: 2 };
    taskRepo.create.mockResolvedValue(5);
    taskRepo.findById.mockResolvedValue({ id: 5, ...newTask });
    const result = await taskService.createTask(newTask);
    expect(result.id).toBe(5);
    expect(taskRepo.create).toHaveBeenCalledWith(newTask);
  });

  test('deleteTask throws when task not found', async () => {
    taskRepo.remove.mockResolvedValue(0);
    await expect(taskService.deleteTask(999)).rejects.toThrow('Task not found');
  });
});
