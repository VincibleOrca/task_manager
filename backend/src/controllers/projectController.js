const projectService = require('../services/projectService');

const getAll = (req, res) => {
  try { res.json(projectService.getAllProjects()); }
  catch (err) { res.status(500).json({ message: err.message }); }
};

const getOne = (req, res) => {
  try { res.json(projectService.getProjectById(req.params.id)); }
  catch (err) { res.status(404).json({ message: err.message }); }
};

const create = (req, res) => {
  try { res.status(201).json(projectService.createProject({ ...req.body, manager_id: req.user.id })); }
  catch (err) { res.status(400).json({ message: err.message }); }
};

const update = (req, res) => {
  try { res.json(projectService.updateProject(req.params.id, req.body)); }
  catch (err) { res.status(400).json({ message: err.message }); }
};

const remove = (req, res) => {
  try { projectService.deleteProject(req.params.id); res.json({ message: 'Project deleted' }); }
  catch (err) { res.status(404).json({ message: err.message }); }
};

module.exports = { getAll, getOne, create, update, remove };
