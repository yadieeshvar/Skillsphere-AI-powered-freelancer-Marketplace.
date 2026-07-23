import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';

const tabOptions = ['Overview', 'Freelancer Condition', 'Growth', 'Engagement'];

const sampleStats = [
  { label: 'Verified Freelancers', value: '4.8K', icon: '🛡️', color: '#10b981' },
  { label: 'Active Clients', value: '1.3K', icon: '👥', color: '#3b82f6' },
  { label: 'Match Success', value: '93%', icon: '🤖', color: '#8b5cf6' },
  { label: 'Milestone Approvals', value: '89%', icon: '✅', color: '#f59e0b' },
];

const conditionCards = [
  { title: 'Top Freelancer Focus', value: 'Skill Relevance', description: 'Matches based on the best skill-fit for client needs.', icon: '🧠' },
  { title: 'Reliability Score', value: '94%', description: 'Predicts on-time delivery and client satisfaction.', icon: '⏱️' },
  { title: 'Client Retention', value: '78%', description: 'High repeat hire rate for preferred freelancers.', icon: '🔁' },
  { title: 'Portfolio Strength', value: 'Strong', description: 'Verified portfolios with consistent ratings.', icon: '📁' },
];

const growthMetrics = [
  { category: 'New Clients', value: 640, change: '+18%', color: '#22c55e' },
  { category: 'Jobs Posted', value: 1270, change: '+12%', color: '#3b82f6' },
  { category: 'Message Volume', value: '18.4K', change: '+24%', color: '#8b5cf6' },
  { category: 'Avg Response Time', value: '18m', change: '-7%', color: '#f97316' },
];

const engagementCards = [
  { title: 'Onboarding Score', desc: 'Client onboarding success with dedicated freelancer matching.', value: '92%', icon: '🚀' },
  { title: 'Project Completion', desc: 'Projects completed within budget and time.', value: '85%', icon: '🏁' },
  { title: 'Feedback Rate', desc: 'Clients submit ratings and reviews after each milestone.', value: '92%', icon: '⭐' },
];

