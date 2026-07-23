import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useSelector(s => s.ui);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : '#fff';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      setDone(true);
      toast.success('Password reset successful!');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired token');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: `1.5px solid ${border}`, background: inputBg, color: text, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' };

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 68px)', padding: '2rem 1rem' }}>
        <div style={{ width: '100%', maxWidth: '420px', background: card, borderRadius: '24px', border: `1px solid ${border}`, boxShadow: '0 24px 80px rgba(0,0,0,0.15)' }}>
          <div style={{ background: 'linear-gradient(135deg,#059669,#10b981)', padding: '2rem', textAlign: 'center', borderRadius: '24px 24px 0 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{done ? '✅' : '🔐'}</div>
            <h1 style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', margin: 0 }}>{done ? 'Password Reset!' : 'Reset Password'}</h1>
          </div>
          <div style={{ padding: '2rem' }}>
            {done ? (
              <p style={{ color: sub, textAlign: 'center', lineHeight: 1.7 }}>Your password has been updated. Redirecting you to login...</p>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input style={inputStyle} type="password" placeholder="New password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8}
                  onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = border} />
                <input style={inputStyle} type="password" placeholder="Confirm new password" value={confirm} onChange={e => setConfirm(e.target.value)} required
                  onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = border} />
                <button type="submit" disabled={loading} style={{
                  padding: '0.9rem', borderRadius: '10px', border: 'none',
                  background: loading ? '#94a3b8' : 'linear-gradient(135deg,#059669,#10b981)',
                  color: '#fff', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer'
                }}>{loading ? '⏳ Resetting...' : '🔐 Reset Password'}</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
