import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

const openings = [
  {
    title: 'Senior Product Designer',
    team: 'Design',
    location: 'Remote',
    type: 'Full-time',
    description: 'Lead product design for freelancer discovery features and create delightful user experiences across the platform.',
  },
  {
    title: 'Frontend Engineer',
    team: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    description: 'Build responsive marketplace interfaces using React, Vite, and modern web tooling.',
  },
  {
    title: 'Customer Experience Specialist',
    team: 'Support',
    location: 'Remote',
    type: 'Contract',
    description: 'Help customers onboard, resolve support issues, and make the SkillSphere experience seamless.',
  },
];

export default function CareersPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const background = darkMode ? '#030615' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const cardBg = darkMode ? '#0f172a' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const subText = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div style={{ minHeight: '100vh', background, color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <main style={{ maxWidth: '1140px', margin: '0 auto', padding: '3.5rem 1.5rem' }}>
        <section style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '0.85rem' }}>Join our team</p>
          <h1 style={{ margin: '1rem auto 1rem', fontSize: 'clamp(2.4rem, 3.5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.05 }}>Career opportunities at SkillSphere</h1>
          <p style={{ maxWidth: '720px', margin: '0 auto', color: subText, lineHeight: 1.8 }}>Our remote-friendly team is hiring product-minded builders, designers, and customer-support champions.</p>
        </section>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {openings.map((job) => (
            <article key={job.title} style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.9rem', lineHeight: 1.1 }}>{job.title}</h2>
                  <p style={{ color: subText, margin: 0, lineHeight: 1.7 }}>{job.description}</p>
                </div>
                <div style={{ textAlign: 'right', minWidth: '160px' }}>
                  <p style={{ margin: 0, fontWeight: 700 }}>{job.type}</p>
                  <p style={{ margin: '0.4rem 0 0', color: subText }}>{job.location}</p>
                </div>
              </div>
              <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', color: '#64748b' }}>
                <span style={{ padding: '0.6rem 0.9rem', borderRadius: '999px', background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)', fontSize: '0.9rem' }}>{job.team}</span>
                <span style={{ padding: '0.6rem 0.9rem', borderRadius: '999px', background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)', fontSize: '0.9rem' }}>{job.location}</span>
              </div>
              <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginTop: '1.75rem', padding: '0.85rem 1.3rem', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>Back to homepage</Link>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
