import { useState, useEffect } from 'react';
import { getUsers, updateUser, deleteUser } from '../api';
import Modal from '../components/Modal';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'user' });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () => getUsers().then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openEdit = (u) => {
    setForm({ name: u.name, email: u.email, role: u.role });
    setEditId(u.id);
    setModal('edit');
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateUser(editId, form);
      setModal(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this user?')) return;
    await deleteUser(id);
    load();
  };

  const roleCount = (role) => users.filter((u) => u.role === role).length;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">⚙ Admin Panel</h1>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Admins', count: roleCount('admin'), color: '#c084fc' },
          { label: 'Managers', count: roleCount('manager'), color: 'var(--accent)' },
          { label: 'Users', count: roleCount('user'), color: 'var(--text2)' },
        ].map(({ label, count, color }) => (
          <div key={label} className="card" style={{ borderLeft: `3px solid ${color}` }}>
            <div style={{ fontSize: 28, fontWeight: 700, color }}>{count}</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
          All Users ({users.length})
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={{ color: 'var(--text2)', fontFamily: 'DM Mono, monospace', fontSize: 13 }}>#{u.id}</td>
                <td style={{ fontWeight: 500 }}>{u.name}</td>
                <td style={{ color: 'var(--text2)' }}>{u.email}</td>
                <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                <td style={{ color: 'var(--text2)', fontFamily: 'DM Mono, monospace', fontSize: 13 }}>
                  {new Date(u.created_at).toLocaleDateString()}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(u.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={6} className="empty-state"><p>No users found</p></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal === 'edit' && (
        <Modal title="Edit User" onClose={() => setModal(null)}>
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Name</label>
              <input name="name" value={form.name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select name="role" value={form.role} onChange={handle}>
                <option value="user">User</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Update'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
