const db = require('../config/db');

const findAll = (filters = {}) => {
  let sql = `SELECT t.*, u.name AS assignee_name, p.title AS project_title
    FROM tasks t LEFT JOIN users u ON t.assignee_id=u.id
    LEFT JOIN projects p ON t.project_id=p.id WHERE 1=1`;
  const params = [];
  if (filters.project_id) { sql += ' AND t.project_id=?'; params.push(filters.project_id); }
  if (filters.assignee_id) { sql += ' AND t.assignee_id=?'; params.push(filters.assignee_id); }
  if (filters.status) { sql += ' AND t.status=?'; params.push(filters.status); }
  sql += ' ORDER BY t.created_at DESC';
  return db.all(sql, params);
};
const findById = (id) => db.get(`
  SELECT t.*, u.name AS assignee_name, p.title AS project_title
  FROM tasks t LEFT JOIN users u ON t.assignee_id=u.id
  LEFT JOIN projects p ON t.project_id=p.id WHERE t.id=?`, [id]);
const create = ({ title, description, status, priority, due_date, project_id, assignee_id }) =>
  db.run('INSERT INTO tasks (title,description,status,priority,due_date,project_id,assignee_id) VALUES (?,?,?,?,?,?,?)',
    [title, description||null, status||'todo', priority||'medium', due_date||null, project_id||null, assignee_id||null]);
const update = (id, { title, description, status, priority, due_date, project_id, assignee_id }) =>
  db.run('UPDATE tasks SET title=?,description=?,status=?,priority=?,due_date=?,project_id=?,assignee_id=? WHERE id=?',
    [title, description||null, status, priority, due_date||null, project_id||null, assignee_id||null, id]);
const updateStatus = (id, status) => db.run('UPDATE tasks SET status=? WHERE id=?', [status, id]);
const remove = (id) => db.run('DELETE FROM tasks WHERE id=?', [id]);
const getStats = () => db.get(`SELECT COUNT(*) AS total,
  SUM(CASE WHEN status='todo' THEN 1 ELSE 0 END) AS todo,
  SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) AS in_progress,
  SUM(CASE WHEN status='done' THEN 1 ELSE 0 END) AS done FROM tasks`);

module.exports = { findAll, findById, create, update, updateStatus, remove, getStats };
