import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser } from '../../store/authSlice.js';
import Navbar from '../../components/layout/Navbar.jsx';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loading, isAuthenticated, user } = useSelector((state) => state.auth);
  const { darkMode } = useSelector((state) => state.ui);
  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'freelancer',
    companyName: '',
    city: '',
    country: '',
    state: '',
  });
  const [skills, setSkills] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [twoFACode, setTwoFACode] = useState('');
  const [loginErrors, setLoginErrors] = useState({});
  const [registerErrors, setRegisterErrors] = useState({});
  const [selectedRole, setSelectedRole] = useState(searchParams.get('role') === 'client' ? 'client' : 'freelancer');

  useEffect(() => {
    if (!isAuthenticated) return;
    if (user?.role === 'client') {
      navigate('/dashboard/client');
      return;
    }
    if (user?.role === 'freelancer') {
      navigate('/jobs');
      return;
    }
    navigate('/dashboard');
  }, [isAuthenticated, navigate, user?.role]);

  const palette = {
    bg: darkMode ? '#020617' : '#ffffff',
    panel: darkMode ? 'rgba(15,23,42,0.96)' : '#ffffff',
    text: darkMode ? '#f8fafc' : '#0f172a',
    sub: darkMode ? '#94a3b8' : '#64748b',
    border: darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15, 23, 42, 0.08)',
    inputBg: darkMode ? 'rgba(255,255,255,0.06)' : '#ffffff',
    accent: '#2563eb',
  };

  const inputStyle = {
    width: '100%',
    padding: '0.9rem 1rem',
    borderRadius: '12px',
    border: `1px solid ${palette.border}`,
    background: palette.inputBg,
    color: palette.text,
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s ease',
  };

  const validateLogin = () => {
    const errors = {};
    if (!form.email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      errors.password = 'Password is required.';
    }
    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateLogin()) {
      toast.error('Please correct the highlighted fields.');
      return;
    }
    const result = await dispatch(loginUser({ ...form, twoFactorToken: twoFACode || undefined }));
    if (loginUser.fulfilled.match(result)) {
      if (result.payload?.require2FA) {
        setShow2FA(true);
        toast('Please enter your 2FA code');
        return;
      }
      toast.success('Welcome back!');
      const role = result.payload?.user?.role;
      const returnTo = searchParams.get('returnTo');
      if (returnTo) {
        navigate(returnTo);
        return;
      }
      if (role === 'freelancer') {
        navigate('/jobs');
      } else if (role === 'client') {
        navigate('/jobs/create');
      } else {
        navigate('/dashboard');
      }
    } else {
      setLoginErrors({
        email: 'Wrong credentials. Please re-enter your email and password.',
        password: 'Wrong credentials. Please re-enter your email and password.',
      });
      toast.error('Wrong credentials. Please re-enter your email and password.');
    }
  };

  const validateRegister = () => {
    const errors = {};
    if (!registerForm.name.trim()) {
      errors.name = 'Full name is required.';
    }
    if (!registerForm.email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!registerForm.password) {
      errors.password = 'Password is required.';
    } else if (registerForm.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    } else if (!/[A-Z]/.test(registerForm.password)) {
      errors.password = 'Password must include an uppercase letter.';
    } else if (!/[0-9]/.test(registerForm.password)) {
      errors.password = 'Password must include a number.';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(registerForm.password)) {
      errors.password = 'Password must include a special character.';
    }
    if (!registerForm.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (registerForm.confirmPassword !== registerForm.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!['freelancer', 'client'].includes(registerForm.role)) {
      errors.role = 'Please choose a valid role.';
    }
    if (!registerForm.city.trim()) {
      errors.city = 'City is required.';
    }
    if (!registerForm.country.trim()) {
      errors.country = 'Country is required.';
    }
    if (!registerForm.state.trim()) {
      errors.state = 'State/Province is required.';
    }
    if (selectedRole === 'client' && !registerForm.companyName.trim()) {
      errors.companyName = 'Company name is required for client accounts.';
    }
    setRegisterErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateRegister()) {
      toast.error('Please fix the highlighted fields before continuing.');
      return;
    }
    const result = await dispatch(registerUser({ ...registerForm, role: selectedRole }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created. Please verify your email.');
      if (selectedRole === 'freelancer') {
        navigate('/jobs');
      } else {
        navigate('/jobs/create');
      }
    } else {
      toast.error(typeof result.payload === 'string' ? result.payload : 'Registration failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: palette.bg, color: palette.text }}>
      <Navbar />
      <div style={{ minHeight: 'calc(100vh - 72px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
        <div style={{ width: '100%', maxWidth: '1100px', display: 'grid', gridTemplateColumns: '0.95fr 1.05fr', borderRadius: '32px', overflow: 'hidden', background: palette.panel, border: `1px solid ${palette.border}`, boxShadow: '0 24px 80px rgba(15, 23, 42, 0.12)' }}>
          <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #2563eb 45%, #7c3aed 100%)', padding: '2.5rem', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'inline-block', padding: '0.55rem 0.9rem', borderRadius: '999px', background: 'rgba(255,255,255,0.16)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '1rem', width: 'fit-content' }}>
              Professional access for modern teams
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.7rem' }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, marginBottom: '1.2rem' }}>
              {mode === 'login'
                ? 'Sign in to continue managing projects, applications, and communications from one place.'
                : 'Register to browse opportunities, post projects, and manage work with confidence.'}
            </p>
            <div style={{ padding: '1rem 1.1rem', borderRadius: '16px', background: 'rgba(255,255,255,0.12)' }}>
              <div style={{ fontWeight: 700, marginBottom: '0.4rem' }}>Secure, simple, and dependable</div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem' }}>Protected access with email verification, password security, and optional 2FA support.</div>
            </div>
          </div>

          <div style={{ padding: '2.2rem 2rem 2.4rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', padding: '0.35rem', borderRadius: '999px', background: 'rgba(37,99,235,0.08)', marginBottom: '1.3rem' }}>
              <button type="button" onClick={() => setMode('login')} style={{ flex: 1, padding: '0.72rem 0.9rem', borderRadius: '999px', border: 'none', cursor: 'pointer', background: mode === 'login' ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : 'transparent', color: mode === 'login' ? '#fff' : palette.sub, fontWeight: 700 }}>Login</button>
              <button type="button" onClick={() => setMode('register')} style={{ flex: 1, padding: '0.72rem 0.9rem', borderRadius: '999px', border: 'none', cursor: 'pointer', background: mode === 'register' ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : 'transparent', color: mode === 'register' ? '#fff' : palette.sub, fontWeight: 700 }}>Register</button>
            </div>

            {mode === 'login' ? (
              <>
                {!show2FA ? (
                  <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Email address</label>
                      <input
                        style={{ ...inputStyle, borderColor: loginErrors.email ? '#ef4444' : inputStyle.borderColor }}
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          setLoginErrors({ ...loginErrors, email: '' });
                        }}
                      />
                      {loginErrors.email && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{loginErrors.email}</div>}
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Password</label>
                      <input
                        style={{ ...inputStyle, borderColor: loginErrors.password ? '#ef4444' : inputStyle.borderColor }}
                        type="password"
                        placeholder="Your password"
                        value={form.password}
                        onChange={(e) => {
                          setForm({ ...form, password: e.target.value });
                          setLoginErrors({ ...loginErrors, password: '' });
                        }}
                      />
                      {loginErrors.password && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{loginErrors.password}</div>}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <Link to="/forgot-password" style={{ color: palette.accent, fontSize: '0.86rem', textDecoration: 'none', fontWeight: 700 }}>Forgot password?</Link>
                    </div>
                    <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.95rem 1rem', borderRadius: '14px', border: 'none', background: loading ? '#94a3b8' : 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontWeight: 700, fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 12px 28px rgba(37, 99, 235, 0.2)' }}>
                      {loading ? 'Signing in…' : 'Sign in'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '14px', background: 'rgba(37, 99, 235, 0.12)' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>🔐</div>
                      <p style={{ color: palette.text, fontWeight: 700, fontSize: '0.95rem' }}>Enter your 2FA code</p>
                      <p style={{ color: palette.sub, fontSize: '0.85rem' }}>Demo code: 123456</p>
                    </div>
                    <input style={{ ...inputStyle, letterSpacing: '0.3em', fontSize: '1.4rem', textAlign: 'center' }} placeholder="000000" value={twoFACode} onChange={(e) => setTwoFACode(e.target.value)} maxLength={6} />
                    <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.95rem 1rem', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                      Verify & sign in
                    </button>
                  </form>
                )}
              </>
            ) : (
              <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Full name</label>
                  <input style={{ ...inputStyle, borderColor: registerErrors.name ? '#ef4444' : inputStyle.borderColor }} placeholder="Your full name" value={registerForm.name} onChange={(e) => { setRegisterForm({ ...registerForm, name: e.target.value }); setRegisterErrors({ ...registerErrors, name: '' }); }} />
                  {registerErrors.name && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.name}</div>}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Email address</label>
                  <input style={{ ...inputStyle, borderColor: registerErrors.email ? '#ef4444' : inputStyle.borderColor }} type="email" placeholder="you@example.com" value={registerForm.email} onChange={(e) => { setRegisterForm({ ...registerForm, email: e.target.value }); setRegisterErrors({ ...registerErrors, email: '' }); }} />
                  {registerErrors.email && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.email}</div>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Password</label>
                    <input style={{ ...inputStyle, borderColor: registerErrors.password ? '#ef4444' : inputStyle.borderColor }} type="password" placeholder="Min. 6 chars" value={registerForm.password} onChange={(e) => { setRegisterForm({ ...registerForm, password: e.target.value }); setRegisterErrors({ ...registerErrors, password: '' }); }} />
                  {registerErrors.password && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.password}</div>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Confirm</label>
                    <input style={{ ...inputStyle, borderColor: registerErrors.confirmPassword ? '#ef4444' : inputStyle.borderColor }} type="password" placeholder="Re-enter" value={registerForm.confirmPassword} onChange={(e) => { setRegisterForm({ ...registerForm, confirmPassword: e.target.value }); setRegisterErrors({ ...registerErrors, confirmPassword: '' }); }} />
                    {registerErrors.confirmPassword && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.confirmPassword}</div>}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Role</label>
                    <select style={{ ...inputStyle, borderColor: registerErrors.role ? '#ef4444' : inputStyle.borderColor }} value={selectedRole} onChange={(e) => { const nextRole = e.target.value; setSelectedRole(nextRole); setRegisterForm({ ...registerForm, role: nextRole }); setRegisterErrors({ ...registerErrors, role: '' }); }}>
                      <option value="freelancer">Freelancer</option>
                      <option value="client">Client</option>
                    </select>
                    {registerErrors.role && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.role}</div>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>City</label>
                    <input style={{ ...inputStyle, borderColor: registerErrors.city ? '#ef4444' : inputStyle.borderColor }} placeholder="Your city" value={registerForm.city} onChange={(e) => { setRegisterForm({ ...registerForm, city: e.target.value }); setRegisterErrors({ ...registerErrors, city: '' }); }} />
                    {registerErrors.city && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.city}</div>}
                  </div>
                </div>

                {registerForm.role === 'freelancer' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Country</label>
                      <input style={{ ...inputStyle, borderColor: registerErrors.country ? '#ef4444' : inputStyle.borderColor }} placeholder="e.g. Nigeria" value={registerForm.country} onChange={(e) => { setRegisterForm({ ...registerForm, country: e.target.value }); setRegisterErrors({ ...registerErrors, country: '' }); }} />
                      {registerErrors.country && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.country}</div>}
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>State/Province</label>
                      <input style={{ ...inputStyle, borderColor: registerErrors.state ? '#ef4444' : inputStyle.borderColor }} placeholder="e.g. Lagos" value={registerForm.state} onChange={(e) => { setRegisterForm({ ...registerForm, state: e.target.value }); setRegisterErrors({ ...registerErrors, state: '' }); }} />
                      {registerErrors.state && <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem' }}>{registerErrors.state}</div>}
                    </div>
                  </div>
                )}

                {selectedRole === 'client' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: palette.sub, marginBottom: '0.4rem' }}>Company name</label>
                    <input style={inputStyle} placeholder="Your company" value={registerForm.companyName} onChange={(e) => setRegisterForm({ ...registerForm, companyName: e.target.value })} />
                  </div>
                )}
                <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.95rem 1rem', borderRadius: '14px', border: 'none', background: loading ? '#94a3b8' : 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontWeight: 700, fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 12px 28px rgba(37, 99, 235, 0.2)' }}>
                  {loading ? 'Creating account…' : 'Create account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
