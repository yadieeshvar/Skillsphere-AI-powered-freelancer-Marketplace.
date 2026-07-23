import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import toast from 'react-hot-toast';
import { bootstrapDashboardData, saveDashboardData } from '../utils/freelancerDashboardStorage.js';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { darkMode } = useSelector((state) => state.ui);

  const background = darkMode ? '#020617' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
  const fieldBg = darkMode ? 'rgba(255,255,255,0.06)' : '#ffffff';

  const [activeTab, setActiveTab] = useState('account');
  const [settings, setSettings] = useState({ emailNotifications: true, inAppNotifications: true, darkMode, twoFactorEnabled: false, paymentMethod: 'Bank transfer', withdrawalSettings: 'Weekly', recoveryEmail: 'backup@example.com' });
  const [feedbackType, setFeedbackType] = useState('General feedback');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  useEffect(() => {
    const data = bootstrapDashboardData(user);
    setSettings((current) => ({ ...current, ...data.settings }));
  }, [user]);

  const inputStyle = {
    width: '100%', padding: '0.9rem 1rem', borderRadius: '14px', border: `1px solid ${border}`, background: fieldBg, color: text, fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box', minHeight: '48px', fontFamily: 'inherit'
  };

  const tabs = [
    { id: 'account', label: 'Account' },
    { id: 'theme', label: 'Theme' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'payment', label: 'Payment' },
    { id: 'help', label: 'Help' },
  ];

  const Section = ({ title, children }) => (
    <section style={{ background: darkMode ? 'rgba(15,23,42,0.92)' : '#ffffff', borderRadius: '24px', border: `1px solid ${border}`, padding: '1.4rem', marginBottom: '1.2rem' }}>
      <h2 style={{ margin: 0, color: text, fontSize: '1.2rem', fontWeight: 800 }}>{title}</h2>
      <div style={{ marginTop: '1rem' }}>{children}</div>
    </section>
  );

  const toggleSetting = (key) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    saveDashboardData(user, { settings: next });
  };

  const handleFeedbackSubmit = () => {
    if (!feedbackMessage.trim()) {
      toast.error('Please add a message before sending feedback.');
      return;
    }
    toast.success('Feedback submitted successfully.');
    setFeedbackMessage('');
  };

  return (
    <div style={{ background, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <header style={{ marginBottom: '1.5rem' }}>
          <p style={{ color: '#3b82f6', margin: 0, textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 700, fontSize: '0.72rem' }}>Settings</p>
          <h1 style={{ margin: '0.45rem 0 0', fontSize: '1.9rem', fontWeight: 800 }}>Control your account, preferences, and support options</h1>
          <p style={{ margin: '0.45rem 0 0', color: sub }}>Everything is organized so you can manage your freelancer workspace in one place.</p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.2rem' }}>
          <aside style={{ borderRadius: '20px', border: `1px solid ${border}`, padding: '0.8rem', background: darkMode ? 'rgba(15,23,42,0.92)' : '#ffffff' }}>
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ width: '100%', padding: '0.85rem 0.9rem', textAlign: 'left', borderRadius: '12px', border: 'none', background: activeTab === tab.id ? 'rgba(59,130,246,0.12)' : 'transparent', color: activeTab === tab.id ? '#3b82f6' : sub, fontWeight: 700, cursor: 'pointer', marginBottom: '0.45rem' }}>{tab.label}</button>
            ))}
          </aside>

          <main>
            {activeTab === 'account' && (
              <>
                <Section title="Account">
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800 }}>{(user?.name || 'U').split(' ').map((item) => item[0]).join('').slice(0, 2)}</div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 800 }}>{user?.name}</p>
                      <p style={{ margin: '0.25rem 0 0', color: sub }}>{user?.email}</p>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
                    <input style={inputStyle} value={user?.name || ''} placeholder="Full name" />
                    <input style={inputStyle} value={user?.email || ''} placeholder="Email" />
                    <button onClick={() => toast.success('Your account details are ready to update.')} style={{ padding: '0.85rem 1rem', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Save account info</button>
                  </div>
                </Section>
              </>
            )}

            {activeTab === 'theme' && (
              <Section title="Theme">
                <p style={{ margin: 0, color: sub }}>Choose a visual mode that fits your workflow.</p>
                <div style={{ display: 'grid', gap: '0.9rem', marginTop: '1rem' }}>
                  <button onClick={() => toggleSetting('darkMode')} style={{ padding: '1rem', borderRadius: '14px', border: `1px solid ${border}`, background: settings.darkMode ? 'rgba(59,130,246,0.12)' : 'transparent', color: text, fontWeight: 700, textAlign: 'left' }}>🌙 Dark theme {settings.darkMode ? 'enabled' : 'disabled'}</button>
                  <button onClick={() => toggleSetting('darkMode')} style={{ padding: '1rem', borderRadius: '14px', border: `1px solid ${border}`, background: !settings.darkMode ? 'rgba(16,185,129,0.12)' : 'transparent', color: text, fontWeight: 700, textAlign: 'left' }}>☀️ Light theme {settings.darkMode ? 'available' : 'active'}</button>
                </div>
              </Section>
            )}

            {activeTab === 'notifications' && (
              <Section title="Notifications">
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                  {[
                    ['emailNotifications', 'Email notifications'],
                    ['inAppNotifications', 'In-app notifications'],
                    ['twoFactorEnabled', 'Two-factor authentication'],
                  ].map(([key, label]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.9rem 1rem', borderRadius: '14px', border: `1px solid ${border}` }}>
                      <span>{label}</span>
                      <button onClick={() => toggleSetting(key)} style={{ width: '48px', height: '26px', borderRadius: '999px', border: 'none', background: settings[key] ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : '#cbd5e1', cursor: 'pointer', position: 'relative' }}>
                        <span style={{ position: 'absolute', top: '50%', left: settings[key] ? '24px' : '4px', transform: 'translateY(-50%)', width: '18px', height: '18px', borderRadius: '50%', background: '#fff' }} />
                      </button>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {activeTab === 'payment' && (
              <Section title="Payment">
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                  <input style={inputStyle} value={settings.paymentMethod} onChange={(e) => setSettings({ ...settings, paymentMethod: e.target.value })} placeholder="Payment method" />
                  <input style={inputStyle} value={settings.withdrawalSettings} onChange={(e) => setSettings({ ...settings, withdrawalSettings: e.target.value })} placeholder="Withdrawal settings" />
                  <input style={inputStyle} value={settings.recoveryEmail} onChange={(e) => setSettings({ ...settings, recoveryEmail: e.target.value })} placeholder="Recovery email" />
                  <button onClick={() => { saveDashboardData(user, { settings }); toast.success('Payment preferences updated.'); }} style={{ padding: '0.85rem 1rem', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Save payment settings</button>
                </div>
              </Section>
            )}

            {activeTab === 'help' && (
              <Section title="Help & Support">
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                  <button onClick={() => navigate('/help')} style={{ padding: '0.9rem 1rem', borderRadius: '12px', border: `1px solid ${border}`, background: 'transparent', color: text, fontWeight: 700, textAlign: 'left' }}>Help center</button>
                  <select value={feedbackType} onChange={(e) => setFeedbackType(e.target.value)} style={inputStyle}>
                    <option>General feedback</option>
                    <option>Bug report</option>
                    <option>Feature request</option>
                  </select>
                  <textarea value={feedbackMessage} onChange={(e) => setFeedbackMessage(e.target.value)} rows="5" style={{ ...inputStyle, minHeight: '140px', resize: 'vertical' }} placeholder="Tell us what you need help with" />
                  <button onClick={handleFeedbackSubmit} style={{ padding: '0.85rem 1rem', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Submit feedback</button>
                </div>
              </Section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
