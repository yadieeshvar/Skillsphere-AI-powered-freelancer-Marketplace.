import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

const faqs = [
  {
    q: 'How do I register as a freelancer or client?',
    a: 'Click the Register button, choose your role, and complete the sign-up form. Once registered, you can start browsing jobs or freelancers immediately.',
  },
  {
    q: 'How can I search for the right freelancer?',
    a: 'Use the search bar on the homepage to filter by name, skill, or location. You can also review profiles to compare experience, hourly rates, and reviews.',
  },
  {
    q: 'What does client satisfaction mean?',
    a: 'Client Satisfaction is derived from completed project reviews and ratings, giving you a quick signal of how clients feel about the work delivered.',
  },
  {
    q: 'How do I post a job?',
    a: 'Log in as a client, go to the Post a Job section, and fill in your project details, budget, and timeline. Once published, freelancers can apply immediately.',
  },
];

export default function HelpCenterPage() {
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
          <p style={{ margin: 0, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '0.85rem' }}>Support</p>
          <h1 style={{ margin: '1rem auto 1rem', fontSize: 'clamp(2.4rem, 3.5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.05 }}>Help Center</h1>
          <p style={{ maxWidth: '720px', margin: '0 auto', color: subText, lineHeight: 1.8 }}>Find answers, platform guidance, and troubleshooting help for using SkillSphere effectively.</p>
        </section>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {faqs.map((item) => (
            <article key={item.q} style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
              <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>{item.q}</h2>
              <p style={{ color: subText, lineHeight: 1.8, marginTop: '1rem' }}>{item.a}</p>
            </article>
          ))}
          <article style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>How to use the platform</h2>
            <div style={{ color: subText, lineHeight: 1.8, marginTop: '1rem' }}>
              <p>Start on the homepage, choose whether you are hiring or looking for work, and use the search tools to find jobs or freelancers.</p>
              <p>Review individual profiles, compare rates and skills, and then reach out through the platform to begin your project.</p>
              <p>For clients, post a job with clear scope and milestones. For freelancers, keep your profile updated and respond quickly to invitations.</p>
            </div>
          </article>
          <article style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Troubleshooting</h2>
            <div style={{ color: subText, lineHeight: 1.8, marginTop: '1rem' }}>
              <p>If the homepage search does not return results, try a broader keyword or refresh the page.</p>
              <p>If you cannot log in, clear your browser cache and try again, or use the password reset flow.</p>
              <p>If a page appears blank, make sure your backend server is running and the API is accessible under your current environment.</p>
            </div>
          </article>
        </div>

        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.95rem 1.4rem', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>Back to homepage</Link>
        </div>
      </main>
    </div>
  );
}
