import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const { darkMode } = useSelector(state => state.ui);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [page, setPage] = useState(1);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (roleFilter !== 'all') params.role = roleFilter;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users || data || []);
      setPagination(data.pagination || { page, total: 0, pages: 1 });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, roleFilter]);

  const handleBan = async (userId, isBanned) => {
    try {
      await api.put(`/admin/users/${userId}`, { isBanned: !isBanned });
      setUsers(prev => prev.map(u => (u.id || u._id) === userId ? { ...u, isBanned: !isBanned } : u));
      toast.success(isBanned ? 'User unbanned' : 'User banned');
    } catch (e) {
      toast.error('Action failed');
    }
  };

  const inputStyle = {
    padding: '0.7rem 1rem', borderRadius: '10px', border: `1.5px solid ${border}`,
    background: inputBg, color: text, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box'
  };

  const roleBadge = { client: '#3b82f6', freelancer: '#10b981', admin: '#f59e0b' };

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1rem' }}>
        <h1 style={{ color: text, fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>👥 User Management</h1>
        <p style={{ color: sub, marginBottom: '2rem' }}>{pagination.total} registered users</p>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <input style={{ ...inputStyle, flex: '1 1 200px' }} placeholder="Search by name or email..." value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchUsers()}
          />
          {['all', 'freelancer', 'client', 'admin'].map(r => (
            <button key={r} onClick={() => { setRoleFilter(r); setPage(1); }} style={{
              padding: '0.7rem 1.2rem', borderRadius: '10px', border: `1px solid ${border}`,
              background: roleFilter === r ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : (darkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9'),
              color: roleFilter === r ? '#fff' : sub, fontWeight: 600, cursor: 'pointer',
              fontSize: '0.85rem', textTransform: 'capitalize'
            }}>{r}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: sub }}>⏳ Loading users...</div>
        ) : (
          <div style={{ background: card, borderRadius: '16px', border: `1px solid ${border}`, overflow: 'hidden', backdropFilter: 'blur(12px)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                  {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} style={{ color: sub, fontWeight: 600, fontSize: '0.8rem', padding: '1rem', textAlign: 'left' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id || u._id} style={{ borderBottom: `1px solid ${border}`, transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'U')}&size=36&background=3b82f6&color=fff`}
                          alt={u.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                          <p style={{ color: text, fontWeight: 600, margin: 0, fontSize: '0.9rem' }}>{u.name}</p>
                          <p style={{ color: sub, margin: 0, fontSize: '0.78rem' }}>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        background: `${roleBadge[u.role] || '#94a3b8'}20`,
                        color: roleBadge[u.role] || '#94a3b8',
                        padding: '0.2rem 0.7rem', borderRadius: '6px', fontWeight: 600, fontSize: '0.8rem', textTransform: 'capitalize'
                      }}>{u.role}</span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        background: u.isBanned ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
                        color: u.isBanned ? '#ef4444' : '#10b981',
                        padding: '0.2rem 0.7rem', borderRadius: '6px', fontWeight: 600, fontSize: '0.8rem'
                      }}>{u.isBanned ? 'Banned' : u.isEmailVerified ? 'Active' : 'Unverified'}</span>
                    </td>
                    <td style={{ padding: '1rem', color: sub, fontSize: '0.82rem' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link to={`/profile/${u.id || u._id}`} style={{
                          padding: '0.3rem 0.7rem', borderRadius: '6px', border: `1px solid ${border}`,
                          color: '#3b82f6', fontWeight: 600, fontSize: '0.78rem', textDecoration: 'none'
                        }}>View</Link>
                        {u.role !== 'admin' && (
                          <button onClick={() => handleBan(u.id || u._id, u.isBanned)} style={{
                            padding: '0.3rem 0.7rem', borderRadius: '6px', border: 'none',
                            background: u.isBanned ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                            color: u.isBanned ? '#10b981' : '#ef4444',
                            fontWeight: 600, cursor: 'pointer', fontSize: '0.78rem'
                          }}>{u.isBanned ? 'Unban' : 'Ban'}</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem', color: sub }}>No users found</div>
            )}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)} style={{
                padding: '0.5rem 1rem', borderRadius: '8px', border: `1px solid ${border}`,
                background: p === page ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : card,
                color: p === page ? '#fff' : text, fontWeight: 600, cursor: 'pointer'
              }}>{p}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
