import { useState, useEffect } from 'react';
import { getTaskStats, getTasks, getProjects } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    if (user.role !== 'user') {
      getTaskStats().then((r) => setStats(r.data)).catch(() => {});
    }
    getTasks().then((r) => setRecentTasks(r.data.slice(0, 5))).catch(() => {});
    getProjects().then((r) => setProjects(r.data.slice(0, 4))).catch(() => {});
  }, [user]);

  const statCards = stats ? [
    { label: 'Total Tasks', value: stats.total, color: 'var(--accent)' },
    { label: 'To Do', value: stats.todo, color: 'var(--text2)' },
    { label: 'In Progress', value: stats.in_progress, color: 'var(--warning)' },
    { label: 'Done', value: stats.done, color: '#4ade80' },
  ] : [];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">👋 Welcome back, {user.name.split(' ')[0]}</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>Here's what's happening with your projects.</p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
          {statCards.map(({ label, value, color }) => (
            <div key={label} className="card" style={{ borderLeft: `3px solid ${color}` }}>
              <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Recent Tasks */}
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Recent Tasks</h2>
          {recentTasks.length === 0 ? (
            <div className="empty-state"><p>No tasks yet</p></div>
          ) : (
            recentTasks.map((task) => (
              <div key={task.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 0', borderBottom: '1px solid var(--border)'
              }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{task.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{task.project_title || '—'}</div>
                </div>
                <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
              </div>
            ))
          )}
        </div>

        {/* Projects */}
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Projects</h2>
          {projects.length === 0 ? (
            <div className="empty-state"><p>No projects yet</p></div>
          ) : (
            projects.map((project) => (
              <div key={project.id} style={{
                padding: '10px 0', borderBottom: '1px solid var(--border)'
              }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{project.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
                  Manager: {project.manager_name || '—'}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
