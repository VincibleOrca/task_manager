const db = require('../config/db');

const findAll = () => db.all(`
  SELECT p.*, u.name AS manager_name FROM projects p
  LEFT JOIN users u ON p.manager_id=u.id ORDER BY p.created_at DESC`);
const findById = (id) => db.get(`
  SELECT p.*, u.name AS manager_name FROM projects p
  LEFT JOIN users u ON p.manager_id=u.id WHERE p.id=?`, [id]);
const create = ({ title, description, manager_id }) =>
  db.run('INSERT INTO projects (title,description,manager_id) VALUES (?,?,?)', [title, description||null, manager_id||null]);
const update = (id, { title, description, manager_id }) =>
  db.run('UPDATE projects SET title=?,description=?,manager_id=? WHERE id=?', [title, description||null, manager_id||null, id]);
const remove = (id) => db.run('DELETE FROM projects WHERE id=?', [id]);

module.exports = { findAll, findById, create, update, remove };
