import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import api from '../services/api.js';

export default function PortfolioPage() {
  const { id } = useParams();
  const { darkMode } = useSelector(state => state.ui);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  const [portfolio, setPortfolio] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightboxItem, setLightboxItem] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [profileRes, portfolioRes] = await Promise.allSettled([
          api.get(`/users/${id}/profile`),
          api.get(`/users/${id}/portfolio`)
        ]);
        if (profileRes.status === 'fulfilled') setUser(profileRes.value.data);
        if (portfolioRes.status === 'fulfilled') setPortfolio(portfolioRes.value.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return (
    <div style={{ background: bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Navbar />
      <p style={{ color: sub }}>Loading portfolio...</p>
    </div>
  );

  const items = portfolio?.items || portfolio || [];

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      {/* Lightbox */}
      {lightboxItem && (
        <div onClick={() => setLightboxItem(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: card, borderRadius: '20px', padding: '2rem',
            maxWidth: '700px', width: '100%', position: 'relative'
          }}>
            <button onClick={() => setLightboxItem(null)} style={{
              position: 'absolute', top: '1rem', right: '1rem',
              background: 'rgba(239,68,68,0.1)', border: 'none', color: '#ef4444',
              width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', fontWeight: 700, fontSize: '1rem'
            }}>✕</button>
            {lightboxItem.image && (
              <img src={lightboxItem.image} alt={lightboxItem.title} style={{ width: '100%', borderRadius: '12px', marginBottom: '1rem', objectFit: 'cover', maxHeight: '400px' }} />
            )}
            <h2 style={{ color: text, fontWeight: 700, marginBottom: '0.75rem' }}>{lightboxItem.title}</h2>
            <p style={{ color: sub, lineHeight: 1.7 }}>{lightboxItem.description}</p>
            {lightboxItem.liveUrl && (
              <a href={lightboxItem.liveUrl} target="_blank" rel="noopener noreferrer" style={{
                display: 'inline-block', marginTop: '1rem', color: '#3b82f6', fontWeight: 600, textDecoration: 'none'
              }}>🔗 View Live Project</a>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      {user && (
        <div style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81)', padding: '3rem 2rem', textAlign: 'center' }}>
          <img src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'U')}&size=80&background=3b82f6&color=fff`}
            alt={user.name} style={{ width: '72px', height: '72px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.3)', marginBottom: '1rem', objectFit: 'cover' }} />
          <h1 style={{ color: '#fff', fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>{user.name}'s Portfolio</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)' }}>{user.headline || 'Freelance Professional'}</p>
        </div>
      )}

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '3rem 1rem' }}>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: sub }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎨</div>
            <p>No portfolio items yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1.5rem' }}>
            {items.map((item, i) => (
              <div key={item.id || item._id || i}
                onClick={() => setLightboxItem(item)}
                style={{
                  background: card, borderRadius: '16px', border: `1px solid ${border}`,
                  overflow: 'hidden', cursor: 'pointer', backdropFilter: 'blur(12px)',
                  transition: 'all 0.25s', boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(59,130,246,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}
              >
                {item.image ? (
                  <img src={item.image} alt={item.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '180px', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                    🎨
                  </div>
                )}
                <div style={{ padding: '1.25rem' }}>
                  <h3 style={{ color: text, fontWeight: 700, marginBottom: '0.5rem' }}>{item.title}</h3>
                  <p style={{ color: sub, fontSize: '0.85rem', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {item.description}
                  </p>
                  {item.tags && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.75rem' }}>
                      {item.tags.slice(0, 3).map(t => (
                        <span key={t} style={{
                          background: 'rgba(59,130,246,0.1)', color: '#3b82f6',
                          padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 600
                        }}>{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
