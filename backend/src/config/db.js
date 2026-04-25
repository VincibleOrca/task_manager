const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, '../../../database.sqlite');

let db;

const getDb = () => db;

const initDb = async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      manager_id INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'todo',
      priority TEXT DEFAULT 'medium',
      due_date TEXT,
      project_id INTEGER,
      assignee_id INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Seed admin
  const existing = db.exec("SELECT id FROM users WHERE email='admin@example.com'");
  if (!existing.length || !existing[0].values.length) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.run('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)',
      ['Admin User', 'admin@example.com', hash, 'admin']);
  }

  save();
  console.log('Database initialized');
};

// Save to disk after every write
const save = () => {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
};

// Helper: run a write query and save
const run = (sql, params = []) => {
  db.run(sql, params);
  save();
  const lastId = db.exec('SELECT last_insert_rowid() as id');
  return lastId[0]?.values[0]?.[0];
};

// Helper: get one row
const get = (sql, params = []) => {
  const result = db.exec(sql, params);
  if (!result.length || !result[0].values.length) return null;
  const { columns, values } = result[0];
  return Object.fromEntries(columns.map((col, i) => [col, values[0][i]]));
};

// Helper: get all rows
const all = (sql, params = []) => {
  const result = db.exec(sql, params);
  if (!result.length) return [];
  const { columns, values } = result[0];
  return values.map(row => Object.fromEntries(columns.map((col, i) => [col, row[i]])));
};

module.exports = { initDb, getDb, run, get, all, save };
