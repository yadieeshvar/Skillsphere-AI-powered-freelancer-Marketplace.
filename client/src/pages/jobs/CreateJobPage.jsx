import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function CreateJobPage() {
  const navigate = useNavigate();
  const { darkMode } = useSelector(state => state.ui);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';

  const [form, setForm] = useState({
    title: '', description: '', skills: '', experienceLevel: 'intermediate',
    budgetMin: '', budgetMax: '', budgetType: 'fixed',
    city: '', country: 'India', isRemote: false,
    deadline: '',
  });
  const [loading, setLoading] = useState(false);

  const inputStyle = {
    width: '100%', padding: '0.8rem 1rem', borderRadius: '10px',
    border: `1.5px solid ${border}`, background: inputBg,
    color: text, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }
    setLoading(true);
    try {
      const skillList = form.skills.split(',').map(s => s.trim()).filter(Boolean);
      const payload = {
        title: form.title,
        description: form.description,
        skills: skillList,
        experienceLevel: form.experienceLevel,
        budget: { min: parseFloat(form.budgetMin) || 0, max: parseFloat(form.budgetMax) || 0, type: form.budgetType },
        location: { city: form.city, country: form.country, isRemote: form.isRemote },
        deadline: form.deadline ? new Date(form.deadline).toISOString() : undefined,
      };
      const { data } = await api.post('/jobs', payload);
      toast.success('Job posted successfully!');
      navigate(`/jobs/${data.job?.id || data.job?._id || ''}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const Label = ({ children }) => (
    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: sub, marginBottom: '0.4rem' }}>{children}</label>
  );

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '2rem 1rem' }}>
        <button onClick={() => navigate('/jobs')} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 600, marginBottom: '1.5rem', padding: 0 }}>
          ← Back to Jobs
        </button>

        <div style={{ background: card, borderRadius: '24px', border: `1px solid ${border}`, overflow: 'hidden', boxShadow: '0 16px 64px rgba(0,0,0,0.1)' }}>
          <div style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💼</div>
            <h1 style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', margin: 0 }}>Post a New Job</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: '0.5rem 0 0', fontSize: '0.875rem' }}>Find the perfect freelancer for your project</p>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <Label>Job Title *</Label>
              <input style={inputStyle} placeholder="e.g. Senior React Developer for SaaS platform" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} required
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = border} />
            </div>

            <div>
              <Label>Description *</Label>
              <textarea style={{ ...inputStyle, minHeight: '140px', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6 }}
                placeholder="Describe your project, deliverables, and requirements..."
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = border} />
            </div>

            <div>
              <Label>Required Skills (comma-separated)</Label>
              <input style={inputStyle} placeholder="React, Node.js, Spring Boot..." value={form.skills}
                onChange={e => setForm({ ...form, skills: e.target.value })}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = border} />
            </div>

            <div>
              <Label>Experience Level</Label>
              <select value={form.experienceLevel} onChange={e => setForm({ ...form, experienceLevel: e.target.value })} style={inputStyle}>
                <option value="entry">Entry Level</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            {/* Budget */}
            <div>
              <Label>Budget</Label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <input style={inputStyle} type="number" placeholder="Min ($)" value={form.budgetMin}
                    onChange={e => setForm({ ...form, budgetMin: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = border} />
                </div>
                <div>
                  <input style={inputStyle} type="number" placeholder="Max ($)" value={form.budgetMax}
                    onChange={e => setForm({ ...form, budgetMax: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = border} />
                </div>
                <select value={form.budgetType} onChange={e => setForm({ ...form, budgetType: e.target.value })} style={inputStyle}>
                  <option value="fixed">Fixed Price</option>
                  <option value="hourly">Per Hour</option>
                </select>
              </div>
            </div>

            {/* Location */}
            <div>
              <Label>Location</Label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <input style={inputStyle} placeholder="City" value={form.city}
                  onChange={e => setForm({ ...form, city: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
                <input style={inputStyle} placeholder="Country" value={form.country}
                  onChange={e => setForm({ ...form, country: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: sub, cursor: 'pointer', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={form.isRemote} onChange={e => setForm({ ...form, isRemote: e.target.checked })} />
                This is a remote position
              </label>
            </div>

            {/* Deadline */}
            <div>
              <Label>Application Deadline (optional)</Label>
              <input style={inputStyle} type="date" value={form.deadline}
                onChange={e => setForm({ ...form, deadline: e.target.value })}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = border} />
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '1rem', borderRadius: '12px', border: 'none',
              background: loading ? '#94a3b8' : 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
              color: '#fff', fontWeight: 700, fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 16px rgba(59,130,246,0.4)'
            }}>
              {loading ? '⏳ Posting...' : '🚀 Post Job'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
