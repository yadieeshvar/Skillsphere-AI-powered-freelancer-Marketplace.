import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import api from '../services/api.js';

export default function ApplicationsPage() {
  const { darkMode } = useSelector(state => state.ui);
  const { user } = useSelector(state => state.auth);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data } = await api.get('/applications');
        setApplications(data.applications || data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const statusColor = {
    pending: { bg: 'rgba(245,158,11,0.12)', text: '#f59e0b' },
    accepted: { bg: 'rgba(16,185,129,0.12)', text: '#10b981' },
    rejected: { bg: 'rgba(239,68,68,0.12)', text: '#ef4444' },
    withdrawn: { bg: 'rgba(148,163,184,0.12)', text: '#94a3b8' },
  };

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ color: text, fontSize: '2rem', fontWeight: 800 }}>
            {user?.role === 'client' ? 'Job Applications' : 'My Applications'}
          </h1>
          <p style={{ color: sub, marginTop: '0.25rem' }}>
            {user?.role === 'client' ? 'Manage applications to your job postings' : 'Track your freelance applications'}
          </p>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['all', 'pending', 'accepted', 'rejected', 'withdrawn'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '0.5rem 1.2rem', borderRadius: '8px', border: 'none',
              background: filter === f ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : (darkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9'),
              color: filter === f ? '#fff' : sub, fontWeight: 600, cursor: 'pointer',
              fontSize: '0.85rem', textTransform: 'capitalize'
            }}>{f === 'all' ? `All (${applications.length})` : f}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: sub }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
            Loading applications...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: sub }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
            <p>No applications found.</p>
            {user?.role === 'freelancer' && (
              <Link to="/jobs" style={{
                display: 'inline-block', marginTop: '1rem', padding: '0.75rem 1.5rem',
                borderRadius: '10px', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                color: '#fff', fontWeight: 700, textDecoration: 'none'
              }}>Browse Jobs →</Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filtered.map(app => {
              const sc = statusColor[app.status] || statusColor.pending;
              return (
                <div key={app.id || app._id} style={{
                  background: card, borderRadius: '16px', border: `1px solid ${border}`,
                  padding: '1.5rem', backdropFilter: 'blur(12px)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ color: text, fontWeight: 700, fontSize: '1rem', marginBottom: '0.4rem' }}>
                        {app.job?.title || 'Job'}
                      </h3>
                      {user?.role === 'client' && (
                        <p style={{ color: sub, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                          Applicant: <strong>{app.freelancer?.name || 'Unknown'}</strong>
                        </p>
                      )}
                      <p style={{ color: sub, fontSize: '0.85rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {app.coverLetter}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        display: 'inline-block', background: sc.bg, color: sc.text,
                        padding: '0.25rem 0.8rem', borderRadius: '6px', fontWeight: 600,
                        fontSize: '0.8rem', textTransform: 'capitalize', marginBottom: '0.5rem'
                      }}>{app.status}</span>
                      {app.proposedRate && (
                        <p style={{ color: '#10b981', fontWeight: 700, fontSize: '0.9rem' }}>${app.proposedRate}/hr</p>
                      )}
                      <p style={{ color: sub, fontSize: '0.75rem' }}>
                        {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : ''}
                      </p>
                    </div>
                  </div>
                  <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.75rem' }}>
                    <Link to={`/jobs/${app.job?.id || app.job?._id || app.jobId}`} style={{
                      color: '#3b82f6', fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none'
                    }}>View Job →</Link>
                    {user?.role === 'client' && app.status === 'pending' && (
                      <>
                        <button onClick={async () => {
                          try {
                            await api.put(`/applications/${app.id || app._id}`, { status: 'accepted' });
                            setApplications(prev => prev.map(a => (a.id || a._id) === (app.id || app._id) ? { ...a, status: 'accepted' } : a));
                          } catch (e) { console.error(e); }
                        }} style={{
                          background: 'rgba(16,185,129,0.12)', color: '#10b981',
                          border: 'none', padding: '0.3rem 0.8rem', borderRadius: '6px',
                          fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem'
                        }}>✅ Accept</button>
                        <button onClick={async () => {
                          try {
                            await api.put(`/applications/${app.id || app._id}`, { status: 'rejected' });
                            setApplications(prev => prev.map(a => (a.id || a._id) === (app.id || app._id) ? { ...a, status: 'rejected' } : a));
                          } catch (e) { console.error(e); }
                        }} style={{
                          background: 'rgba(239,68,68,0.12)', color: '#ef4444',
                          border: 'none', padding: '0.3rem 0.8rem', borderRadius: '6px',
                          fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem'
                        }}>❌ Reject</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
