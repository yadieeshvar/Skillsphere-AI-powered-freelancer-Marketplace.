import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function ApplyJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useSelector(state => state.ui);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.05)' : '#fff';

  const [form, setForm] = useState({ coverLetter: '', proposedRate: '', deliveryTime: '' });
  const [loading, setLoading] = useState(false);

  const inputStyle = {
    width: '100%', padding: '0.8rem 1rem', borderRadius: '10px',
    border: `1.5px solid ${border}`, background: inputBg,
    color: text, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s', fontFamily: 'inherit'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.coverLetter) { toast.error('A cover letter is required'); return; }
    setLoading(true);
    try {
      await api.post(`/jobs/${id}/apply`, {
        coverLetter: form.coverLetter,
        proposedRate: parseFloat(form.proposedRate) || undefined,
        deliveryTime: parseInt(form.deliveryTime) || undefined,
      });
      toast.success('Application submitted successfully!');
      navigate('/applications');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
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
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '2rem 1rem' }}>
        <button onClick={() => navigate(`/jobs/${id}`)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 600, marginBottom: '1.5rem', padding: 0 }}>
          ← Back to Job
        </button>

        <div style={{ background: card, borderRadius: '24px', border: `1px solid ${border}`, overflow: 'hidden', boxShadow: '0 16px 64px rgba(0,0,0,0.1)' }}>
          <div style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚀</div>
            <h1 style={{ color: '#fff', fontWeight: 800, fontSize: '1.5rem', margin: 0 }}>Apply for this Job</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: '0.5rem 0 0', fontSize: '0.875rem' }}>Show why you're the best fit</p>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <Label>Cover Letter *</Label>
              <textarea
                style={{ ...inputStyle, minHeight: '180px', resize: 'vertical', lineHeight: 1.7 }}
                placeholder="Introduce yourself, describe your relevant experience, and explain why you're the perfect fit for this project..."
                value={form.coverLetter}
                onChange={e => setForm({ ...form, coverLetter: e.target.value })}
                required
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = border}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <Label>Proposed Rate ($/hr or fixed $)</Label>
                <input style={inputStyle} type="number" placeholder="e.g. 50" value={form.proposedRate}
                  onChange={e => setForm({ ...form, proposedRate: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
              </div>
              <div>
                <Label>Estimated Delivery (days)</Label>
                <input style={inputStyle} type="number" placeholder="e.g. 14" value={form.deliveryTime}
                  onChange={e => setForm({ ...form, deliveryTime: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = border} />
              </div>
            </div>

            <div style={{
              background: 'rgba(59,130,246,0.08)', borderRadius: '10px',
              border: '1px solid rgba(59,130,246,0.2)', padding: '1rem', fontSize: '0.85rem', color: sub, lineHeight: 1.6
            }}>
              💡 <strong>Tip:</strong> Personalize your cover letter with specific details about the project. Tailored applications are 3x more likely to be accepted.
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '1rem', borderRadius: '12px', border: 'none',
              background: loading ? '#94a3b8' : 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
              color: '#fff', fontWeight: 700, fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 16px rgba(59,130,246,0.4)'
            }}>
              {loading ? '⏳ Submitting...' : '🚀 Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
