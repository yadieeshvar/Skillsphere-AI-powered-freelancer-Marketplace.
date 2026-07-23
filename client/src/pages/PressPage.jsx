import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

export default function PressPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const background = darkMode ? '#030615' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const cardBg = darkMode ? '#0f172a' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const subText = darkMode ? '#94a3b8' : '#64748b';

  const releases = [
    {
      title: 'SkillSphere Launches AI Matching for Freelancers',
      date: 'July 2026',
      excerpt: 'An intelligent matching engine now helps clients find relevant talent faster with role-aware search and experience scoring.',
    },
    {
      title: 'New Secure Milestone Payments Feature Now Live',
      date: 'June 2026',
      excerpt: 'Project funds can now be held in escrow and released only after agreed milestones are approved by both parties.',
    },
    {
      title: 'SkillSphere Announces Global Freelancer Community',
      date: 'May 2026',
      excerpt: 'The platform now supports enhanced verification, regional job search, and local project collaboration across dozens of countries.',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background, color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <main style={{ maxWidth: '1140px', margin: '0 auto', padding: '3.5rem 1.5rem' }}>
        <section style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '0.85rem' }}>Press</p>
          <h1 style={{ margin: '1rem auto 1rem', fontSize: 'clamp(2.4rem, 3.5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.05 }}>Latest news from SkillSphere</h1>
          <p style={{ maxWidth: '720px', margin: '0 auto', color: subText, lineHeight: 1.8 }}>Read the latest press releases, media announcements, and platform updates from the SkillSphere team.</p>
        </section>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {releases.map((release) => (
            <article key={release.title} style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.9rem', lineHeight: '1.1' }}>{release.title}</h2>
                </div>
                <div style={{ textAlign: 'right', minWidth: '120px' }}>
                  <p style={{ margin: 0, fontWeight: 700, color: '#6366f1' }}>{release.date}</p>
                </div>
              </div>
              <p style={{ color: subText, lineHeight: 1.8, marginTop: '1rem' }}>{release.excerpt}</p>
            </article>
          ))}
        </div>

        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.95rem 1.4rem', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>Back to homepage</Link>
        </div>
      </main>
    </div>
  );
}
