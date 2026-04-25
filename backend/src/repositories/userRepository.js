const db = require('../config/db');

const findByEmail = (email) => db.get('SELECT * FROM users WHERE email=?', [email]);
const findById = (id) => db.get('SELECT id,name,email,role,created_at FROM users WHERE id=?', [id]);
const findAll = () => db.all('SELECT id,name,email,role,created_at FROM users ORDER BY created_at DESC');
const create = ({ name, email, password, role }) =>
  db.run('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name, email, password, role || 'user']);
const update = (id, { name, email, role }) =>
  db.run('UPDATE users SET name=?,email=?,role=? WHERE id=?', [name, email, role, id]);
const remove = (id) => db.run('DELETE FROM users WHERE id=?', [id]);

module.exports = { findByEmail, findById, findAll, create, update, remove };
