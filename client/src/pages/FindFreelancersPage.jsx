import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import freelancerService from '../services/freelancerService.js';

const SKILL_FILTERS = ['All', 'Design', 'Development', 'Writing', 'Mobile', 'Data', 'Marketing', 'Video'];

const FALLBACK = [
  { id: 1, name: 'Nadia Müller', title: 'Senior UI/UX Designer', location: '🇩🇪 Berlin', rating: 4.9, reviews: 128, hourlyRate: 85, skills: ['Figma', 'Design Systems', 'Prototyping'], avatar: 'https://i.pravatar.cc/150?img=47', badge: 'Top Rated', category: 'Design' },
  { id: 2, name: 'James Okafor', title: 'Full-Stack Developer', location: '🇬🇧 London', rating: 4.8, reviews: 214, hourlyRate: 95, skills: ['React', 'Node.js', 'PostgreSQL'], avatar: 'https://i.pravatar.cc/150?img=12', badge: 'Expert', category: 'Development' },
  { id: 3, name: 'Priya Sharma', title: 'Data Scientist', location: '🇮🇳 Bangalore', rating: 4.9, reviews: 87, hourlyRate: 70, skills: ['Python', 'ML', 'TensorFlow'], avatar: 'https://i.pravatar.cc/150?img=44', badge: 'Top Rated', category: 'Data' },
  { id: 4, name: 'Carlos Rivera', title: 'Mobile Developer', location: '🇲🇽 Mexico City', rating: 4.7, reviews: 163, hourlyRate: 75, skills: ['React Native', 'Flutter', 'Swift'], avatar: 'https://i.pravatar.cc/150?img=60', badge: '', category: 'Mobile' },
  { id: 5, name: 'Amara Diallo', title: 'Content Strategist', location: '🇸🇳 Dakar', rating: 4.8, reviews: 92, hourlyRate: 55, skills: ['Copywriting', 'SEO', 'Brand Voice'], avatar: 'https://i.pravatar.cc/150?img=45', badge: 'Rising Talent', category: 'Writing' },
  { id: 6, name: 'Lena Kovač', title: 'Motion Designer', location: '🇭🇷 Zagreb', rating: 4.9, reviews: 74, hourlyRate: 80, skills: ['After Effects', 'Cinema 4D', 'Lottie'], avatar: 'https://i.pravatar.cc/150?img=25', badge: 'Top Rated', category: 'Video' },
  { id: 7, name: 'Tariq Hassan', title: 'Backend Engineer', location: '🇵🇰 Karachi', rating: 4.7, reviews: 196, hourlyRate: 65, skills: ['Java', 'Spring Boot', 'AWS'], avatar: 'https://i.pravatar.cc/150?img=52', badge: '', category: 'Development' },
  { id: 8, name: 'Sofia Chen', title: 'Brand Designer', location: '🇨🇳 Shanghai', rating: 4.8, reviews: 111, hourlyRate: 72, skills: ['Illustrator', 'Branding', 'Logo Design'], avatar: 'https://i.pravatar.cc/150?img=29', badge: 'Expert', category: 'Design' },
  { id: 9, name: 'Marcus Webb', title: 'Digital Marketer', location: '🇺🇸 Austin', rating: 4.6, reviews: 143, hourlyRate: 60, skills: ['Google Ads', 'Meta Ads', 'Analytics'], avatar: 'https://i.pravatar.cc/150?img=15', badge: '', category: 'Marketing' },
];

