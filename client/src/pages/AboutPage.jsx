import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

export default function AboutPage() {
  const { darkMode } = useSelector(state => state.ui);
  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  const features = [
    { icon: '🤖', title: 'AI Job Matching', desc: 'Weighted cosine similarity ranks freelancers with a real-time match score breakdown.' },
    { icon: '💬', title: 'Real-time Chat', desc: 'Socket.io powered chat with typing indicators and read receipts.' },
    { icon: '🏆', title: 'Reputation System', desc: 'Automatic Bronze/Silver/Gold/Diamond badges based on performance.' },
    { icon: '📊', title: 'Analytics Dashboards', desc: 'Chart.js powered insights for clients, freelancers and admins.' },
    { icon: '🔐', title: 'Enterprise Security', desc: 'JWT refresh tokens, 2FA, rate limiting, CORS, Helmet and bcrypt.' },
    { icon: '💳', title: 'Milestone Payments', desc: 'Structured milestone-based payment releases with freelancer approval.' },
  ];

  const techStack = [
    { label: 'React 18 + Vite', cat: 'Frontend' }, { label: 'TailwindCSS', cat: 'Styling' },
    { label: 'Redux Toolkit', cat: 'State' }, { label: 'Spring Boot 3', cat: 'Backend' },
    { label: 'MongoDB Atlas', cat: 'Database' }, { label: 'Socket.io', cat: 'Realtime' },
    { label: 'JJWT 0.12', cat: 'Auth' }, { label: 'Spring Security', cat: 'Security' },
  ];

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81,#1e3a8a)', padding: '5rem 2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌐</div>
        <h1 style={{ color: '#fff', fontSize: '3rem', fontWeight: 900, margin: '0 0 1rem' }}>About SkillSphere</h1>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1.2rem', maxWidth: '640px', margin: '0 auto 2rem' }}>
          A production-ready freelance ecosystem connecting talented professionals with exciting opportunities.
        </p>
        <Link to="/signup" style={{
          display: 'inline-block', padding: '0.9rem 2.5rem', borderRadius: '12px',
          background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
          fontWeight: 700, textDecoration: 'none', fontSize: '1rem'
        }}>Get Started →</Link>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '4rem 2rem' }}>
        {/* Features */}
        <h2 style={{ color: text, fontSize: '2rem', fontWeight: 800, textAlign: 'center', marginBottom: '2.5rem' }}>
          Platform Features
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
          {features.map(f => (
            <div key={f.title} style={{
              background: card, borderRadius: '16px', border: `1px solid ${border}`,
              padding: '1.5rem', backdropFilter: 'blur(12px)'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{f.icon}</div>
              <h3 style={{ color: text, fontWeight: 700, marginBottom: '0.5rem' }}>{f.title}</h3>
              <p style={{ color: sub, fontSize: '0.9rem', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Tech Stack */}
        <h2 style={{ color: text, fontSize: '2rem', fontWeight: 800, textAlign: 'center', marginBottom: '2rem' }}>
          Tech Stack
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginBottom: '4rem' }}>
          {techStack.map(t => (
            <div key={t.label} style={{
              background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
              borderRadius: '10px', padding: '0.6rem 1.2rem',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px'
            }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>{t.label}</span>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.7rem' }}>{t.cat}</span>
            </div>
          ))}
        </div>

        {/* Mission */}
        <div style={{ background: card, borderRadius: '20px', border: `1px solid ${border}`, padding: '2.5rem', textAlign: 'center' }}>
          <h2 style={{ color: text, fontSize: '1.6rem', fontWeight: 800, marginBottom: '1rem' }}>Our Mission</h2>
          <p style={{ color: sub, fontSize: '1rem', lineHeight: 1.8, maxWidth: '680px', margin: '0 auto' }}>
            SkillSphere was built to democratize freelancing through intelligent technology — giving every freelancer a fair shot and every client access to the best talent, regardless of geography.
          </p>
        </div>
      </div>
    </div>
  );
}
