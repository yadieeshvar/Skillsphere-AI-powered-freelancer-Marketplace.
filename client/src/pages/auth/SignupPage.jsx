import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../store/authSlice.js';
import Navbar from '../../components/layout/Navbar.jsx';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(state => state.auth);
  const { darkMode } = useSelector(state => state.ui);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'freelancer', companyName: '', city: '' });
  const [skills, setSkills] = useState('');
  const [step, setStep] = useState(1);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';

  const inputStyle = {
    width: '100%', padding: '0.8rem 1rem', borderRadius: '10px',
    border: `1.5px solid ${border}`, background: inputBg,
    color: text, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const skillList = form.role === 'freelancer' ? skills.split(',').map(s => s.trim()).filter(Boolean) : [];
    const result = await dispatch(registerUser({ ...form, skills: skillList }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created! Please verify your email.');
      navigate(`/dashboard/${form.role}`);
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div className="auth-container">
        <div className="auth-card" style={{
          width: '100%', maxWidth: '480px',
          background: card, borderRadius: '24px',
          border: `1px solid ${border}`, backdropFilter: 'blur(20px)',
          overflow: 'hidden'
        }}>
          {/* Header gradient */}
          <div className="auth-header">
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✨</div>
            <h1 style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', margin: 0 }}>Join SkillSphere</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: '0.5rem 0 0', fontSize: '0.875rem' }}>Start your journey today</p>
          </div>

          <div style={{ padding: '2rem' }}>
            {/* Role Switcher */}
            <div style={{ display: 'flex', background: darkMode ? 'rgba(255,255,255,0.05)' : '#f1f5f9', borderRadius: '10px', padding: '4px', marginBottom: '1.5rem' }}>
              {['freelancer', 'client'].map(r => (
                <button key={r} onClick={() => setForm({ ...form, role: r })} style={{
                  flex: 1, padding: '0.6rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
                  background: form.role === r ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : 'transparent',
                  color: form.role === r ? '#fff' : sub,
                  fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s', textTransform: 'capitalize'
                }}>{r === 'freelancer' ? '🧑‍💻 Freelancer' : '💼 Client'}</button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>Full Name</label>
                <input className="auth-input" placeholder="Your full name" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} required
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>Email Address</label>
                <input className="auth-input" type="email" placeholder="you@example.com" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })} required
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>Password</label>
                <input className="auth-input" type="password" placeholder="Min. 8 characters" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required minLength={8}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>City</label>
                <input className="auth-input" placeholder="Your city" value={form.city}
                  onChange={e => setForm({ ...form, city: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
              </div>

              {form.role === 'freelancer' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>Skills (comma-separated)</label>
                  <input className="auth-input" placeholder="React, Node.js, Python..." value={skills}
                    onChange={e => setSkills(e.target.value)}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = border} />
                </div>
              )}
              {form.role === 'client' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>Company Name</label>
                  <input className="auth-input" placeholder="Your company (optional)" value={form.companyName}
                    onChange={e => setForm({ ...form, companyName: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = border} />
                </div>
              )}

              <button type="submit" disabled={loading} className="auth-button" style={{ marginTop: '0.5rem' }}>
                {loading ? '⏳ Creating account...' : '🚀 Create Account'}
              </button>
            </form>

            <p style={{ textAlign: 'center', color: sub, fontSize: '0.85rem', marginTop: '1.5rem' }}>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Sign in →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
