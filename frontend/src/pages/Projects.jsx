import { useState, useEffect } from 'react';
import { getProjects, createProject, updateProject, deleteProject, getUsers } from '../api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';

const empty = { title: '', description: '', manager_id: '' };

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit'
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () => getProjects().then((r) => setProjects(r.data));

  useEffect(() => {
    load();
    if (user.role !== 'user') getUsers().then((r) => setUsers(r.data));
  }, [user]);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreate = () => { setForm(empty); setEditId(null); setModal('form'); };
  const openEdit = (p) => { setForm({ title: p.title, description: p.description || '', manager_id: p.manager_id || '' }); setEditId(p.id); setModal('form'); };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) await updateProject(editId, form);
      else await createProject(form);
      setModal(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    await deleteProject(id);
    load();
  };

  const canEdit = ['admin', 'manager'].includes(user.role);

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Projects</h1>
        {canEdit && (
          <button className="btn btn-primary" onClick={openCreate}>+ New Project</button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {projects.map((p) => (
          <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{p.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 6 }}>{p.description || 'No description'}</div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>
              Manager: <span style={{ color: 'var(--text)' }}>{p.manager_name || '—'}</span>
            </div>
            {canEdit && (
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button>
                {user.role === 'admin' && (
                  <button className="btn btn-danger btn-sm" onClick={() => remove(p.id)}>Delete</button>
                )}
              </div>
            )}
          </div>
        ))}
        {projects.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div style={{ fontSize: 32 }}>⬡</div>
            <p>No projects found. Create your first one!</p>
          </div>
        )}
      </div>

      {modal === 'form' && (
        <Modal title={editId ? 'Edit Project' : 'New Project'} onClose={() => setModal(null)}>
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Title</label>
              <input name="title" value={form.title} onChange={handle} required placeholder="Project title" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handle} rows={3} placeholder="Optional description" style={{ resize: 'vertical' }} />
            </div>
            {users.length > 0 && (
              <div className="form-group">
                <label>Manager</label>
                <select name="manager_id" value={form.manager_id} onChange={handle}>
                  <option value="">— Select manager —</option>
                  {users.filter((u) => ['admin', 'manager'].includes(u.role)).map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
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
