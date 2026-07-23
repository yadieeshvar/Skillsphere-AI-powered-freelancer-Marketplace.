import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function AdminJobsPage() {
  const { darkMode } = useSelector(state => state.ui);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [page, setPage] = useState(1);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await api.get('/admin/jobs', { params });
      setJobs(data.jobs || data || []);
      setPagination(data.pagination || { page, total: 0, pages: 1 });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, [page, statusFilter]);

  const handleClose = async (jobId) => {
    try {
      await api.put(`/admin/jobs/${jobId}`, { status: 'closed' });
      setJobs(prev => prev.map(j => (j.job?.id || j.job?._id || j.id || j._id) === jobId ? { ...j, job: { ...(j.job || j), status: 'closed' } } : j));
      toast.success('Job closed');
    } catch (e) {
      toast.error('Action failed');
    }
  };

  const statusColors = {
    open: '#10b981', closed: '#94a3b8', in_progress: '#f59e0b', completed: '#3b82f6'
  };

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1rem' }}>
        <h1 style={{ color: text, fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>💼 Job Management</h1>
        <p style={{ color: sub, marginBottom: '2rem' }}>{pagination.total} jobs total</p>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['all', 'open', 'closed', 'in_progress', 'completed'].map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }} style={{
              padding: '0.6rem 1.2rem', borderRadius: '10px', border: `1px solid ${border}`,
              background: statusFilter === s ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : (darkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9'),
              color: statusFilter === s ? '#fff' : sub, fontWeight: 600, cursor: 'pointer',
              fontSize: '0.85rem', textTransform: 'capitalize'
            }}>{s.replace('_', ' ')}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: sub }}>⏳ Loading jobs...</div>
        ) : (
          <div style={{ background: card, borderRadius: '16px', border: `1px solid ${border}`, overflow: 'hidden', backdropFilter: 'blur(12px)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                  {['Job Title', 'Client', 'Budget', 'Status', 'Posted', 'Actions'].map(h => (
                    <th key={h} style={{ color: sub, fontWeight: 600, fontSize: '0.8rem', padding: '1rem', textAlign: 'left' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {jobs.map(item => {
                  const j = item.job || item;
                  const client = item.client;
                  const jId = j.id || j._id;
                  return (
                    <tr key={jId} style={{ borderBottom: `1px solid ${border}`, transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '1rem', maxWidth: '220px' }}>
                        <p style={{ color: text, fontWeight: 600, margin: 0, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.title}</p>
                        <p style={{ color: sub, margin: 0, fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {(j.skills || []).slice(0, 3).join(', ')}
                        </p>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {client ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <img src={client.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(client.name || 'C')}&size=28&background=3b82f6&color=fff`}
                              alt={client.name} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                            <span style={{ color: sub, fontSize: '0.82rem' }}>{client.name}</span>
                          </div>
                        ) : <span style={{ color: sub, fontSize: '0.82rem' }}>N/A</span>}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.85rem' }}>
                          {j.budget ? `$${j.budget.min?.toLocaleString()}–$${j.budget.max?.toLocaleString()}` : 'N/A'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          background: `${statusColors[j.status] || '#94a3b8'}20`,
                          color: statusColors[j.status] || '#94a3b8',
                          padding: '0.2rem 0.7rem', borderRadius: '6px', fontWeight: 600, fontSize: '0.8rem', textTransform: 'capitalize'
                        }}>{(j.status || 'open').replace('_', ' ')}</span>
                      </td>
                      <td style={{ padding: '1rem', color: sub, fontSize: '0.82rem' }}>
                        {j.createdAt ? new Date(j.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <Link to={`/jobs/${jId}`} style={{
                            padding: '0.3rem 0.7rem', borderRadius: '6px', border: `1px solid ${border}`,
                            color: '#3b82f6', fontWeight: 600, fontSize: '0.78rem', textDecoration: 'none'
                          }}>View</Link>
                          {j.status === 'open' && (
                            <button onClick={() => handleClose(jId)} style={{
                              padding: '0.3rem 0.7rem', borderRadius: '6px', border: 'none',
                              background: 'rgba(239,68,68,0.12)', color: '#ef4444',
                              fontWeight: 600, cursor: 'pointer', fontSize: '0.78rem'
                            }}>Close</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {jobs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem', color: sub }}>No jobs found</div>
            )}
          </div>
        )}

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
