import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import { bootstrapDashboardData, saveDashboardData } from '../utils/freelancerDashboardStorage.js';

export default function NotificationsPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = bootstrapDashboardData(user);
    setNotifications(data.notifications || []);
    setLoading(false);
  }, [user]);

  const markAllRead = () => {
    const next = notifications.map((item) => ({ ...item, unread: false }));
    setNotifications(next);
    saveDashboardData(user, { notifications: next });
  };

  const deleteNotification = (id) => {
    const next = notifications.filter((item) => item.id !== id);
    setNotifications(next);
    saveDashboardData(user, { notifications: next });
  };

  const unreadCount = notifications.filter((item) => item.unread).length;

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ margin: 0, color: '#3b82f6', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.72rem' }}>Notifications</p>
            <h1 style={{ margin: '0.4rem 0 0', fontSize: '1.8rem', fontWeight: 800 }}>Stay on top of important updates</h1>
            <p style={{ margin: '0.35rem 0 0', color: sub }}>{unreadCount} unread updates</p>
          </div>
          {unreadCount > 0 && <button onClick={markAllRead} style={{ border: `1px solid ${border}`, background: 'transparent', color: '#3b82f6', fontWeight: 700, padding: '0.7rem 1rem', borderRadius: '10px', cursor: 'pointer' }}>Mark all read</button>}
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: sub }}>Loading notifications…</div> : notifications.length === 0 ? <div style={{ textAlign: 'center', padding: '3rem', color: sub }}>No updates yet.</div> : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>{notifications.map((item) => (
          <div key={item.id} style={{ background: card, border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem', borderLeft: item.unread ? '4px solid #3b82f6' : `4px solid ${border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.8rem' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700 }}>{item.title}</p>
                <p style={{ margin: '0.35rem 0 0', color: sub, lineHeight: 1.6 }}>{item.body}</p>
                <p style={{ margin: '0.35rem 0 0', color: sub, fontSize: '0.8rem' }}>{new Date(item.createdAt).toLocaleString()}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => deleteNotification(item.id)} style={{ border: 'none', background: 'transparent', color: '#ef4444', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
              </div>
            </div>
          </div>
        ))}</div>}
      </div>
    </div>
  );
}
