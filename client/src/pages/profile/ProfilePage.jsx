import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import { bootstrapDashboardData } from '../../utils/freelancerDashboardStorage.js';

export default function ProfilePage() {
  const { id } = useParams();
  const { darkMode } = useSelector((state) => state.ui);
  const { user: currentUser } = useSelector((state) => state.auth);

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const profileId = id || currentUser?.id || currentUser?._id;
  const isOwn = !id || currentUser?.id === profileId || currentUser?._id === profileId;

  useEffect(() => {
    const data = bootstrapDashboardData(currentUser);
    const nextProfile = {
      ...data.profile,
      name: currentUser?.name || data.profile?.fullName || 'Your Name',
      role: currentUser?.role || 'freelancer',
      email: currentUser?.email || data.profile?.email || '',
      location: data.profile?.location || currentUser?.city || 'Location',
      country: data.profile?.country || currentUser?.country || 'Country',
    };
    setProfile(nextProfile);
    setLoading(false);
  }, [currentUser, id]);

  if (loading) return (
    <div style={{ background: bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Navbar />
      <p style={{ color: sub }}>Loading profile…</p>
    </div>
  );

  if (!profile) return null;

  const badge = (tier) => {
    const colors = { bronze: '#cd7f32', silver: '#9ca3af', gold: '#f59e0b', diamond: '#3b82f6' };
    const icons = { bronze: '🥉', silver: '🥈', gold: '🥇', diamond: '💎' };
    return { color: colors[tier] || colors.bronze, icon: icons[tier] || '🥉' };
  };

  const badgeInfo = badge(profile.reputation?.tier);
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const socialLinks = profile.socialLinks || {};

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '940px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <div style={{ background: card, borderRadius: '24px', border: `1px solid ${border}`, overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.14)', marginBottom: '1.25rem' }}>
          <div style={{ background: profile.coverImage ? `url(${profile.coverImage}) center/cover` : 'linear-gradient(135deg,#0f172a,#2563eb,#7c3aed)', padding: '2.4rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.2rem', flexWrap: 'wrap' }}>
              <img src={profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.fullName || profile.name || 'U')}&size=110&background=3b82f6&color=fff`} alt={profile.fullName || profile.name} style={{ width: '96px', height: '96px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.35)', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <h1 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 900, margin: 0 }}>{profile.fullName || profile.name}</h1>
                  <span style={{ color: badgeInfo.color, fontSize: '1.25rem' }}>{badgeInfo.icon}</span>
                  <span style={{ background: 'rgba(16,185,129,0.16)', color: '#bbf7d0', padding: '0.25rem 0.8rem', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 700 }}>{profile.role?.toUpperCase() || 'FREELANCER'}</span>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '0.45rem', fontSize: '0.96rem' }}>{profile.headline || 'Senior product professional creating scalable digital experiences.'}</p>
                <p style={{ color: 'rgba(255,255,255,0.72)', marginTop: '0.3rem', fontSize: '0.9rem' }}>📍 {profile.location || 'Location'} · {profile.country || 'Country'}</p>
              </div>
              {isOwn && <Link to="/profile/edit" style={{ padding: '0.7rem 1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.16)', color: '#fff', fontWeight: 700, textDecoration: 'none', border: '1px solid rgba(255,255,255,0.18)' }}>Edit profile</Link>}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', borderTop: `1px solid ${border}` }}>
            {[
              { label: 'Rating', value: `${(profile.rating || 4.9).toFixed(1)} ★` },
              { label: 'Projects', value: profile.completedJobs || 128 },
              { label: 'Completion', value: `${profile.completionRate || 96}%` },
              { label: 'Rate', value: `$${profile.hourlyRate || 80}/hr` },
            ].map((item) => (
              <div key={item.label} style={{ padding: '1rem', textAlign: 'center', borderRight: item.label !== 'Rate' ? `1px solid ${border}` : 'none' }}>
                <div style={{ color: text, fontWeight: 800, fontSize: '1.2rem' }}>{item.value}</div>
                <div style={{ color: sub, fontSize: '0.78rem', marginTop: '0.2rem' }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1rem' }}>
          {profile.bio && <div style={{ background: card, borderRadius: '18px', border: `1px solid ${border}`, padding: '1.2rem' }}><h2 style={{ margin: '0 0 0.5rem', fontSize: '1.05rem', fontWeight: 800 }}>About</h2><p style={{ margin: 0, color: sub, lineHeight: 1.7 }}>{profile.bio}</p></div>}
          {skills.length > 0 && <div style={{ background: card, borderRadius: '18px', border: `1px solid ${border}`, padding: '1.2rem' }}><h2 style={{ margin: '0 0 0.7rem', fontSize: '1.05rem', fontWeight: 800 }}>Skills</h2><div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>{skills.map((skill) => <span key={skill} style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6', padding: '0.35rem 0.7rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700 }}>{skill}</span>)}</div></div>}
          <div style={{ background: card, borderRadius: '18px', border: `1px solid ${border}`, padding: '1.2rem' }}>
            <h2 style={{ margin: '0 0 0.7rem', fontSize: '1.05rem', fontWeight: 800 }}>Experience & links</h2>
            <p style={{ margin: '0 0 0.35rem', color: sub }}>Experience: {profile.experience || '8+ years'}</p>
            <p style={{ margin: '0 0 0.35rem', color: sub }}>Resume: {profile.resume ? 'Uploaded' : 'Not uploaded yet'}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', marginTop: '0.6rem' }}>
              {socialLinks.linkedin && <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" style={{ color: '#3b82f6', fontWeight: 700, textDecoration: 'none' }}>LinkedIn</a>}
              {socialLinks.github && <a href={socialLinks.github} target="_blank" rel="noreferrer" style={{ color: '#3b82f6', fontWeight: 700, textDecoration: 'none' }}>GitHub</a>}
              {socialLinks.instagram && <a href={socialLinks.instagram} target="_blank" rel="noreferrer" style={{ color: '#3b82f6', fontWeight: 700, textDecoration: 'none' }}>Instagram</a>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
