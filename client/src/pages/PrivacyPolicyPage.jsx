import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

export default function PrivacyPolicyPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const background = darkMode ? '#030615' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const cardBg = darkMode ? '#0f172a' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const subText = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div style={{ minHeight: '100vh', background, color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <main style={{ maxWidth: '1140px', margin: '0 auto', padding: '3.5rem 1.5rem' }}>
        <section style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '0.85rem' }}>Legal</p>
          <h1 style={{ margin: '1rem auto 1rem', fontSize: 'clamp(2.4rem, 3.5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.05 }}>Privacy Policy</h1>
          <p style={{ maxWidth: '720px', margin: '0 auto', color: subText, lineHeight: 1.8 }}>Understand how SkillSphere collects, uses, and protects your information while using the platform.</p>
        </section>

        <article style={{ borderRadius: '24px', background: cardBg, border: `1px solid ${border}`, padding: '2rem', boxShadow: '0 20px 45px rgba(15,23,42,0.05)' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.7rem', fontWeight: 800 }}>Data Collection</h2>
          <p style={{ color: subText, lineHeight: 1.8 }}>We collect information you provide during signup, profile creation, and platform interactions. This includes your name, email, role, skills, and any profile or application data you submit.</p>

          <h2 style={{ fontSize: '1.7rem', fontWeight: 800 }}>How We Use Data</h2>
          <p style={{ color: subText, lineHeight: 1.8 }}>Data is used to personalize your experience, match freelancers and clients, support authentication, and provide relevant platform functionality.</p>

          <h2 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Security</h2>
          <p style={{ color: subText, lineHeight: 1.8 }}>We protect your information using standard web security practices, including encryption for passwords and secure transport via HTTPS where available.</p>

          <h2 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Sharing</h2>
          <p style={{ color: subText, lineHeight: 1.8 }}>We do not sell your personal data. Information may be shared with service providers only when necessary to support the platform.</p>

          <h2 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Contact</h2>
          <p style={{ color: subText, lineHeight: 1.8 }}>If you have privacy concerns, please contact the SkillSphere team via the Contact page.</p>
        </article>

        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.95rem 1.4rem', borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>Back to homepage</Link>
        </div>
      </main>
    </div>
  );
}
