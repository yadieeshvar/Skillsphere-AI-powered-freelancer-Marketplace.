import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';

export default function AdminDashboard() {
  const { darkMode } = useSelector(s => s.ui);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const card = darkMode ? 'rgba(30,41,59,0.8)' : 'rgba(255,255,255,0.9)';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users?limit=8')
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data.users || []);
      } catch (e) {}
      setLoading(false);
    };
    fetchData();
  }, []);

  const statCards = stats ? [
    { icon: '👥', label: 'Total Users', value: stats.totalUsers, color: '#3b82f6' },
    { icon: '🧑‍💻', label: 'Freelancers', value: stats.totalFreelancers, color: '#8b5cf6' },
    { icon: '💼', label: 'Clients', value: stats.totalClients, color: '#06b6d4' },
    { icon: '📋', label: 'Total Jobs', value: stats.totalJobs, color: '#10b981' },
    { icon: '💰', label: 'Revenue', value: `$${(stats.totalRevenue || 0).toLocaleString()}`, color: '#f59e0b' },
    { icon: '⏳', label: 'Pending Approvals', value: stats.pendingApprovals, color: '#ef4444' },
  ] : [];

  const roleColors = { admin: '#ef4444', client: '#3b82f6', freelancer: '#10b981' };

  const handleToggleActive = async (userId, currentStatus) => {
    await api.put(`/admin/users/${userId}/status`, { isActive: !currentStatus });
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: !currentStatus } : u));
  };

  return (
    <div style={{ background: bg, minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem' }}>

        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: text, margin: 0 }}>🛡️ Admin Dashboard</h1>
          <p style={{ color: sub, marginTop: '0.25rem' }}>Monitor and manage the SkillSphere platform</p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div style={{ color: sub, textAlign: 'center', padding: '3rem' }}>Loading platform data...</div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
              {statCards.map(s => (
                <div key={s.label} style={{
                  background: card, borderRadius: '16px', border: `1px solid ${border}`,
                  padding: '1.25rem', backdropFilter: 'blur(20px)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.06)'
                }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{s.icon}</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ color: sub, fontSize: '0.8rem', fontWeight: 500 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Users Table */}
            <div style={{ background: card, borderRadius: '16px', border: `1px solid ${border}`, padding: '1.5rem', backdropFilter: 'blur(20px)' }}>
              <h2 style={{ color: text, fontWeight: 700, marginBottom: '1.25rem', fontSize: '1.1rem' }}>👥 Recent Users</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['User', 'Email', 'Role', 'Status', 'Actions'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '0.75rem 1rem', color: sub, fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `1px solid ${border}` }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} style={{ transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(59,130,246,0.03)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '0.875rem 1rem', borderBottom: `1px solid ${border}` }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, flexShrink: 0 }}>
                              {u.name?.charAt(0)}
                            </div>
                            <span style={{ fontWeight: 600, color: text, fontSize: '0.875rem' }}>{u.name}</span>
                          </div>
                        </td>
                        <td style={{ padding: '0.875rem 1rem', borderBottom: `1px solid ${border}`, color: sub, fontSize: '0.8rem' }}>{u.email}</td>
                        <td style={{ padding: '0.875rem 1rem', borderBottom: `1px solid ${border}` }}>
                          <span style={{
                            padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700,
                            background: `${roleColors[u.role] || '#94a3b8'}22`, color: roleColors[u.role] || '#94a3b8'
                          }}>{u.role}</span>
                        </td>
                        <td style={{ padding: '0.875rem 1rem', borderBottom: `1px solid ${border}` }}>
                          <span style={{
                            padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700,
                            background: u.active ? '#10b98122' : '#ef444422',
                            color: u.active ? '#10b981' : '#ef4444'
                          }}>{u.active ? 'Active' : 'Suspended'}</span>
                        </td>
                        <td style={{ padding: '0.875rem 1rem', borderBottom: `1px solid ${border}` }}>
                          <button onClick={() => handleToggleActive(u.id, u.active)} style={{
                            padding: '0.3rem 0.75rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600,
                            background: u.active ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.12)',
                            color: u.active ? '#ef4444' : '#10b981'
                          }}>{u.active ? 'Suspend' : 'Activate'}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
