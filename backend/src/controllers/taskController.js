const taskService = require('../services/taskService');

const wrap = (fn) => (req, res) => {
  try { res.json(fn(req, res)); }
  catch (err) { res.status(400).json({ message: err.message }); }
};

const getAll = (req, res) => {
  try {
    const filters = {};
    if (req.query.project_id) filters.project_id = req.query.project_id;
    if (req.query.status)     filters.status = req.query.status;
    if (req.user.role === 'user') filters.assignee_id = req.user.id;
    res.json(taskService.getAllTasks(filters));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getOne = (req, res) => {
  try { res.json(taskService.getTaskById(req.params.id)); }
  catch (err) { res.status(404).json({ message: err.message }); }
};

const create = (req, res) => {
  try { res.status(201).json(taskService.createTask(req.body)); }
  catch (err) { res.status(400).json({ message: err.message }); }
};

const update = (req, res) => {
  try { res.json(taskService.updateTask(req.params.id, req.body, req.user)); }
  catch (err) { res.status(400).json({ message: err.message }); }
};

const complete = (req, res) => {
  try { res.json(taskService.completeTask(req.params.id, req.user)); }
  catch (err) { res.status(400).json({ message: err.message }); }
};

const remove = (req, res) => {
  try { taskService.deleteTask(req.params.id); res.json({ message: 'Task deleted' }); }
  catch (err) { res.status(404).json({ message: err.message }); }
};

const stats = (req, res) => {
  try { res.json(taskService.getStats()); }
  catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getAll, getOne, create, update, complete, remove, stats };