export default function FindFreelancersPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [freelancers, setFreelancers] = useState(FALLBACK);
  const [loading, setLoading] = useState(false);

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.85)' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const inputBg = darkMode ? 'rgba(255,255,255,0.06)' : '#ffffff';

  useEffect(() => {
    setLoading(true);
    freelancerService.getFreelancers?.()
      .then((data) => { if (data?.length) setFreelancers(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = freelancers.filter((f) => {
    const matchesSearch =
      !search ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.title.toLowerCase().includes(search.toLowerCase()) ||
      f.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchesFilter = activeFilter === 'All' || f.category === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const badgeColor = (b) => {
    if (b === 'Top Rated') return { bg: 'rgba(234,179,8,0.15)', color: '#b45309' };
    if (b === 'Expert') return { bg: 'rgba(139,92,246,0.15)', color: '#7c3aed' };
    if (b === 'Rising Talent') return { bg: 'rgba(16,185,129,0.15)', color: '#059669' };
    return null;
  };

  return (
    <div style={{ minHeight: '100vh', background: bg, color: text, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar />
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <span style={{
            display: 'inline-block', padding: '0.3rem 0.85rem', borderRadius: '999px',
            background: 'rgba(37,99,235,0.12)', color: '#2563eb',
            fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.75rem',
          }}>
            For Clients
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 900, margin: '0 0 0.5rem', lineHeight: 1.15 }}>
            Find the right{' '}
            <span style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              freelancer
            </span>
          </h1>
          <p style={{ color: sub, fontSize: '1rem', margin: 0, lineHeight: 1.6 }}>
            Browse verified professionals and hire with confidence.
          </p>
        </div>

        {/* Search & Filters */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', color: sub }}>🔍</span>
            <input
              type="text"
              placeholder="Search by name, skill, or title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem',
                borderRadius: '12px', border: `1px solid ${border}`,
                background: inputBg, color: text, fontSize: '0.9rem',
                outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {SKILL_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                style={{
                  padding: '0.5rem 1rem', borderRadius: '999px', border: 'none',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', transition: 'all 0.18s',
                  background: activeFilter === f ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : (darkMode ? 'rgba(255,255,255,0.08)' : '#f1f5f9'),
                  color: activeFilter === f ? '#fff' : sub,
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p style={{ fontSize: '0.82rem', color: sub, marginBottom: '1.25rem' }}>
          {loading ? 'Loading…' : `${filtered.length} freelancer${filtered.length !== 1 ? 's' : ''} found`}
        </p>

        {/* Freelancer grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.25rem' }}>
          {filtered.map((f) => {
            const badge = badgeColor(f.badge);
            return (
              <div
                key={f.id}
                style={{
                  background: card, borderRadius: '20px', border: `1px solid ${border}`,
                  padding: '1.4rem', boxShadow: '0 4px 20px rgba(15,23,42,0.06)',
                  display: 'flex', flexDirection: 'column', gap: '1rem',
                  transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 14px 36px rgba(15,23,42,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(15,23,42,0.06)';
                }}
              >
                {/* Top row */}
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
                  <img
                    src={f.avatar}
                    alt={f.name}
                    style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(37,99,235,0.2)', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</h3>
                      {badge && (
                        <span style={{ flexShrink: 0, fontSize: '0.65rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '999px', background: badge.bg, color: badge.color }}>
                          {f.badge}
                        </span>
                      )}
                    </div>
                    <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: sub }}>{f.title}</p>
                    <p style={{ margin: '0.1rem 0 0', fontSize: '0.75rem', color: sub }}>{f.location}</p>
                  </div>
                </div>

                {/* Rating + rate */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <span style={{ color: '#f59e0b', fontSize: '0.85rem' }}>★</span>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: text }}>{f.rating}</span>
                    <span style={{ fontSize: '0.75rem', color: sub }}>({f.reviews} reviews)</span>
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2563eb' }}>${f.hourlyRate}/hr</span>
                </div>

                {/* Skills */}
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {f.skills?.slice(0, 3).map((s) => (
                    <span key={s} style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.25rem 0.6rem', borderRadius: '999px', background: darkMode ? 'rgba(255,255,255,0.08)' : '#f1f5f9', color: sub }}>
                      {s}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <button
                  onClick={() => navigate(`/freelancer/${f.id}`)}
                  style={{
                    width: '100%', padding: '0.65rem', borderRadius: '12px', border: 'none',
                    background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff',
                    fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
                    transition: 'opacity 0.2s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.88'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                >
                  View Profile
                </button>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: sub }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
            <h3 style={{ margin: '0 0 0.5rem', color: text }}>No freelancers found</h3>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Try adjusting your search or filter.</p>
          </div>
        )}
      </main>
    </div>
  );
}
