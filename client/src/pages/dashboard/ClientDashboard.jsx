import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import { logout } from '../../store/authSlice.js';

const STORAGE_KEY = 'skillsphere-client-dashboard';

const createDefaultProfile = (user) => ({
  name: user?.name || 'Alex Morgan',
  title: 'Product & Growth Lead',
  companyName: 'Northstar Labs',
  bio: 'Building thoughtful client experiences and high-performing remote teams.',
  website: 'https://northstarlabs.com',
  location: 'San Francisco, CA',
  email: user?.email || 'alex@northstarlabs.com',
  phone: '+1 (415) 555-0147',
  linkedin: 'https://linkedin.com',
  instagram: 'https://instagram.com',
  github: 'https://github.com',
  avatar: '',
  cover: '',
  verification: 'Verified',
  completeness: 82,
});

const createDefaultJobs = () => [
  {
    id: 'job-1',
    title: 'Senior React Developer',
    status: 'Open',
    budget: '$7,500',
    applicants: 12,
    topApplicant: 'Leah O.',
    skills: ['React', 'TypeScript', 'Node.js'],
    description: 'Design a modern analytics dashboard and support the release cycle.',
  },
  {
    id: 'job-2',
    title: 'Brand Identity Refresh',
    status: 'In Progress',
    budget: '$3,200',
    applicants: 6,
    topApplicant: 'Nadia W.',
    skills: ['Brand Design', 'Figma', 'Illustration'],
    description: 'Develop a fresh visual system for an upcoming product launch.',
  },
];

const createDefaultTeam = () => [
  { id: 1, name: 'Leah Ortiz', role: 'Frontend Engineer', payment: 'Paid', assignment: 'Analytics Portal', rating: 4.9, status: 'Active' },
  { id: 2, name: 'Nadia Williams', role: 'Brand Designer', payment: 'Pending', assignment: 'Launch Assets', rating: 4.8, status: 'Review' },
];

const createDefaultNotifications = () => [
  { id: 1, title: 'New application received', message: 'Ava submitted a proposal for Senior React Developer.', unread: true },
  { id: 2, title: 'Message from Maya', message: 'Maya shared an updated prototype for the landing page.', unread: true },
  { id: 3, title: 'Payment confirmed', message: 'Invoice 2026-07 was marked as paid.', unread: false },
];

const createDefaultMessages = () => [
  { id: 1, name: 'Maya Chen', role: 'UI Designer', unread: 2, pinned: true, archived: false, messages: [{ id: 'm1', author: 'them', text: 'I uploaded the latest mockups for review.' }, { id: 'm2', author: 'me', text: 'Perfect. I will share feedback before noon.' }] },
  { id: 2, name: 'Ava Rios', role: 'Full-stack Developer', unread: 0, pinned: false, archived: false, messages: [{ id: 'm3', author: 'them', text: 'The API integration is ready for QA.' }] },
];

const createDefaultSettings = () => ({
  companySize: '11-50',
  industry: 'Design & Product',
  theme: 'dark',
  emailAlerts: true,
  inAppAlerts: true,
  newApplications: true,
  projectUpdates: true,
  twoFactor: false,
});

const initialDraftJob = () => ({
  title: '',
  description: '',
  skills: '',
  budget: '',
  experience: 'Mid',
  duration: '4-6 weeks',
  freelancers: '1',
  attachment: '',
});

