import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

export default function StaticPage({ title, description, children }) {
  const { darkMode } = useSelector((state) => state.ui);
  const background = darkMode ? '#030615' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const subText = darkMode ? '#94a3b8' : '#64748b';
  const panel = darkMode ? 'rgba(15,23,42,0.96)' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';

  const pageContent = {
    Blog: [
      'SkillSphere brings you insights on the future of freelance work, platform updates, success stories, and hiring best practices.',
      'Explore product announcements, marketplace trends, and community spotlights designed for clients and freelancers alike.',
      'Subscribe to stay in the loop and discover new tools that make remote collaboration more reliable and professional.',
    ],
    Careers: [
      'Join SkillSphere and help build the next-generation freelance ecosystem for remote work, trust, and high-quality project matching.',
      'We value product thinkers, full-stack builders, designers, and customer-first teammates who care about professional marketplaces.',
      'We offer flexible remote work opportunities, a collaborative culture, and a chance to shape a platform used by clients and freelancers around the world.',
    ],
    Press: [
      'Read the latest press coverage and media updates on SkillSphere’s product roadmap and market momentum.',
      'We are shaping the way companies discover talent and freelancers build sustainable, high-value careers.',
      'Contact our media team for interviews, press materials, and announcements about platform milestones.',
    ],
  };

  const content = pageContent[title] || [];

  return (
    <div style={{ minHeight: '100vh', background, color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <main style={{ maxWidth: '1080px', margin: '0 auto', padding: '3.5rem 1.5rem 2rem' }}>
        <div style={{ padding: '2rem', borderRadius: '28px', background: panel, border: `1px solid ${border}`, boxShadow: '0 24px 64px rgba(15,23,42,0.08)' }}>
          <div style={{ maxWidth: '760px' }}>
            <p style={{ margin: 0, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', fontSize: '0.8rem' }}>SkillSphere</p>
            <h1 style={{ margin: '1rem 0 1rem', fontSize: 'clamp(2rem, 3vw, 3rem)', fontWeight: 900, lineHeight: 1.05 }}>{title}</h1>
            <p style={{ color: subText, fontSize: '1rem', lineHeight: 1.75, marginBottom: '1.75rem' }}>{description}</p>
            {content.length > 0 ? (
              <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
                {content.map((paragraph, index) => (
                  <p key={index} style={{ color: subText, margin: 0, lineHeight: 1.8 }}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
                <p style={{ color: subText, margin: 0 }}>This page is a placeholder designed to keep links functional and consistent with your current site style.</p>
              </div>
            )}
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 'fit-content', padding: '0.95rem 1.4rem', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>Back to homepage</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
