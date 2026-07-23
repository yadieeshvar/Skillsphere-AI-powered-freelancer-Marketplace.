import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const { darkMode } = useSelector(s => s.ui);
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    const verify = async () => {
      try {
        await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
      } catch {
        setStatus('error');
      }
    };
    verify();
  }, [token]);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : '#fff';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';

  const states = {
    verifying: { icon: '⏳', title: 'Verifying...', msg: 'Please wait while we verify your email address.', color: '#3b82f6' },
    success:   { icon: '✅', title: 'Email Verified!', msg: 'Your email has been verified. You can now log in and access all features.', color: '#10b981' },
    error:     { icon: '❌', title: 'Verification Failed', msg: 'The verification link is invalid or has expired. Please request a new one.', color: '#ef4444' },
  };

  const s = states[status];

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header" style={{ background: `linear-gradient(135deg,${s.color},${s.color}aa)` }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{s.icon}</div>
            <h1 style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', margin: 0 }}>{s.title}</h1>
          </div>
          <div className="auth-body">
            <p className="auth-text">{s.msg}</p>
            {status !== 'verifying' && (
              <Link to="/login" className="auth-link" style={{ background: `linear-gradient(135deg,${s.color},${s.color}bb)` }}>
                {status === 'success' ? '→ Sign In' : '← Go to Login'}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
