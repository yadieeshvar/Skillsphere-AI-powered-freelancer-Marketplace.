import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import { bootstrapDashboardData, buildAnalytics } from '../utils/freelancerDashboardStorage.js';

export default function AnalyticsPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';

  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = bootstrapDashboardData(user);
    setProfile(data.profile);
    setApplications(data.applications || []);
    setGigs(data.gigs || []);
    setLoading(false);
  }, [user]);

  const analytics = useMemo(() => buildAnalytics(profile, applications, gigs), [profile, applications, gigs]);
  const maxValue = Math.max(...analytics.monthlyEarnings.map((item) => item.amount), 1);

  const StatCard = ({ icon, label, value, color = '#3b82f6' }) => (
    <div style={{ background: card, borderRadius: '18px', border: `1px solid ${border}`, padding: '1.2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
        <span style={{ fontSize: '1.4rem' }}>{icon}</span>
        <span style={{ fontSize: '1.2rem', fontWeight: 800, color }}>{value}</span>
      </div>
      <p style={{ color: sub, fontSize: '0.85rem', fontWeight: 600, margin: 0 }}>{label}</p>
    </div>
  );

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <div style={{ marginBottom: '1.4rem' }}>
          <p style={{ margin: 0, color: '#3b82f6', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.72rem' }}>Analytics</p>
          <h1 style={{ margin: '0.35rem 0 0', fontSize: '1.8rem', fontWeight: 800 }}>Performance metrics that matter</h1>
          <p style={{ margin: '0.35rem 0 0', color: sub }}>A clear view of earnings, completion, and marketplace reach.</p>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: sub }}>Loading analytics…</div> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.2rem' }}>
              <StatCard icon="💰" label="Total Earnings" value={`$${analytics.totalEarnings.toLocaleString()}`} color="#10b981" />
              <StatCard icon="✅" label="Completed Jobs" value={analytics.completedJobs} color="#3b82f6" />
              <StatCard icon="⭐" label="Average Rating" value={analytics.averageRating.toFixed(1)} color="#f59e0b" />
              <StatCard icon="📈" label="Completion Rate" value={`${analytics.completionRate}%`} color="#8b5cf6" />
            </div>

            <div style={{ background: card, borderRadius: '20px', border: `1px solid ${border}`, padding: '1.3rem', marginBottom: '1.2rem' }}>
              <h2 style={{ margin: '0 0 0.9rem', fontSize: '1.08rem', fontWeight: 800 }}>Monthly earnings trend</h2>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-end', height: '180px' }}>
                {analytics.monthlyEarnings.map((item) => (
                  <div key={item.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem' }}>
                    <span style={{ color: sub, fontSize: '0.75rem', fontWeight: 600 }}>${item.amount}</span>
                    <div style={{ width: '100%', height: `${Math.max((item.amount / maxValue) * 140, 10)}px`, borderRadius: '8px 8px 0 0', background: 'linear-gradient(180deg,#3b82f6,#8b5cf6)' }} />
                    <span style={{ color: sub, fontSize: '0.75rem' }}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ background: card, borderRadius: '20px', border: `1px solid ${border}`, padding: '1.3rem' }}>
                <h2 style={{ margin: '0 0 0.8rem', fontSize: '1.08rem', fontWeight: 800 }}>Performance highlights</h2>
                <div style={{ display: 'grid', gap: '0.6rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: sub }}>Active clients</span><strong>{analytics.activeClients}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: sub }}>Response time</span><strong>{analytics.responseTime}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: sub }}>Top skill</span><strong>{analytics.skills?.[0] || 'Product Design'}</strong></div>
                </div>
              </div>
              <div style={{ background: card, borderRadius: '20px', border: `1px solid ${border}`, padding: '1.3rem' }}>
                <h2 style={{ margin: '0 0 0.8rem', fontSize: '1.08rem', fontWeight: 800 }}>Skill momentum</h2>
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {(analytics.skills || []).slice(0, 4).map((skill) => <div key={skill} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ color: sub }}>{skill}</span><span style={{ color: '#3b82f6', fontWeight: 700 }}>Growing</span></div>)}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
