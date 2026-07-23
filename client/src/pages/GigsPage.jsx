import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import { bootstrapDashboardData, saveDashboardData } from '../utils/freelancerDashboardStorage.js';

export default function GigsPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';

  const [gigs, setGigs] = useState([]);
  const [draft, setDraft] = useState({ title: '', description: '', category: '', price: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const data = bootstrapDashboardData(user);
    setGigs(data.gigs || []);
  }, [user]);

  const handleCreateGig = (e) => {
    e.preventDefault();
    if (!draft.title || !draft.description) return;
    const newGig = {
      id: `gig-${Date.now()}`,
      title: draft.title,
      description: draft.description,
      category: draft.category || 'Development',
      completedAt: new Date().toISOString(),
      price: Number(draft.price) || 500,
      status: 'New',
    };
    const next = [newGig, ...gigs];
    setGigs(next);
    saveDashboardData(user, { gigs: next });
    setDraft({ title: '', description: '', category: '', price: '' });
    setShowForm(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: bg, color: text }}>
      <Navbar />
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ margin: 0, color: '#3b82f6', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.72rem' }}>Gigs</p>
            <h1 style={{ margin: '0.4rem 0 0', fontSize: '1.8rem', fontWeight: 800 }}>Portfolio and completed work</h1>
            <p style={{ margin: '0.35rem 0 0', color: sub }}>Showcase your best projects and add fresh work samples.</p>
          </div>
          <button onClick={() => setShowForm((value) => !value)} style={{ padding: '0.75rem 1rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>{showForm ? 'Close form' : '+ Add gig'}</button>
        </div>

        {showForm && (
          <form onSubmit={handleCreateGig} style={{ background: card, border: `1px solid ${border}`, borderRadius: '18px', padding: '1.2rem', marginBottom: '1.2rem' }}>
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              <input placeholder="Gig title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} style={{ padding: '0.8rem 1rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff', color: text }} />
              <textarea placeholder="Describe the project and what you delivered" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows="3" style={{ padding: '0.8rem 1rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff', color: text }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                <input placeholder="Category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} style={{ padding: '0.8rem 1rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff', color: text }} />
                <input placeholder="Price" type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} style={{ padding: '0.8rem 1rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff', color: text }} />
              </div>
              <button type="submit" style={{ padding: '0.8rem 1rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Save gig</button>
            </div>
          </form>
        )}

        <div style={{ display: 'grid', gap: '1rem' }}>
          {gigs.map((gig) => (
            <div key={gig.id} style={{ background: card, border: `1px solid ${border}`, borderRadius: '18px', padding: '1.2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>{gig.title}</h3>
                  <p style={{ margin: '0.35rem 0 0', color: sub }}>{gig.description}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: 0, fontWeight: 700, color: '#10b981' }}>${gig.price}</p>
                  <p style={{ margin: '0.2rem 0 0', color: sub, fontSize: '0.8rem' }}>{gig.category}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
