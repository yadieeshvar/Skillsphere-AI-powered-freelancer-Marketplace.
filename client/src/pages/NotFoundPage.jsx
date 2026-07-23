import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function NotFoundPage() {
  const { darkMode } = useSelector(state => state.ui);
  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div style={{ background: bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
      <div>
        <div style={{ fontSize: '8rem', lineHeight: 1, marginBottom: '1rem' }}>🌐</div>
        <h1 style={{ color: text, fontSize: '4rem', fontWeight: 900, margin: '0 0 0.5rem' }}>404</h1>
        <p style={{ color: sub, fontSize: '1.2rem', marginBottom: '2rem' }}>Oops! This page doesn't exist.</p>
        <Link to="/" style={{
          display: 'inline-block', padding: '0.9rem 2rem', borderRadius: '12px',
          background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
          fontWeight: 700, textDecoration: 'none', fontSize: '1rem'
        }}>← Back to Home</Link>
      </div>
    </div>
  );
}
