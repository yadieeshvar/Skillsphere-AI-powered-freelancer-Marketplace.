import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const footerSections = [
  {
    title: 'Platform',
    items: [
      { label: 'Browse Jobs', to: '/jobs' },
      { label: 'Post a Job', to: '/post-job' },
      { label: 'Become a Freelancer', to: '/register/freelancer' },
      { label: 'AI Matching', authRedirect: '/ai-matching' },
    ],
  },
  {
    title: 'Company',
    items: [
      { label: 'About', to: '/about' },
      { label: 'Blog', to: '/blog' },
      { label: 'Careers', to: '/careers' },
      { label: 'Press', to: '/press' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Help Center', to: '/help' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Contact', to: '/contact' },
      { label: 'Feedback', to: '/feedback' },
    ],
  },
];

export default function Footer() {
  const { darkMode } = useSelector((state) => state.ui);
  const background = darkMode ? '#0b1220' : '#0f172a';
  const textColor = '#e2e8f0';
  const headingColor = '#f8fafc';
  const linkColor = '#cbd5e1';

  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const handleFooterClick = (item) => {
    if (item.authRedirect) {
      if (isAuthenticated) {
        navigate(item.authRedirect);
      } else {
        setLoginPromptOpen(true);
      }
      return;
    }
    navigate(item.to);
  };

  return (
    <>
      <footer style={{ background, color: textColor, padding: '3rem 1.5rem' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
            {footerSections.map((section) => (
              <div key={section.title}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: headingColor }}>{section.title}</h3>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {section.items.map((item, index) => (
                    <button
                      key={`${section.title}-${item.to || item.authRedirect}-${index}`}
                      type="button"
                      onClick={() => handleFooterClick(item)}
                      style={{
                        appearance: 'none',
                        border: 'none',
                        background: 'transparent',
                        color: linkColor,
                        textAlign: 'left',
                        padding: 0,
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1.5rem', textAlign: 'center', color: 'rgba(226,232,240,0.72)', fontSize: '0.95rem' }}>
            © 2026 SkillSphere. Built for professional hiring and collaboration.
          </div>
        </div>
      </footer>

      {loginPromptOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
          onClick={() => setLoginPromptOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '520px',
              background: darkMode ? '#0f172a' : '#ffffff',
              borderRadius: '24px',
              padding: '2rem',
              boxShadow: '0 24px 60px rgba(0,0,0,0.24)',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLoginPromptOpen(false)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                color: darkMode ? '#cbd5e1' : '#475569',
                cursor: 'pointer',
                fontSize: '1rem',
              }}
            >
              ✕
            </button>
            <h3 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, color: darkMode ? '#f8fafc' : '#0f172a' }}>Sign in to continue</h3>
            <p style={{ margin: '1rem 0 1.8rem', color: darkMode ? '#cbd5e1' : '#475569', lineHeight: 1.7 }}>
              AI Matching is available for signed in users. Please log in or register to access intelligent talent recommendations.
            </p>
            <div style={{ display: 'grid', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => {
                  navigate('/login?returnTo=/ai-matching');
                  setLoginPromptOpen(false);
                }}
                style={{
                  width: '100%',
                  padding: '1rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: '#2563eb',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('/register/freelancer');
                  setLoginPromptOpen(false);
                }}
                style={{
                  width: '100%',
                  padding: '1rem',
                  borderRadius: '14px',
                  border: `1px solid ${darkMode ? '#334155' : '#cbd5e1'}`,
                  background: darkMode ? '#020617' : '#f8fafc',
                  color: darkMode ? '#f8fafc' : '#0f172a',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Register
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
