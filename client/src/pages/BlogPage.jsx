import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

const posts = [
  {
    title: 'How to Hire Freelance Talent with Confidence',
    date: 'July 2026',
    excerpt: 'Learn how SkillSphere connects you with verified professionals, transparent pricing, and trusted reviews so you can hire faster and smarter.',
  },
  {
    title: 'The Future of Remote Work and Freelance Collaboration',
    date: 'June 2026',
    excerpt: 'Discover emerging trends in remote project delivery, cross-border talent, and how to manage distributed teams effectively.',
  },
  {
    title: 'Top Tips for Freelancers Winning More Projects',
    date: 'May 2026',
    excerpt: 'Improve your profile, pitch smarter, and deliver faster with practical strategies built for professional freelance marketplaces.',
  },
];

export default function BlogPage() {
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
          <p style={{ margin: 0, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '0.85rem' }}>Industry Insights</p>
          <h1 style={{ margin: '1rem auto 1rem', fontSize: 'clamp(2.4rem, 3.5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.05 }}>Latest articles from SkillSphere</h1>
          <p style={{ maxWidth: '720px', margin: '0 auto', color: subText, lineHeight: 1.8 }}>Browse timely articles on hiring, freelancing, remote work, and how to make the most of every project on our platform.</p>
        </section>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {posts.map((post) => (
            <article key={post.title} style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ color: '#6366f1', fontWeight: 700, marginBottom: '0.75rem', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.14em' }}>{post.date}</p>
                  <h2 style={{ margin: '0 0 1rem', fontSize: '1.7rem', lineHeight: 1.1 }}>{post.title}</h2>
                </div>
              </div>
              <p style={{ color: subText, lineHeight: 1.8, marginBottom: '1.5rem' }}>{post.excerpt}</p>
              <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.85rem 1.3rem', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>Back to homepage</Link>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
