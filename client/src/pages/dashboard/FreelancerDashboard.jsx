import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import { bootstrapDashboardData, buildAnalytics, saveDashboardData } from '../../utils/freelancerDashboardStorage.js';

const StatCard = ({ icon, label, value, color, dark, border }) => (
  <div style={{
    background: dark ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(20px)', borderRadius: '18px',
    border: `1px solid ${border}`, padding: '1.25rem',
    boxShadow: dark ? '0 12px 30px rgba(2,8,23,0.35)' : '0 10px 24px rgba(15,23,42,0.08)',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
      <div style={{ fontSize: '1.4rem' }}>{icon}</div>
      <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
    </div>
    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: dark ? '#f8fafc' : '#0f172a', marginBottom: '0.25rem' }}>{value}</div>
    <div style={{ color: dark ? '#94a3b8' : '#64748b', fontSize: '0.82rem', fontWeight: 600 }}>{label}</div>
  </div>
);

export default function FreelancerDashboard() {
  const { user } = useSelector((state) => state.auth);
  const { darkMode } = useSelector((state) => state.ui);
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  const bg = darkMode ? '#020617' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)';

  useEffect(() => {
    const data = bootstrapDashboardData(user);
    setProfile(data.profile);
    setApplications(data.applications || []);
    setGigs(data.gigs || []);
    setLoading(false);
  }, [user]);

  const analytics = useMemo(() => buildAnalytics(profile, applications, gigs), [profile, applications, gigs]);

  const stats = [
    { icon: '💼', label: 'Applications', value: applications.length, color: '#3b82f6' },
    { icon: '✅', label: 'Accepted', value: applications.filter((item) => item.status === 'accepted').length, color: '#10b981' },
    { icon: '⭐', label: 'Rating', value: `${analytics.averageRating.toFixed(1)}`, color: '#f59e0b' },
    { icon: '💰', label: 'Earnings', value: `$${analytics.totalEarnings.toLocaleString()}`, color: '#8b5cf6' },
  ];

  const saveProfile = (nextProfile) => {
    setProfile(nextProfile);
    saveDashboardData(user, { profile: nextProfile });
  };

  const addSampleApplication = () => {
    const next = [
      ...applications,
      { id: `app-${Date.now()}`, jobTitle: 'Product Analytics UI', status: 'pending', createdAt: new Date().toISOString() },
    ];
    setApplications(next);
    saveDashboardData(user, { applications: next });
  };

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.25rem 3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ margin: 0, color: '#3b82f6', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.72rem' }}>Freelancer dashboard</p>
            <h1 style={{ margin: '0.35rem 0 0', fontSize: '1.8rem', fontWeight: 800 }}>{user?.name?.split(' ')[0] || 'Freelancer'}’s workspace</h1>
            <p style={{ margin: '0.4rem 0 0', color: sub }}>A polished, professional command center for profile, work, and growth.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/profile/edit" style={{ textDecoration: 'none', padding: '0.75rem 1rem', borderRadius: '10px', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700 }}>Edit profile</Link>
            <Link to="/jobs" style={{ textDecoration: 'none', padding: '0.75rem 1rem', borderRadius: '10px', border: `1px solid ${border}`, color: text, fontWeight: 700 }}>Find jobs</Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {stats.map((item) => <StatCard key={item.label} {...item} dark={darkMode} border={border} />)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '20px', padding: '1.3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Professional profile</h2>
                <Link to="/profile/edit" style={{ color: '#3b82f6', fontWeight: 700, textDecoration: 'none' }}>Manage</Link>
              </div>
              {loading ? <p style={{ color: sub }}>Loading profile…</p> : (
                <>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.9rem' }}>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.3rem', fontWeight: 800 }}>
                      {profile?.fullName?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'ME'}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 800 }}>{profile?.fullName || user?.name}</p>
                      <p style={{ margin: '0.2rem 0 0', color: sub, fontSize: '0.9rem' }}>{profile?.headline || 'Senior designer & developer'}</p>
                    </div>
                  </div>
                  <p style={{ margin: '0 0 0.9rem', color: sub, lineHeight: 1.7 }}>{profile?.bio}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {(profile?.skills || []).map((skill) => <span key={skill} style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6', padding: '0.35rem 0.7rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700 }}>{skill}</span>)}
                  </div>
                </>
              )}
            </div>

            <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '20px', padding: '1.3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Recent applications</h2>
                <button onClick={addSampleApplication} style={{ border: 'none', background: 'transparent', color: '#3b82f6', fontWeight: 700, cursor: 'pointer' }}>+ Add</button>
              </div>
              {applications.length === 0 ? <p style={{ color: sub }}>No applications yet.</p> : applications.slice(0, 4).map((item) => (
                <div key={item.id} style={{ padding: '0.75rem 0', borderBottom: `1px solid ${border}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 700 }}>{item.jobTitle || 'Project application'}</p>
                      <p style={{ margin: '0.2rem 0 0', color: sub, fontSize: '0.8rem' }}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently added'}</p>
                    </div>
                    <span style={{ padding: '0.3rem 0.7rem', borderRadius: '999px', background: item.status === 'accepted' ? 'rgba(16,185,129,0.12)' : 'rgba(59,130,246,0.12)', color: item.status === 'accepted' ? '#10b981' : '#3b82f6', fontWeight: 700, fontSize: '0.78rem', textTransform: 'capitalize' }}>{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: 'linear-gradient(135deg,#1e293b,#111827)', borderRadius: '20px', padding: '1.3rem', color: '#fff' }}>
              <h2 style={{ margin: '0 0 0.6rem', fontSize: '1.1rem', fontWeight: 800 }}>Performance snapshot</h2>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'rgba(255,255,255,0.75)' }}>Completion rate</span><strong>{analytics.completionRate}%</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'rgba(255,255,255,0.75)' }}>Completed jobs</span><strong>{analytics.completedJobs}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'rgba(255,255,255,0.75)' }}>Response time</span><strong>{analytics.responseTime}</strong></div>
              </div>
            </div>

            <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '20px', padding: '1.3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Portfolio highlights</h2>
                <Link to="/gigs" style={{ color: '#3b82f6', fontWeight: 700, textDecoration: 'none' }}>View all</Link>
              </div>
              {gigs.length === 0 ? <p style={{ color: sub }}>Add your first gig to showcase your work.</p> : gigs.slice(0, 3).map((gig) => (
                <div key={gig.id} style={{ padding: '0.7rem 0', borderBottom: `1px solid ${border}` }}>
                  <p style={{ margin: 0, fontWeight: 700 }}>{gig.title}</p>
                  <p style={{ margin: '0.2rem 0 0', color: sub, fontSize: '0.84rem' }}>{gig.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
