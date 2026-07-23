import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const { darkMode } = useSelector(s => s.ui);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent! Check your email (or server console for dev).');
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 68px)', padding: '2rem 1rem' }}>
        <div style={{ width: '100%', maxWidth: '420px', background: card, borderRadius: '24px', border: `1px solid ${border}`, backdropFilter: 'blur(20px)', boxShadow: '0 24px 80px rgba(0,0,0,0.15)' }}>
          <div style={{ background: 'linear-gradient(135deg,#0891b2,#3b82f6)', padding: '2rem', textAlign: 'center', borderRadius: '24px 24px 0 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔑</div>
            <h1 style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', margin: 0 }}>Forgot Password</h1>
          </div>
          <div style={{ padding: '2rem' }}>
            {sent ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                <h3 style={{ color: text, fontWeight: 700 }}>Check your email!</h3>
                <p style={{ color: sub, fontSize: '0.875rem', lineHeight: 1.7 }}>We've sent a password reset link. If you're running locally without SMTP, check the backend console for the reset URL.</p>
                <Link to="/login" style={{ display: 'inline-block', marginTop: '1.5rem', color: '#3b82f6', fontWeight: 600, textDecoration: 'none' }}>← Back to login</Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <p style={{ color: sub, fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '0.5rem' }}>Enter your email and we'll send you a link to reset your password.</p>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="you@example.com"
                  style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: `1.5px solid ${border}`, background: inputBg, color: text, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border}
                />
                <button type="submit" disabled={loading} style={{
                  padding: '0.9rem', borderRadius: '10px', border: 'none',
                  background: loading ? '#94a3b8' : 'linear-gradient(135deg,#0891b2,#3b82f6)',
                  color: '#fff', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer'
                }}>{loading ? '⏳ Sending...' : '📧 Send Reset Link'}</button>
                <Link to="/login" style={{ textAlign: 'center', color: '#3b82f6', fontWeight: 600, textDecoration: 'none', fontSize: '0.875rem' }}>← Back to login</Link>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
