import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/authSlice.js';

export default function Navbar() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(true);
  const profileRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('skillSphereUser');
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/dashboard';
    return `/dashboard/${user.role}`;
  };

  const isActive = (path) => location.pathname === path;

  /**
   * Role-aware navigation links
   * - Freelancer: Dashboard, Find Jobs, Gigs
   * - Client:     Dashboard, Find Freelancers, Post a Job
   * - Guest:      Home, Browse Jobs, Post a Job
   */
  const getNavLinks = () => {
    if (!isAuthenticated || !user) {
      return [
        { label: 'Home', href: '/' },
        { label: 'Browse Jobs', href: '/jobs', highlight: true },
        { label: 'Post a Job', href: '/jobs/create', highlight: true },
      ];
    }
    if (user.role === 'freelancer') {
      return [
        { label: 'Dashboard', href: `/dashboard/freelancer` },
        { label: 'Find Jobs', href: '/jobs', highlight: true },
        { label: 'Gigs', href: '/gigs', highlight: true },
      ];
    }
    if (user.role === 'client') {
      return [
        { label: 'Dashboard', href: `/dashboard/client` },
        { label: 'Find Freelancers', href: '/freelancers', highlight: true },
        { label: 'Post a Job', href: '/jobs/create', highlight: true },
      ];
    }
    if (user.role === 'admin') {
      return [
        { label: 'Dashboard', href: '/dashboard/admin' },
        { label: 'Users', href: '/admin/users', highlight: true },
        { label: 'Jobs', href: '/admin/jobs', highlight: true },
      ];
    }
    return [];
  };

  const navLinks = getNavLinks();

  /**
   * Role-aware dropdown items inside the profile menu
   */
  const getDropdownItems = () => {
    const common = [
      { label: '⚙️ Settings', href: '/settings' },
      { label: '🔔 Notifications', href: '/notifications' },
    ];

    if (!user) return common;

    const profileLink = { label: '👤 Profile', href: '/profile' };
    const analyticsLink = { label: '📊 Analytics', href: '/analytics' };

    if (user.role === 'freelancer') {
      return [
        profileLink,
        { label: '💼 Find Jobs', href: '/jobs' },
        { label: '🎯 Gigs', href: '/gigs' },
        analyticsLink,
        ...common,
      ];
    }
    if (user.role === 'client') {
      return [
        profileLink,
        { label: '🔍 Find Freelancers', href: '/freelancers' },
        { label: '📝 Post a Job', href: '/jobs/create' },
        analyticsLink,
        ...common,
      ];
    }
    if (user.role === 'admin') {
      return [
        profileLink,
        { label: '👥 Manage Users', href: '/admin/users' },
        { label: '📋 Manage Jobs', href: '/admin/jobs' },
        { label: '📈 Reports', href: '/admin/reports' },
        ...common,
      ];
    }
    return [profileLink, analyticsLink, ...common];
  };

  const dropdownItems = getDropdownItems();

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(0,0,0,0.06)',
      boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
      transition: 'all 0.3s ease',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(59,130,246,0.4)', overflow: 'hidden',
          }}>
            <img
              src="/logo.svg"
              alt="SkillSphere logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: logoLoaded ? 'block' : 'none' }}
              onError={() => setLogoLoaded(false)}
            />
            {!logoLoaded && (
              <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#fff', fontWeight: 800, fontSize: '18px' }}>S</span>
              </div>
            )}
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.3rem', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            SkillSphere
          </span>
        </Link>

        {/* Center nav links */}
        <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }} className="hide-mobile">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              style={{
                textDecoration: 'none', padding: '0.65rem 1rem', borderRadius: '10px',
                fontSize: '0.92rem', fontWeight: 600, transition: 'all 0.2s',
                color: link.highlight ? '#fff' : isActive(link.href) ? '#3b82f6' : '#64748b',
                background: link.highlight
                  ? 'linear-gradient(135deg,#2563eb,#7c3aed)'
                  : isActive(link.href) ? 'rgba(59,130,246,0.12)' : 'transparent',
                border: link.highlight ? '1px solid rgba(255,255,255,0.16)' : 'none',
                boxShadow: link.highlight ? '0 10px 30px rgba(37,99,235,0.18)' : 'none',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isAuthenticated && user ? (
            <>
              {/* Role badge */}
              <span style={{
                padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700,
                textTransform: 'capitalize',
                background: user.role === 'freelancer'
                  ? 'rgba(139,92,246,0.12)'
                  : user.role === 'client'
                    ? 'rgba(37,99,235,0.12)'
                    : 'rgba(239,68,68,0.12)',
                color: user.role === 'freelancer'
                  ? '#7c3aed'
                  : user.role === 'client'
                    ? '#2563eb'
                    : '#dc2626',
              }} className="hide-mobile">
                {user.role}
              </span>

              {/* Dashboard shortcut */}
              <Link
                to={getDashboardLink()}
                style={{
                  textDecoration: 'none', padding: '0.5rem 1rem', borderRadius: '8px',
                  fontSize: '0.875rem', fontWeight: 600,
                  background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                  color: '#fff', boxShadow: '0 2px 8px rgba(59,130,246,0.3)', transition: 'all 0.2s',
                }}
                className="hide-mobile"
              >
                Dashboard
              </Link>

              {/* Avatar + dropdown */}
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  style={{
                    width: 40, height: 40, borderRadius: '50%', border: '2px solid #3b82f6',
                    cursor: 'pointer', overflow: 'hidden', background: 'none', padding: 0,
                  }}
                >
                  {user.avatar
                    ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : (
                      <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                </button>

                {profileOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: 'calc(100% + 0.5rem)',
                    width: '240px', borderRadius: '16px',
                    background: 'rgba(255,255,255,0.98)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(0,0,0,0.08)',
                    boxShadow: '0 16px 48px rgba(0,0,0,0.18)',
                    padding: '0.5rem', zIndex: 100,
                  }}>
                    {/* User info */}
                    <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid rgba(0,0,0,0.06)', marginBottom: '0.25rem' }}>
                      <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{user.name}</div>
                      <div style={{
                        fontSize: '0.72rem', fontWeight: 600, textTransform: 'capitalize', marginTop: '0.15rem',
                        color: user.role === 'freelancer' ? '#7c3aed' : user.role === 'client' ? '#2563eb' : '#dc2626',
                      }}>
                        {user.role} account
                      </div>
                    </div>

                    {/* Role-specific links */}
                    {dropdownItems.map((item) => (
                      <Link
                        key={item.href}
                        to={item.href}
                        onClick={() => setProfileOpen(false)}
                        style={{
                          display: 'block', padding: '0.6rem 1rem', borderRadius: '8px',
                          textDecoration: 'none', fontSize: '0.875rem',
                          color: '#475569', transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => { e.target.style.background = 'rgba(59,130,246,0.06)'; e.target.style.color = '#3b82f6'; }}
                        onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#475569'; }}
                      >
                        {item.label}
                      </Link>
                    ))}

                    <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', marginTop: '0.25rem', paddingTop: '0.25rem' }}>
                      <button
                        onClick={handleLogout}
                        style={{
                          width: '100%', textAlign: 'left', padding: '0.6rem 1rem', borderRadius: '8px',
                          border: 'none', cursor: 'pointer', background: 'transparent',
                          color: '#ef4444', fontSize: '0.875rem', transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => { e.target.style.background = 'rgba(239,68,68,0.08)'; }}
                        onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}
                      >
                        🚪 Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link
                to="/login"
                style={{
                  textDecoration: 'none', padding: '0.5rem 1.25rem', borderRadius: '8px',
                  fontSize: '0.875rem', fontWeight: 600,
                  border: '1.5px solid #3b82f6', color: '#3b82f6', background: 'transparent', transition: 'all 0.2s',
                }}
              >
                Login
              </Link>
              <Link
                to="/login?mode=register"
                style={{
                  textDecoration: 'none', padding: '0.5rem 1.25rem', borderRadius: '8px',
                  fontSize: '0.875rem', fontWeight: 600,
                  background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
                  boxShadow: '0 2px 8px rgba(59,130,246,0.3)', transition: 'all 0.2s',
                }}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
