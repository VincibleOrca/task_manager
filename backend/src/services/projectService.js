const projectRepo = require('../repositories/projectRepository');

const getAllProjects = () => projectRepo.findAll();

const getProjectById = (id) => {
  const p = projectRepo.findById(id);
  if (!p) throw new Error('Project not found');
  return p;
};

const createProject = (data) => {
  const id = projectRepo.create(data);
  return projectRepo.findById(id);
};

const updateProject = (id, data) => {
  const p = projectRepo.findById(id);
  if (!p) throw new Error('Project not found');
  projectRepo.update(id, data);
  return projectRepo.findById(id);
};

const deleteProject = (id) => {
  const changes = projectRepo.remove(id);
  if (!changes) throw new Error('Project not found');
};

module.exports = { getAllProjects, getProjectById, createProject, updateProject, deleteProject };
