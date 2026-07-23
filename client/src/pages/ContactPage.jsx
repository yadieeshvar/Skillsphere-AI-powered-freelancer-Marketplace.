import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

export default function ContactPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const background = darkMode ? '#030615' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const cardBg = darkMode ? '#0f172a' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const subText = darkMode ? '#94a3b8' : '#64748b';

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ minHeight: '100vh', background, color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <main style={{ maxWidth: '1140px', margin: '0 auto', padding: '3.5rem 1.5rem' }}>
        <section style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '0.85rem' }}>Contact</p>
          <h1 style={{ margin: '1rem auto 1rem', fontSize: 'clamp(2.4rem, 3.5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.05 }}>Get in touch with SkillSphere</h1>
          <p style={{ maxWidth: '720px', margin: '0 auto', color: subText, lineHeight: 1.8 }}>Send a message and our team will get back to you as soon as possible.</p>
        </section>

        <article style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
          {submitted ? (
            <div>
              <h2 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Thank you!</h2>
              <p style={{ color: subText, lineHeight: 1.8 }}>Your message has been received. We will respond shortly.</p>
              <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginTop: '1.5rem', padding: '0.95rem 1.4rem', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>Back to homepage</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <label style={{ fontWeight: 700, color: text }}>Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  type="text"
                  placeholder="Your name"
                  style={{ padding: '0.95rem 1rem', borderRadius: '16px', border: `1px solid ${border}`, background: darkMode ? '#020713' : '#fff', color: text }}
                  required
                />
              </div>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <label style={{ fontWeight: 700, color: text }}>Email</label>
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  type="email"
                  placeholder="you@example.com"
                  style={{ padding: '0.95rem 1rem', borderRadius: '16px', border: `1px solid ${border}`, background: darkMode ? '#020713' : '#fff', color: text }}
                  required
                />
              </div>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <label style={{ fontWeight: 700, color: text }}>Message</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us how we can help"
                  rows={6}
                  style={{ padding: '0.95rem 1rem', borderRadius: '16px', border: `1px solid ${border}`, background: darkMode ? '#020713' : '#fff', color: text, resize: 'vertical' }}
                  required
                />
              </div>
              <button type="submit" style={{ padding: '1rem 1.4rem', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Send message</button>
            </form>
          )}
        </article>
      </main>
    </div>
  );
}