export default function AdminReportsPage() {
  const { darkMode } = useSelector(state => state.ui);
  const [activeTab, setActiveTab] = useState('Overview');

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : '#ffffff';
  const text = darkMode ? '#e2e8f0' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(148,163,184,0.16)' : 'rgba(148,163,184,0.24)';

  const TabButton = ({ label }) => (
    <button
      onClick={() => setActiveTab(label)}
      style={{
        borderRadius: '999px',
        padding: '0.8rem 1.4rem',
        border: 'none',
        cursor: 'pointer',
        fontWeight: 700,
        fontSize: '0.95rem',
        color: activeTab === label ? '#fff' : sub,
        background: activeTab === label
          ? 'linear-gradient(135deg,#6366f1,#ec4899)'
          : darkMode
            ? 'rgba(148,163,184,0.12)'
            : '#f1f5f9',
        boxShadow: activeTab === label ? '0 12px 30px rgba(99,102,241,0.18)' : 'none',
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem 4rem' }}>
        <section style={{ marginBottom: '2.5rem' }}>
          <div style={{
            background: darkMode
              ? 'linear-gradient(135deg, rgba(56,189,248,0.14), rgba(168,85,247,0.08))'
              : 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(236,72,153,0.12))',
            borderRadius: '28px',
            border: `1px solid ${border}`,
            padding: '2.2rem 2rem',
            display: 'grid',
            gridTemplateColumns: '1fr 320px',
            gap: '1.5rem',
            alignItems: 'center',
          }}>
            <div>
              <p style={{ textTransform: 'uppercase', letterSpacing: '0.22em', fontSize: '0.8rem', color: '#a78bfa', marginBottom: '1rem' }}>
                Client Attraction Dashboard
              </p>
              <h1 style={{ fontSize: 'clamp(2.4rem, 3vw, 3.4rem)', lineHeight: 1.05, fontWeight: 900, marginBottom: '1rem' }}>
                Attract premium clients with a modern freelancer ecosystem.
              </h1>
              <p style={{ color: sub, fontSize: '1rem', lineHeight: 1.9, maxWidth: '620px' }}>
                This dashboard surfaces the most compelling freelancer conditions, client engagement metrics, and growth opportunities to win trust and create stronger hiring experiences.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button style={{ padding: '0.9rem 1.8rem', borderRadius: '999px', border: 'none', background: '#6366f1', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  Explore talent
                </button>
                <button style={{ padding: '0.9rem 1.8rem', borderRadius: '999px', border: `1px solid ${border}`, background: 'transparent', color: text, fontWeight: 700, cursor: 'pointer' }}>
                  See client stories
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              <div style={{ background: '#141e3a', borderRadius: '22px', padding: '1.3rem', boxShadow: '0 20px 50px rgba(15,23,42,0.16)' }}>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.8rem' }}>Client Conversion</p>
                <p style={{ margin: '0.6rem 0 0', fontSize: '2rem', fontWeight: 900 }}>75%</p>
                <p style={{ margin: '0.5rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>Conversion rate among clients using premium freelancer matches.</p>
              </div>
              <div style={{ background: '#0f172a', borderRadius: '22px', padding: '1.3rem', boxShadow: '0 20px 50px rgba(15,23,42,0.16)' }}>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.8rem' }}>Trust Score</p>
                <p style={{ margin: '0.6rem 0 0', fontSize: '2rem', fontWeight: 900 }}>9.4/10</p>
                <p style={{ margin: '0.5rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>Based on verified reviews, milestone success, and client satisfaction.</p>
              </div>
            </div>
          </div>
        </section>

        <section style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {tabOptions.map(tab => <TabButton key={tab} label={tab} />)}
          </div>

          <div style={{ background: card, borderRadius: '24px', border: `1px solid ${border}`, padding: '2rem', boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.25)' : '0 20px 60px rgba(15,23,42,0.08)' }}>
            {activeTab === 'Overview' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
                  {sampleStats.map(stat => (
                    <div key={stat.label} style={{ background: darkMode ? 'rgba(15,23,42,0.9)' : '#fff', borderRadius: '20px', border: `1px solid ${border}`, padding: '1.4rem', minHeight: '160px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '1.6rem' }}>{stat.icon}</span>
                        <span style={{ color: stat.color, fontWeight: 800 }}>{stat.value}</span>
                      </div>
                      <p style={{ margin: 0, color: sub, fontWeight: 700 }}>{stat.label}</p>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', alignItems: 'stretch' }}>
                  <div style={{ background: darkMode ? 'rgba(15,23,42,0.9)' : '#fff', borderRadius: '22px', border: `1px solid ${border}`, padding: '1.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Why this matters</h3>
                    <p style={{ color: sub, lineHeight: 1.8, marginTop: '1rem' }}>
                      Clients are drawn to platforms where freelancers are scored for reliability, verified skills, and milestone delivery. This overview highlights the key conditions that build trust and increase conversions.
                    </p>
                  </div>
                  <div style={{ background: darkMode ? 'rgba(15,23,42,0.9)' : '#fff', borderRadius: '22px', border: `1px solid ${border}`, padding: '1.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Client-focused offers</h3>
                    <ul style={{ color: sub, lineHeight: 1.9, marginTop: '1rem', paddingLeft: '1rem' }}>
                      <li>Guaranteed talent match using AI score</li>
                      <li>Verified milestone delivery with escrow protection</li>
                      <li>Dedicated client success support</li>
                    </ul>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'Freelancer Condition' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '1rem' }}>
                {conditionCards.map(cardData => (
                  <div key={cardData.title} style={{ background: darkMode ? 'rgba(15,23,42,0.9)' : '#fff', borderRadius: '22px', border: `1px solid ${border}`, padding: '1.6rem', minHeight: '190px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <p style={{ margin: 0, fontSize: '1.45rem' }}>{cardData.icon}</p>
                      <span style={{ color: '#a78bfa', fontWeight: 800, fontSize: '0.95rem' }}>Condition</span>
                    </div>
                    <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.2rem', fontWeight: 800 }}>{cardData.title}</h3>
                    <p style={{ margin: 0, color: sub, lineHeight: 1.8 }}>{cardData.description}</p>
                    <div style={{ marginTop: '1.2rem', padding: '0.8rem 1rem', borderRadius: '16px', background: darkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc' }}>
                      <span style={{ color: '#fff', fontWeight: 800 }}>{cardData.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'Growth' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.25rem' }}>
                <div style={{ background: darkMode ? 'rgba(15,23,42,0.9)' : '#fff', borderRadius: '22px', border: `1px solid ${border}`, padding: '1.75rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>Growth snapshot</h3>
                  <p style={{ color: sub, marginTop: '0.85rem', lineHeight: 1.8 }}>This view demonstrates the client traction and freelancer supply performance needed to attract more high-value projects.</p>
                  <div style={{ display: 'grid', gap: '1rem', marginTop: '2rem' }}>
                    {growthMetrics.map(metric => (
                      <div key={metric.category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.1rem', borderRadius: '18px', background: darkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc' }}>
                        <div>
                          <p style={{ margin: 0, color: text, fontWeight: 700 }}>{metric.category}</p>
                          <p style={{ margin: '0.35rem 0 0', color: sub }}>{metric.change} since last period</p>
                        </div>
                        <span style={{ color: metric.color, fontWeight: 800 }}>{metric.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ background: darkMode ? 'rgba(15,23,42,0.9)' : '#fff', borderRadius: '22px', border: `1px solid ${border}`, padding: '1.75rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>Client enrolment</h3>
                  <p style={{ color: sub, marginTop: '0.8rem', lineHeight: 1.8 }}>Add context around the most engaged client groups and the conditions that keep them enrolled.</p>
                  <div style={{ display: 'grid', gap: '1rem', marginTop: '1.75rem' }}>
                    <div style={{ padding: '1rem', borderRadius: '18px', background: '#1d2939' }}>
                      <p style={{ margin: 0, fontWeight: 700, color: '#fff' }}>Enterprise Clients</p>
                      <p style={{ margin: '0.5rem 0 0', color: '#cbd5e1' }}>48% of active clients are from business accounts with recurring hiring needs.</p>
                    </div>
                    <div style={{ padding: '1rem', borderRadius: '18px', background: '#1d2939' }}>
                      <p style={{ margin: 0, fontWeight: 700, color: '#fff' }}>Condition Enrollment</p>
                      <p style={{ margin: '0.5rem 0 0', color: '#cbd5e1' }}>Enhance value through verified matching, preferred freelancer tiers, and milestone assurances.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Engagement' && (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                {engagementCards.map(card => (
                  <div key={card.title} style={{ background: darkMode ? 'rgba(15,23,42,0.9)' : '#fff', borderRadius: '22px', border: `1px solid ${border}`, padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>{card.title}</p>
                      <p style={{ margin: '0.8rem 0 0', color: sub, lineHeight: 1.8 }}>{card.desc}</p>
                    </div>
                    <span style={{ background: 'linear-gradient(135deg,#8b5cf6,#ec4899)', color: '#fff', padding: '1rem 1.2rem', borderRadius: '16px', fontWeight: 800, minWidth: '96px', textAlign: 'center' }}>{card.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