export default function ClientDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { darkMode } = useSelector((state) => state.ui);
  const [activeSection, setActiveSection] = useState('profile');
  const [profile, setProfile] = useState(() => {
    if (typeof window === 'undefined') return createDefaultProfile(user);
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored).profile : createDefaultProfile(user);
    } catch {
      return createDefaultProfile(user);
    }
  });
  const [jobs, setJobs] = useState(() => {
    if (typeof window === 'undefined') return createDefaultJobs();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored).jobs : createDefaultJobs();
    } catch {
      return createDefaultJobs();
    }
  });
  const [team, setTeam] = useState(() => {
    if (typeof window === 'undefined') return createDefaultTeam();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored).team : createDefaultTeam();
    } catch {
      return createDefaultTeam();
    }
  });
  const [notifications, setNotifications] = useState(() => {
    if (typeof window === 'undefined') return createDefaultNotifications();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored).notifications : createDefaultNotifications();
    } catch {
      return createDefaultNotifications();
    }
  });
  const [messages, setMessages] = useState(() => {
    if (typeof window === 'undefined') return createDefaultMessages();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored).messages : createDefaultMessages();
    } catch {
      return createDefaultMessages();
    }
  });
  const [settings, setSettings] = useState(() => {
    if (typeof window === 'undefined') return createDefaultSettings();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored).settings : createDefaultSettings();
    } catch {
      return createDefaultSettings();
    }
  });
  const [draftJob, setDraftJob] = useState(initialDraftJob);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('recent');
  const [previewJob, setPreviewJob] = useState(null);
  const [activeConversationId, setActiveConversationId] = useState(messages[0]?.id || 1);
  const [composeText, setComposeText] = useState('');
  const [newMember, setNewMember] = useState({ name: '', role: '', assignment: '' });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, jobs, team, notifications, messages, settings }));
    }
  }, [profile, jobs, team, notifications, messages, settings]);

  useEffect(() => {
    setProfile((prev) => ({ ...prev, name: user?.name || prev.name, email: user?.email || prev.email }));
  }, [user]);

  const profileCompletion = useMemo(() => {
    const fields = [profile.name, profile.companyName, profile.bio, profile.website, profile.location, profile.email, profile.linkedin];
    const completed = fields.filter(Boolean).length;
    return Math.min(100, Math.round((completed / 7) * 100));
  }, [profile]);

  const filteredJobs = useMemo(() => {
    const normalized = searchTerm.toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch = !normalized || job.title.toLowerCase().includes(normalized) || job.description.toLowerCase().includes(normalized);
      const matchesStatus = statusFilter === 'all' || job.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    }).sort((a, b) => {
      if (sortOrder === 'budget') return Number(b.budget.replace(/[^\d]/g, '')) - Number(a.budget.replace(/[^\d]/g, ''));
      return b.id.localeCompare(a.id);
    });
  }, [jobs, searchTerm, statusFilter, sortOrder]);

  const activeConversation = messages.find((item) => item.id === activeConversationId) || messages[0];

  const handleImageUpload = (event, target) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((prev) => ({ ...prev, [target]: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handlePostJob = (mode) => {
    const newJob = {
      id: `job-${Date.now()}`,
      title: draftJob.title || 'New Client Brief',
      status: mode === 'draft' ? 'Draft' : 'Open',
      budget: draftJob.budget || '$2,500',
      applicants: 0,
      topApplicant: 'No applicants yet',
      skills: draftJob.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
      description: draftJob.description || 'A polished new opportunity for a standout freelancer.',
    };
    setJobs((prev) => [newJob, ...prev]);
    setDraftJob(initialDraftJob());
    setPreviewJob(null);
    setActiveSection('manage-jobs');
  };

  const handleCloseJob = (jobId) => {
    setJobs((prev) => prev.map((job) => (job.id === jobId ? { ...job, status: 'Closed' } : job)));
  };

  const handleAddMember = () => {
    if (!newMember.name.trim()) return;
    setTeam((prev) => [{ id: Date.now(), ...newMember, payment: 'Pending', rating: 4.7, status: 'New' }, ...prev]);
    setNewMember({ name: '', role: '', assignment: '' });
  };

  const handleMarkNotification = (id) => {
    setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, unread: !item.unread } : item)));
  };

  const handleDeleteNotification = (id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSendMessage = () => {
    if (!composeText.trim() || !activeConversation) return;
    const message = { id: `msg-${Date.now()}`, author: 'me', text: composeText };
    setMessages((prev) => prev.map((conversation) => conversation.id === activeConversation.id ? { ...conversation, messages: [...conversation.messages, message], unread: 0 } : conversation));
    setComposeText('');
    setTimeout(() => {
      setMessages((prev) => prev.map((conversation) => conversation.id === activeConversation.id ? { ...conversation, messages: [...conversation.messages, { id: `msg-${Date.now()}-reply`, author: 'them', text: 'Thanks! I will update the deliverables by tomorrow.' }] } : conversation));
    }, 600);
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('skillSphereUser');
  };

  const sections = [
    { key: 'profile', label: 'Profile', icon: '👤' },
    { key: 'post-job', label: 'Post Job', icon: '📝' },
    { key: 'manage-jobs', label: 'Manage Jobs', icon: '📋' },
    { key: 'manage-team', label: 'Manage Team', icon: '👥' },
    { key: 'analytics', label: 'Analytics', icon: '📊' },
    { key: 'messages', label: 'Messages', icon: '💬' },
    { key: 'settings', label: 'Settings', icon: '⚙️' },
    { key: 'notifications', label: 'Notifications', icon: '🔔' },
  ];

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.95)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)';

  return (
    <div style={{ minHeight: '100vh', background: bg, color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.75rem 1.25rem 3rem', display: 'grid', gap: '1.25rem', gridTemplateColumns: '280px 1fr' }}>
        <aside style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)', height: 'fit-content', position: 'sticky', top: '88px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.2rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', overflow: 'hidden', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800 }}>
              {profile.avatar ? <img src={profile.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>{profile.name?.charAt(0).toUpperCase()}</span>}
            </div>
            <div>
              <div style={{ fontWeight: 800 }}>{profile.name}</div>
              <div style={{ color: sub, fontSize: '0.75rem' }}>{profile.companyName}</div>
            </div>
          </div>

          <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '14px', background: darkMode ? 'rgba(37,99,235,0.14)' : 'rgba(37,99,235,0.08)', color: '#2563eb', fontWeight: 700, fontSize: '0.82rem' }}>
            Client workspace · {profileCompletion}% complete
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {sections.map((section) => (
              <button key={section.key} type="button" onClick={() => setActiveSection(section.key)} style={{ border: 'none', background: activeSection === section.key ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)', color: activeSection === section.key ? '#fff' : text, padding: '0.8rem 0.9rem', borderRadius: '12px', cursor: 'pointer', textAlign: 'left', fontWeight: 700 }}>
                {section.icon} {section.label}
              </button>
            ))}
          </div>

          <button type="button" onClick={handleLogout} style={{ width: '100%', marginTop: '1rem', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.25)', background: 'transparent', color: '#ef4444', padding: '0.8rem 0.9rem', fontWeight: 700, cursor: 'pointer' }}>
            🚪 Logout
          </button>
        </aside>

        <main style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem 1.3rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <div>
                <div style={{ color: '#2563eb', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', fontSize: '0.72rem' }}>Client Dashboard</div>
                <h1 style={{ margin: '0.25rem 0 0.35rem', fontSize: '1.45rem', fontWeight: 800 }}>{user?.name ? `Welcome back, ${user.name}` : 'Welcome back'}</h1>
                <p style={{ margin: 0, color: sub }}>Run hiring, collaboration, and team performance from one polished workspace.</p>
              </div>
              <Link to="/jobs/create" style={{ textDecoration: 'none', padding: '0.8rem 1.2rem', borderRadius: '12px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700 }}>+ Post a New Job</Link>
            </div>
          </div>

          {activeSection === 'profile' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', height: '220px', background: 'linear-gradient(135deg,#1d4ed8,#312e81)', marginBottom: '1rem' }}>
                {profile.cover ? <img src={profile.cover} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', backgroundImage: 'linear-gradient(135deg,#1e3a8a,#7c3aed)', opacity: 0.9 }} />}
                <label style={{ position: 'absolute', right: '1rem', bottom: '1rem', padding: '0.6rem 0.9rem', borderRadius: '999px', background: 'rgba(255,255,255,0.9)', color: '#0f172a', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
                  Change cover
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(event) => handleImageUpload(event, 'cover')} />
                </label>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{ width: '92px', height: '92px', borderRadius: '50%', overflow: 'hidden', border: '4px solid #fff', marginTop: '-48px', marginLeft: '1rem', background: 'linear-gradient(135deg,#60a5fa,#7c3aed)' }}>
                  {profile.avatar ? <img src={profile.avatar} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '1.75rem' }}>{profile.name?.charAt(0).toUpperCase()}</div>}
                </div>
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{profile.name}</h2>
                    <span style={{ padding: '0.3rem 0.6rem', borderRadius: '999px', background: 'rgba(16,185,129,0.14)', color: '#10b981', fontSize: '0.75rem', fontWeight: 700 }}>{profile.verification}</span>
                  </div>
                  <p style={{ margin: '0.25rem 0 0', color: sub }}>{profile.title}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Company name</span>
                    <input value={profile.companyName} onChange={(event) => setProfile({ ...profile, companyName: event.target.value })} style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Bio / description</span>
                    <textarea value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} rows="4" style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Website</span>
                    <input value={profile.website} onChange={(event) => setProfile({ ...profile, website: event.target.value })} style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Location</span>
                    <input value={profile.location} onChange={(event) => setProfile({ ...profile, location: event.target.value })} style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Email</span>
                    <input value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Phone</span>
                    <input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Profile picture</span>
                    <label style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px dashed ${border}`, textAlign: 'center', cursor: 'pointer', color: '#2563eb', fontWeight: 700 }}>
                      Upload image
                      <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(event) => handleImageUpload(event, 'avatar')} />
                    </label>
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Social links</span>
                    <input value={profile.linkedin} onChange={(event) => setProfile({ ...profile, linkedin: event.target.value })} placeholder="LinkedIn" style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text, marginBottom: '0.3rem' }} />
                    <input value={profile.instagram} onChange={(event) => setProfile({ ...profile, instagram: event.target.value })} placeholder="Instagram" style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text, marginBottom: '0.3rem' }} />
                    <input value={profile.github} onChange={(event) => setProfile({ ...profile, github: event.target.value })} placeholder="GitHub" style={{ padding: '0.75rem 0.85rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                </div>
              </div>
            </section>
          )}

          {activeSection === 'post-job' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Post a new job</h2>
                  <p style={{ margin: '0.15rem 0 0', color: sub }}>Plan a clear brief with expectations and budget upfront.</p>
                </div>
                <button type="button" onClick={() => setPreviewJob({ ...draftJob, skills: draftJob.skills.split(',').map((s) => s.trim()).filter(Boolean) })} style={{ border: '1px solid rgba(37,99,235,0.2)', background: 'transparent', color: '#2563eb', padding: '0.7rem 0.95rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Preview</button>
              </div>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1.2fr 0.8fr' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Job title</span>
                    <input value={draftJob.title} onChange={(event) => setDraftJob({ ...draftJob, title: event.target.value })} style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Job description</span>
                    <textarea value={draftJob.description} onChange={(event) => setDraftJob({ ...draftJob, description: event.target.value })} rows="5" style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Required skills</span>
                    <input value={draftJob.skills} onChange={(event) => setDraftJob({ ...draftJob, skills: event.target.value })} placeholder="React, TypeScript, UI design" style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Budget / hourly rate</span>
                    <input value={draftJob.budget} onChange={(event) => setDraftJob({ ...draftJob, budget: event.target.value })} style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Experience level</span>
                    <select value={draftJob.experience} onChange={(event) => setDraftJob({ ...draftJob, experience: event.target.value })} style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }}>
                      <option>Entry</option>
                      <option>Mid</option>
                      <option>Expert</option>
                    </select>
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Project duration</span>
                    <input value={draftJob.duration} onChange={(event) => setDraftJob({ ...draftJob, duration: event.target.value })} style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Freelancers needed</span>
                    <input value={draftJob.freelancers} onChange={(event) => setDraftJob({ ...draftJob, freelancers: event.target.value })} style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: sub }}>Attachment</span>
                    <input type="file" onChange={(event) => setDraftJob({ ...draftJob, attachment: event.target.files?.[0]?.name || '' })} style={{ padding: '0.8rem 0.9rem', borderRadius: '12px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => handlePostJob('draft')} style={{ border: 'none', background: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)', color: text, padding: '0.8rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Save as draft</button>
                <button type="button" onClick={() => handlePostJob('publish')} style={{ border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', padding: '0.8rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Post job</button>
              </div>
              {previewJob && (
                <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '16px', background: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.3rem' }}>Preview</div>
                  <div style={{ color: '#2563eb', fontWeight: 700 }}>{previewJob.title || 'Untitled opportunity'}</div>
                  <div style={{ color: sub, marginTop: '0.3rem' }}>{previewJob.description}</div>
                  <div style={{ marginTop: '0.6rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {previewJob.skills.map((skill) => <span key={skill} style={{ padding: '0.3rem 0.6rem', borderRadius: '999px', background: 'rgba(37,99,235,0.12)', color: '#2563eb', fontSize: '0.72rem', fontWeight: 700 }}>{skill}</span>)}
                  </div>
                </div>
              )}
            </section>
          )}

          {activeSection === 'manage-jobs' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Manage jobs</h2>
                  <p style={{ margin: '0.2rem 0 0', color: sub }}>Monitor openings, progress, and applicants in one place.</p>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search jobs" style={{ padding: '0.7rem 0.8rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} style={{ padding: '0.7rem 0.8rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }}>
                    <option value="all">All</option>
                    <option value="open">Open</option>
                    <option value="in progress">In Progress</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                  <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} style={{ padding: '0.7rem 0.8rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }}>
                    <option value="recent">Most recent</option>
                    <option value="budget">Largest budget</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {filteredJobs.map((job) => (
                  <div key={job.id} style={{ border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem', background: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 800 }}>{job.title}</div>
                        <div style={{ color: sub, marginTop: '0.2rem', fontSize: '0.9rem' }}>{job.description}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ padding: '0.35rem 0.7rem', borderRadius: '999px', background: 'rgba(37,99,235,0.12)', color: '#2563eb', fontWeight: 700, fontSize: '0.74rem' }}>{job.status}</span>
                        <button type="button" onClick={() => handleCloseJob(job.id)} style={{ border: '1px solid rgba(239,68,68,0.25)', background: 'transparent', color: '#ef4444', padding: '0.5rem 0.8rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Close</button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginTop: '0.9rem', color: sub, flexWrap: 'wrap' }}>
                      <div>Budget: {job.budget}</div>
                      <div>Applications: {job.applicants}</div>
                      <div>Top applicant: {job.topApplicant}</div>
                      <div>Skills: {job.skills.join(', ')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeSection === 'manage-team' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Manage team</h2>
                  <p style={{ margin: '0.2rem 0 0', color: sub }}>Keep freelancers organized across contracts, payments, and deliverables.</p>
                </div>
                <button type="button" onClick={() => setActiveSection('post-job')} style={{ border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', padding: '0.8rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>+ Add new team member</button>
              </div>
              <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem' }}>
                  <input value={newMember.name} onChange={(event) => setNewMember({ ...newMember, name: event.target.value })} placeholder="Name" style={{ padding: '0.8rem 0.9rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  <input value={newMember.role} onChange={(event) => setNewMember({ ...newMember, role: event.target.value })} placeholder="Role" style={{ padding: '0.8rem 0.9rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  <input value={newMember.assignment} onChange={(event) => setNewMember({ ...newMember, assignment: event.target.value })} placeholder="Assignment" style={{ padding: '0.8rem 0.9rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                </div>
                <button type="button" onClick={handleAddMember} style={{ width: 'fit-content', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', padding: '0.75rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Add member</button>
              </div>
              <div style={{ display: 'grid', gap: '0.8rem' }}>
                {team.map((member) => (
                  <div key={member.id} style={{ border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem', background: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 800 }}>{member.name}</div>
                        <div style={{ color: sub, marginTop: '0.2rem' }}>{member.role}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ padding: '0.35rem 0.7rem', borderRadius: '999px', background: 'rgba(16,185,129,0.14)', color: '#10b981', fontWeight: 700, fontSize: '0.74rem' }}>{member.payment}</span>
                        <span style={{ padding: '0.35rem 0.7rem', borderRadius: '999px', background: 'rgba(245,158,11,0.12)', color: '#f59e0b', fontWeight: 700, fontSize: '0.74rem' }}>{member.status}</span>
                      </div>
                    </div>
                    <div style={{ color: sub, marginTop: '0.75rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      <div>Assignment: {member.assignment}</div>
                      <div>Rating: {member.rating}/5</div>
                      <div>Message · Review · Payment</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeSection === 'analytics' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                {[
                  { label: 'Total jobs posted', value: jobs.length },
                  { label: 'Spent on hiring', value: '$18.4K' },
                  { label: 'Active projects', value: '4' },
                  { label: 'Completed projects', value: '11' },
                  { label: 'Average freelancer rating', value: '4.8/5' },
                ].map((item) => (
                  <div key={item.label} style={{ border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem', background: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)' }}>
                    <div style={{ color: sub, fontSize: '0.8rem' }}>{item.label}</div>
                    <div style={{ fontWeight: 900, fontSize: '1.3rem', marginTop: '0.35rem' }}>{item.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1rem', border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem' }}>
                <div style={{ fontWeight: 800, marginBottom: '0.7rem' }}>Spending trend</div>
                <div style={{ display: 'flex', gap: '0.6rem', height: '180px', alignItems: 'flex-end' }}>
                  {[42, 68, 52, 76, 88, 96].map((value, index) => (
                    <div key={index} style={{ flex: 1, borderRadius: '10px 10px 0 0', background: 'linear-gradient(180deg,#2563eb,#7c3aed)', height: `${value}%` }} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeSection === 'messages' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Messages</h2>
                  <p style={{ margin: '0.2rem 0 0', color: sub }}>Stay in the loop with your team and collaborators.</p>
                </div>
                <div style={{ color: '#2563eb', fontWeight: 700 }}>Unread: {messages.reduce((sum, item) => sum + item.unread, 0)}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {messages.map((conversation) => (
                    <button key={conversation.id} type="button" onClick={() => setActiveConversationId(conversation.id)} style={{ border: activeConversation?.id === conversation.id ? '1px solid rgba(37,99,235,0.3)' : `1px solid ${border}`, borderRadius: '12px', background: activeConversation?.id === conversation.id ? 'rgba(37,99,235,0.1)' : darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)', padding: '0.8rem', textAlign: 'left', cursor: 'pointer' }}>
                      <div style={{ fontWeight: 800 }}>{conversation.name}</div>
                      <div style={{ color: sub, fontSize: '0.8rem', marginTop: '0.2rem' }}>{conversation.role}</div>
                    </button>
                  ))}
                </div>
                <div style={{ border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem', minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 800, marginBottom: '0.8rem' }}>{activeConversation?.name}</div>
                    {activeConversation?.messages?.map((message) => (
                      <div key={message.id} style={{ marginBottom: '0.65rem', display: 'flex', justifyContent: message.author === 'me' ? 'flex-end' : 'flex-start' }}>
                        <div style={{ padding: '0.7rem 0.8rem', borderRadius: '12px', background: message.author === 'me' ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)', color: message.author === 'me' ? '#fff' : text, maxWidth: '75%' }}>{message.text}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <input value={composeText} onChange={(event) => setComposeText(event.target.value)} placeholder="Write a message" style={{ flex: 1, padding: '0.8rem 0.9rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                    <button type="button" onClick={handleSendMessage} style={{ border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', padding: '0.8rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Send</button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeSection === 'settings' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
                <div style={{ border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.75rem' }}>Account</div>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginBottom: '0.7rem' }}>
                    <span style={{ fontSize: '0.8rem', color: sub }}>Company size</span>
                    <input value={settings.companySize} onChange={(event) => setSettings({ ...settings, companySize: event.target.value })} style={{ padding: '0.7rem 0.8rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <span style={{ fontSize: '0.8rem', color: sub }}>Industry</span>
                    <input value={settings.industry} onChange={(event) => setSettings({ ...settings, industry: event.target.value })} style={{ padding: '0.7rem 0.8rem', borderRadius: '10px', border: `1px solid ${border}`, background: darkMode ? 'rgba(255,255,255,0.04)' : '#fff', color: text }} />
                  </label>
                </div>
                <div style={{ border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.75rem' }}>Security</div>
                  <button type="button" style={{ border: '1px solid rgba(37,99,235,0.2)', background: 'transparent', color: '#2563eb', padding: '0.7rem 0.9rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Change password</button>
                  <div style={{ marginTop: '0.8rem', color: sub }}>2FA setup available for added security.</div>
                </div>
                <div style={{ border: `1px solid ${border}`, borderRadius: '16px', padding: '1rem' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.75rem' }}>Theme</div>
                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button type="button" onClick={() => setSettings({ ...settings, theme: 'dark' })} style={{ border: 'none', background: settings.theme === 'dark' ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)', color: settings.theme === 'dark' ? '#fff' : text, padding: '0.7rem 0.9rem', borderRadius: '10px', fontWeight: 700 }}>Dark</button>
                    <button type="button" onClick={() => setSettings({ ...settings, theme: 'light' })} style={{ border: 'none', background: settings.theme === 'light' ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)', color: settings.theme === 'light' ? '#fff' : text, padding: '0.7rem 0.9rem', borderRadius: '10px', fontWeight: 700 }}>Light</button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeSection === 'notifications' && (
            <section style={{ background: card, border: `1px solid ${border}`, borderRadius: '24px', padding: '1.25rem', boxShadow: darkMode ? '0 18px 55px rgba(2,6,23,0.45)' : '0 18px 55px rgba(15,23,42,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Notifications</h2>
                  <p style={{ margin: '0.2rem 0 0', color: sub }}>Keep up with applications, new messages, and payments.</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {notifications.map((item) => (
                  <div key={item.id} style={{ border: `1px solid ${border}`, borderRadius: '14px', padding: '0.9rem', background: item.unread ? 'rgba(37,99,235,0.09)' : darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 800 }}>{item.title}</div>
                        <div style={{ color: sub, marginTop: '0.2rem' }}>{item.message}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button type="button" onClick={() => handleMarkNotification(item.id)} style={{ border: '1px solid rgba(37,99,235,0.2)', background: 'transparent', color: '#2563eb', padding: '0.55rem 0.75rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>{item.unread ? 'Mark read' : 'Mark unread'}</button>
                        <button type="button" onClick={() => handleDeleteNotification(item.id)} style={{ border: '1px solid rgba(239,68,68,0.25)', background: 'transparent', color: '#ef4444', padding: '0.55rem 0.75rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
