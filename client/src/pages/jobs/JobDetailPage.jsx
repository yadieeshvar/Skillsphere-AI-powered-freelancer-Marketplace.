import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useSelector(state => state.ui);
  const { user, isAuthenticated } = useSelector(state => state.auth);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  const [job, setJob] = useState(null);
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job || data);
        setClient(data.client);
      } catch (err) {
        toast.error('Job not found');
        navigate('/jobs');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  if (loading) return (
    <div style={{ background: bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Navbar />
      <p style={{ color: sub }}>Loading job details...</p>
    </div>
  );

  if (!job) return null;

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1rem' }}>
        {/* Back link */}
        <button onClick={() => navigate('/jobs')} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 600, marginBottom: '1.5rem', padding: 0 }}>
          ← Back to Jobs
        </button>

        <div style={{ background: card, borderRadius: '20px', border: `1px solid ${border}`, overflow: 'hidden', backdropFilter: 'blur(12px)', boxShadow: '0 16px 64px rgba(0,0,0,0.12)' }}>
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81)', padding: '2.5rem' }}>
            <h1 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 900, marginBottom: '0.75rem' }}>{job.title}</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              {job.budget && (
                <span style={{ color: '#93c5fd', fontWeight: 700 }}>
                  💰 ${job.budget.min?.toLocaleString()} – ${job.budget.max?.toLocaleString()} {job.budget.type === 'fixed' ? '(Fixed)' : '/hr'}
                </span>
              )}
              {job.location && (
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>
                  📍 {job.location.isRemote ? 'Remote' : `${job.location.city}, ${job.location.country || ''}`}
                </span>
              )}
              {job.deadline && (
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>
                  ⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}
                </span>
              )}
              <span style={{
                background: 'rgba(16,185,129,0.2)', color: '#6ee7b7',
                padding: '0.2rem 0.8rem', borderRadius: '6px', fontWeight: 600, fontSize: '0.85rem'
              }}>
                {job.status?.toUpperCase() || 'OPEN'}
              </span>
            </div>
          </div>

          <div style={{ padding: '2.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2.5rem', alignItems: 'start' }}>
              {/* Left content */}
              <div>
                <h2 style={{ color: text, fontWeight: 700, marginBottom: '1rem' }}>Job Description</h2>
                <p style={{ color: sub, lineHeight: 1.8, marginBottom: '2rem', whiteSpace: 'pre-wrap' }}>{job.description}</p>

                <h2 style={{ color: text, fontWeight: 700, marginBottom: '1rem' }}>Required Skills</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
                  {(job.skills || []).map(s => (
                    <span key={s} style={{
                      background: 'rgba(59,130,246,0.1)', color: '#3b82f6',
                      padding: '0.3rem 0.8rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem'
                    }}>{s}</span>
                  ))}
                </div>

                {job.experienceLevel && (
                  <>
                    <h2 style={{ color: text, fontWeight: 700, marginBottom: '0.75rem' }}>Experience Level</h2>
                    <span style={{
                      background: 'rgba(139,92,246,0.1)', color: '#8b5cf6',
                      padding: '0.4rem 1rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.9rem'
                    }}>{job.experienceLevel.charAt(0).toUpperCase() + job.experienceLevel.slice(1)}</span>
                  </>
                )}
              </div>

              {/* Right sidebar */}
              <div style={{ minWidth: '220px' }}>
                {/* Client card */}
                {client && (
                  <div style={{
                    background: darkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                    borderRadius: '14px', border: `1px solid ${border}`,
                    padding: '1.25rem', marginBottom: '1.5rem', textAlign: 'center'
                  }}>
                    <img src={client.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(client.name || 'C')}`}
                      alt={client.name} style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', marginBottom: '0.75rem' }} />
                    <p style={{ color: text, fontWeight: 700, marginBottom: '0.25rem' }}>{client.name}</p>
                    <p style={{ color: sub, fontSize: '0.8rem' }}>Client</p>
                  </div>
                )}

                {/* Apply button */}
                {isAuthenticated && user?.role === 'freelancer' && job.status === 'open' && (
                  <button onClick={() => navigate(`/jobs/${id}/apply`)} style={{
                    width: '100%', padding: '1rem', borderRadius: '12px', border: 'none',
                    background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
                    fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
                    boxShadow: '0 4px 16px rgba(59,130,246,0.4)'
                  }}>🚀 Apply Now</button>
                )}
                {!isAuthenticated && (
                  <button onClick={() => navigate('/login')} style={{
                    width: '100%', padding: '1rem', borderRadius: '12px', border: 'none',
                    background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
                    fontWeight: 700, fontSize: '1rem', cursor: 'pointer'
                  }}>Login to Apply</button>
                )}

                {/* Views */}
                <p style={{ color: sub, fontSize: '0.8rem', textAlign: 'center', marginTop: '1rem' }}>
                  👁 {job.views || 0} views
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
