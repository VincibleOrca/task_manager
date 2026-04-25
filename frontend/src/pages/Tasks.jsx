import { useState, useEffect } from 'react';
import { getTasks, createTask, updateTask, deleteTask, completeTask, getProjects, getUsers } from '../api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';

const empty = { title: '', description: '', status: 'todo', priority: 'medium', due_date: '', project_id: '', assignee_id: '' };
const STATUSES = ['todo', 'in_progress', 'done'];
const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState('kanban');
  const [filter, setFilter] = useState({ project_id: '', status: '' });
  const [loading, setLoading] = useState(false);

  const load = () => getTasks(filter).then((r) => setTasks(r.data));

  useEffect(() => { load(); }, [filter]);
  useEffect(() => {
    getProjects().then((r) => setProjects(r.data));
    if (user.role !== 'user') getUsers().then((r) => setUsers(r.data));
  }, [user]);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreate = () => { setForm(empty); setEditId(null); setModal('form'); };
  const openEdit = (t) => {
    setForm({
      title: t.title, description: t.description || '', status: t.status,
      priority: t.priority, due_date: t.due_date ? t.due_date.split('T')[0] : '',
      project_id: t.project_id || '', assignee_id: t.assignee_id || ''
    });
    setEditId(t.id);
    setModal('form');
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) await updateTask(editId, form);
      else await createTask(form);
      setModal(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id) => {
    await completeTask(id);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this task?')) return;
    await deleteTask(id);
    load();
  };

  const canManage = ['admin', 'manager'].includes(user.role);

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          {/* View toggle */}
          <div style={{ display: 'flex', background: 'var(--bg3)', borderRadius: 8, padding: 4 }}>
            {['kanban', 'table'].map((v) => (
              <button key={v} onClick={() => setView(v)} style={{
                padding: '6px 14px', borderRadius: 6, border: 'none', cursor: 'pointer',
                background: view === v ? 'var(--accent)' : 'transparent',
                color: view === v ? '#fff' : 'var(--text2)', fontSize: 13, fontWeight: 500, transition: 'all 0.2s'
              }}>{v === 'kanban' ? '▦ Kanban' : '☰ Table'}</button>
            ))}
          </div>
          {canManage && (
            <button className="btn btn-primary" onClick={openCreate}>+ New Task</button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <select value={filter.project_id} onChange={(e) => setFilter({ ...filter, project_id: e.target.value })}
          style={{ maxWidth: 200 }}>
          <option value="">All Projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
        <select value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          style={{ maxWidth: 160 }}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>

      {/* KANBAN VIEW */}
      {view === 'kanban' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {STATUSES.map((status) => (
            <div key={status}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{tasksByStatus(status).length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {tasksByStatus(status).map((task) => (
                  <TaskCard key={task.id} task={task} canManage={canManage} user={user}
                    onEdit={() => openEdit(task)}
                    onComplete={() => handleComplete(task.id)}
                    onDelete={() => remove(task.id)} />
                ))}
                {tasksByStatus(status).length === 0 && (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text2)', fontSize: 13, border: '1px dashed var(--border)', borderRadius: 10 }}>
                    Empty
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TABLE VIEW */}
      {view === 'table' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Project</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td style={{ fontWeight: 500 }}>{task.title}</td>
                  <td style={{ color: 'var(--text2)' }}>{task.project_title || '—'}</td>
                  <td style={{ color: 'var(--text2)' }}>{task.assignee_name || '—'}</td>
                  <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                  <td><span className={`badge badge-${task.status}`}>{STATUS_LABELS[task.status]}</span></td>
                  <td style={{ color: 'var(--text2)', fontFamily: 'DM Mono, monospace', fontSize: 13 }}>
                    {task.due_date ? task.due_date.split('T')[0] : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {task.status !== 'done' && (
                        <button className="btn btn-success btn-sm" onClick={() => handleComplete(task.id)}>✓</button>
                      )}
                      {canManage && <button className="btn btn-ghost btn-sm" onClick={() => openEdit(task)}>Edit</button>}
                      {canManage && <button className="btn btn-danger btn-sm" onClick={() => remove(task.id)}>✕</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr><td colSpan={7} className="empty-state"><p>No tasks found</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* FORM MODAL */}
      {modal === 'form' && (
        <Modal title={editId ? 'Edit Task' : 'New Task'} onClose={() => setModal(null)}>
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Title</label>
              <input name="title" value={form.title} onChange={handle} required placeholder="Task title" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handle} rows={2} placeholder="Optional" style={{ resize: 'vertical' }} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={form.status} onChange={handle}>
                  {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select name="priority" value={form.priority} onChange={handle}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Project</label>
                <select name="project_id" value={form.project_id} onChange={handle}>
                  <option value="">— None —</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input name="due_date" type="date" value={form.due_date} onChange={handle} />
              </div>
            </div>
            {users.length > 0 && (
              <div className="form-group">
                <label>Assign To</label>
                <select name="assignee_id" value={form.assignee_id} onChange={handle}>
                  <option value="">— Unassigned —</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : editId ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function TaskCard({ task, canManage, user, onEdit, onComplete, onDelete }) {
  const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
  return (
    <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontWeight: 500, fontSize: 14 }}>{task.title}</div>
      {task.description && (
        <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{task.description}</div>
      )}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        {task.project_title && <span style={{ fontSize: 11, color: 'var(--text2)' }}>⬡ {task.project_title}</span>}
      </div>
      {task.assignee_name && (
        <div style={{ fontSize: 12, color: 'var(--text2)' }}>👤 {task.assignee_name}</div>
      )}
      {task.due_date && (
        <div style={{ fontSize: 12, color: 'var(--text2)', fontFamily: 'DM Mono, monospace' }}>
          📅 {task.due_date.split('T')[0]}
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
        {task.status !== 'done' && (
          <button className="btn btn-success btn-sm" style={{ flex: 1 }} onClick={onComplete}>✓ Done</button>
        )}
        {canManage && <button className="btn btn-ghost btn-sm" onClick={onEdit}>Edit</button>}
        {canManage && <button className="btn btn-danger btn-sm" onClick={onDelete}>✕</button>}
      </div>
    </div>
  );
}
