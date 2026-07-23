import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import toast from 'react-hot-toast';
import { bootstrapDashboardData, saveDashboardData } from '../../utils/freelancerDashboardStorage.js';

export default function EditProfilePage() {
  const navigate = useNavigate();
  const { darkMode } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.06)' : '#fff';

  const [form, setForm] = useState({
    fullName: user?.name || '',
    headline: '',
    bio: '',
    skills: '',
    hourlyRate: '',
    location: '',
    country: '',
    experience: '',
    email: user?.email || '',
    phone: '',
    socialLinks: '',
    portfolioUrl: '',
    avatar: '',
    coverImage: '',
    resume: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const data = bootstrapDashboardData(user);
    const nextProfile = data.profile || {};
    setForm({
      fullName: user?.name || nextProfile.fullName || '',
      headline: nextProfile.headline || '',
      bio: nextProfile.bio || '',
      skills: (nextProfile.skills || []).join(', '),
      hourlyRate: nextProfile.hourlyRate || '',
      location: nextProfile.location || '',
      country: nextProfile.country || '',
      experience: nextProfile.experience || '',
      email: user?.email || nextProfile.email || '',
      phone: nextProfile.phone || '',
      socialLinks: Object.entries(nextProfile.socialLinks || {}).map(([key, value]) => `${key}:${value}`).join(', '),
      portfolioUrl: nextProfile.portfolioUrl || '',
      avatar: nextProfile.avatar || '',
      coverImage: nextProfile.coverImage || '',
      resume: nextProfile.resume || '',
    });
    setFetching(false);
  }, [user]);

  const inputStyle = {
    width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', border: `1px solid ${border}`, background: inputBg, color: text, fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s', fontFamily: 'inherit',
  };

  const handleFileUpload = (event, field) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((current) => ({ ...current, [field]: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    const skillList = form.skills.split(',').map((item) => item.trim()).filter(Boolean);
    const socialEntries = form.socialLinks.split(',').map((item) => item.trim()).filter(Boolean).reduce((acc, item) => {
      const [key, ...valueParts] = item.split(':');
      if (key && valueParts.length) acc[key] = valueParts.join(':').trim();
      return acc;
    }, {});

    const profile = {
      fullName: form.fullName,
      name: form.fullName,
      headline: form.headline,
      bio: form.bio,
      skills: skillList,
      hourlyRate: Number(form.hourlyRate) || 80,
      location: form.location,
      country: form.country,
      experience: form.experience,
      email: form.email,
      phone: form.phone,
      socialLinks: socialEntries,
      portfolioUrl: form.portfolioUrl,
      avatar: form.avatar,
      coverImage: form.coverImage,
      resume: form.resume,
      rating: 4.9,
      completedJobs: 128,
      completionRate: 96,
      totalEarnings: 24000,
      monthlyEarnings: 4200,
    };

    saveDashboardData(user, { profile });
    toast.success('Profile saved locally.');
    navigate('/profile');
    setLoading(false);
  };

  const Label = ({ children }) => (<label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>{children}</label>);

  if (fetching) return (<div style={{ background: bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Navbar /><p style={{ color: sub }}>Loading…</p></div>);

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 700, marginBottom: '1.2rem', padding: 0 }}>← Back</button>
        <div style={{ background: card, borderRadius: '24px', border: `1px solid ${border}`, overflow: 'hidden' }}>
          <div style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', padding: '1.5rem', textAlign: 'center' }}>
            <h1 style={{ margin: 0, color: '#fff', fontWeight: 800 }}>Manage your professional profile</h1>
          </div>
          <form onSubmit={handleSubmit} style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div><Label>Full name</Label><input style={inputStyle} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
            <div><Label>Professional headline</Label><input style={inputStyle} placeholder="Senior product designer & engineer" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} /></div>
            <div><Label>About / bio</Label><textarea style={{ ...inputStyle, minHeight: '120px', resize: 'vertical' }} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
            <div><Label>Skills</Label><input style={inputStyle} placeholder="React, UI/UX, Node.js" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} /></div>
            <div><Label>Location</Label><input style={inputStyle} placeholder="Lagos, Nigeria" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            <div><Label>Country</Label><input style={inputStyle} placeholder="Nigeria" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
            <div><Label>Experience</Label><input style={inputStyle} placeholder="8+ years" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></div>
            <div><Label>Hourly rate</Label><input style={inputStyle} type="number" placeholder="80" value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} /></div>
            <div><Label>Phone</Label><input style={inputStyle} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><Label>Social links</Label><input style={inputStyle} placeholder="linkedin:https://..., github:https://..." value={form.socialLinks} onChange={(e) => setForm({ ...form, socialLinks: e.target.value })} /></div>
            <div><Label>Resume upload</Label><input type="file" accept=".pdf,.doc,.docx" onChange={(e) => handleFileUpload(e, 'resume')} /></div>
            <div><Label>Profile picture</Label><input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'avatar')} /></div>
            <div><Label>Cover image</Label><input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'coverImage')} /></div>
            <button type="submit" disabled={loading} style={{ padding: '0.95rem 1rem', borderRadius: '12px', border: 'none', background: loading ? '#94a3b8' : 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer' }}>{loading ? 'Saving...' : 'Save profile'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
