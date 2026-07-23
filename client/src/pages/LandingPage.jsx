import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';

const stats = [
  { value: '50K+', label: 'Freelancers' },
  { value: '12K+', label: 'Projects Done' },
  { value: '98%', label: 'Satisfaction' },
  { value: '140+', label: 'Countries' },
];

const features = [
  { icon: '🤖', title: 'AI-Powered Matching', desc: 'Our algorithm scores freelancers on skills, experience, budget, location and ratings — giving you instant best-fit candidates.' },
  { icon: '🛡️', title: 'Secure Milestones', desc: 'Break projects into milestones. Funds are held safely and released only after you approve each deliverable.' },
  { icon: '💬', title: 'Real-Time Chat', desc: 'Built-in messaging with typing indicators, read receipts, file sharing, and emoji reactions.' },
  { icon: '🏅', title: 'Reputation System', desc: 'Freelancers earn Bronze → Diamond badges based on completed projects, ratings, and on-time delivery.' },
  { icon: '📊', title: 'Rich Analytics', desc: 'Interactive charts for earnings, hiring trends, skill demand, and platform growth.' },
  { icon: '🔒', title: 'Enterprise Security', desc: 'JWT auth, refresh tokens, 2FA, rate-limiting, and input sanitization — production-grade from day one.' },
];

const categories = [
  { icon: '💻', label: 'Software Development', count: 1240 },
  { icon: '🎨', label: 'Design & Creative', count: 864 },
  { icon: '✍️', label: 'Writing & Translation', count: 623 },
  { icon: '📣', label: 'Marketing & Sales', count: 512 },
  { icon: '📋', label: 'Admin Support', count: 391 },
  { icon: '💰', label: 'Finance & Accounting', count: 274 },
];

const steps = [
  { num: 1, title: 'Post Your Job', desc: 'Describe your project, set a budget, and list required skills in minutes.' },
  { num: 2, title: 'Get AI Matches', desc: 'Our engine instantly ranks the best freelancers with match scores.' },
  { num: 3, title: 'Review & Hire', desc: 'Browse profiles, portfolios, and reviews — then send a hire offer.' },
  { num: 4, title: 'Pay Securely', desc: 'Use milestone payments so you only pay for approved work.' },
];

const testimonials = [
  { name: 'Priya Sharma', role: 'Product Manager', avatar: 'P', text: 'Found the perfect React developer in under 2 hours. The AI match score was spot on — 94% and he delivered flawlessly.', rating: 5 },
  { name: 'Marcus Johnson', role: 'Startup Founder', avatar: 'M', text: 'SkillSphere revolutionized how I hire. The milestone system keeps everything accountable and transparent.', rating: 5 },
  { name: 'Elena Rodriguez', role: 'UX Designer', avatar: 'E', text: 'As a freelancer, the AI recommendations helped me find jobs perfectly aligned with my skills. My earnings doubled!', rating: 5 },
];

const faqs = [
  { q: 'How does the AI matching work?', a: 'Our algorithm computes a match score using skill overlap (Jaccard similarity), client ratings, experience level, hourly rate fit, location proximity, and on-time delivery rate.' },
  { q: 'When do I get paid?', a: 'Payments are released when you submit milestone work and your client approves it. Funds are secured upfront in the milestone escrow.' },
  { q: 'Is there a fee?', a: 'SkillSphere charges a small platform fee on completed projects. Browsing jobs, applying, and messaging are all free.' },
  { q: 'Can I work remotely?', a: 'Absolutely! All jobs can be marked as remote-friendly, and the platform is designed for distributed teams.' },
];

export default function LandingPage() {
  const { darkMode } = useSelector(state => state.ui);
  const [openFaq, setOpenFaq] = React.useState(null);

  const bg = darkMode ? '#0f172a' : '#f8fafc';
  const card = darkMode ? 'rgba(30,41,59,0.7)' : 'rgba(255,255,255,0.85)';
  const text = darkMode ? '#f1f5f9' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />

      {/* ─── HERO ─── */}
      <section style={{
        background: darkMode
          ? 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)'
          : 'linear-gradient(135deg, #dbeafe 0%, #ede9fe 50%, #fce7f3 100%)',
        padding: '7rem 1.5rem 5rem', textAlign: 'center', position: 'relative', overflow: 'hidden'
      }}>
        {/* Animated orbs */}
        <div style={{ position: 'absolute', top: '10%', left: '15%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(59,130,246,0.15)', filter: 'blur(60px)', animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '15%', width: 250, height: 250, borderRadius: '50%', background: 'rgba(139,92,246,0.15)', filter: 'blur(60px)', animation: 'float 8s ease-in-out infinite reverse' }} />

        <div style={{ position: 'relative', maxWidth: '820px', margin: '0 auto' }}>
          <div style={{
            display: 'inline-block', padding: '0.4rem 1.2rem', borderRadius: '999px',
            background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)',
            color: '#3b82f6', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1.5rem'
          }}>✨ AI-POWERED HYPERLOCAL FREELANCE ECOSYSTEM</div>

          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem' }}>
            Find the Perfect{' '}
            <span style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6,#ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Freelancer
            </span>{' '}
            in Minutes
          </h1>
          <p style={{ fontSize: '1.15rem', color: sub, maxWidth: '580px', margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
            SkillSphere uses AI to match you with top freelancers based on skills, ratings, location, and budget — with milestone-secured payments and real-time collaboration.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" style={{
              textDecoration: 'none', padding: '0.9rem 2.5rem', borderRadius: '12px',
              background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
              fontWeight: 700, fontSize: '1rem', boxShadow: '0 8px 32px rgba(59,130,246,0.4)',
              transition: 'all 0.2s'
            }}>🚀 Get Started Free</Link>
            <Link to="/jobs" style={{
              textDecoration: 'none', padding: '0.9rem 2.5rem', borderRadius: '12px',
              border: '2px solid #3b82f6', color: '#3b82f6', background: 'transparent',
              fontWeight: 700, fontSize: '1rem', transition: 'all 0.2s'
            }}>Browse Jobs →</Link>
          </div>
        </div>

        {/* Stats row */}
        <div style={{
          display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap',
          marginTop: '4rem', paddingTop: '3rem',
          borderTop: darkMode ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.06)'
        }}>
          {stats.map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 900, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
              <div style={{ color: sub, fontSize: '0.85rem', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, marginBottom: '1rem' }}>Why SkillSphere?</h2>
          <p style={{ color: sub, fontSize: '1.05rem', maxWidth: '500px', margin: '0 auto' }}>Everything you need to hire, collaborate, and pay freelancers — all in one place.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {features.map(f => (
            <div key={f.title} style={{
              background: card, backdropFilter: 'blur(20px)', border: `1px solid ${border}`,
              borderRadius: '16px', padding: '1.75rem', transition: 'all 0.3s',
              boxShadow: darkMode ? '0 4px 24px rgba(0,0,0,0.3)' : '0 4px 24px rgba(0,0,0,0.06)'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 48px rgba(59,130,246,0.15)'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = darkMode ? '0 4px 24px rgba(0,0,0,0.3)' : '0 4px 24px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor = border; }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{f.icon}</div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: text }}>{f.title}</h3>
              <p style={{ color: sub, lineHeight: 1.6, fontSize: '0.9rem' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CATEGORIES ─── */}
      <section style={{ padding: '4rem 1.5rem', background: darkMode ? 'rgba(30,41,59,0.5)' : 'rgba(241,245,249,0.8)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, marginBottom: '0.75rem' }}>Popular Categories</h2>
          <p style={{ color: sub, marginBottom: '3rem' }}>Explore thousands of jobs across top categories</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem' }}>
            {categories.map(c => (
              <Link key={c.label} to={`/jobs?category=${encodeURIComponent(c.label)}`} style={{
                textDecoration: 'none',
                background: card, border: `1px solid ${border}`, borderRadius: '14px',
                padding: '1.5rem 1rem', textAlign: 'center', transition: 'all 0.3s',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = '#3b82f6'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = border; }}>
                <div style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>{c.icon}</div>
                <div style={{ fontWeight: 700, color: text, fontSize: '0.85rem', marginBottom: '0.25rem' }}>{c.label}</div>
                <div style={{ color: '#3b82f6', fontSize: '0.75rem', fontWeight: 600 }}>{c.count.toLocaleString()} jobs</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, marginBottom: '0.75rem' }}>How It Works</h2>
        <p style={{ color: sub, marginBottom: '3.5rem' }}>Get started in four simple steps</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', position: 'relative' }}>
          {steps.map((step, i) => (
            <div key={step.num} style={{ position: 'relative' }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', margin: '0 auto 1.25rem',
                background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 800, fontSize: '1.2rem',
                boxShadow: '0 8px 24px rgba(59,130,246,0.35)'
              }}>{step.num}</div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: text }}>{step.title}</h3>
              <p style={{ color: sub, fontSize: '0.875rem', lineHeight: 1.6 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section style={{ padding: '4rem 1.5rem', background: darkMode ? 'rgba(30,41,59,0.5)' : 'rgba(241,245,249,0.8)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, marginBottom: '0.75rem' }}>Loved by Thousands</h2>
          <p style={{ color: sub, marginBottom: '3rem' }}>Join a community of happy clients and freelancers</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {testimonials.map(t => (
              <div key={t.name} style={{
                background: card, border: `1px solid ${border}`, borderRadius: '16px',
                padding: '1.75rem', textAlign: 'left', transition: 'all 0.3s'
              }}>
                <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                  {[...Array(t.rating)].map((_, i) => <span key={i} style={{ color: '#f59e0b', fontSize: '1rem' }}>★</span>)}
                </div>
                <p style={{ color: sub, lineHeight: 1.7, marginBottom: '1.25rem', fontStyle: 'italic', fontSize: '0.9rem' }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: 700
                  }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700, color: text, fontSize: '0.875rem' }}>{t.name}</div>
                    <div style={{ color: sub, fontSize: '0.75rem' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '700px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, marginBottom: '3rem' }}>Frequently Asked Questions</h2>
        {faqs.map((faq, i) => (
          <div key={i} style={{
            background: card, border: `1px solid ${border}`, borderRadius: '12px',
            marginBottom: '0.75rem', overflow: 'hidden', transition: 'all 0.3s'
          }}>
            <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{
              width: '100%', textAlign: 'left', padding: '1.2rem 1.5rem', background: 'transparent',
              border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              color: text, fontWeight: 600, fontSize: '0.95rem'
            }}>
              {faq.q}
              <span style={{ fontSize: '1.2rem', transition: 'transform 0.3s', transform: openFaq === i ? 'rotate(45deg)' : 'rotate(0)' }}>+</span>
            </button>
            {openFaq === i && (
              <div style={{ padding: '0 1.5rem 1.2rem', color: sub, fontSize: '0.9rem', lineHeight: 1.7 }}>{faq.a}</div>
            )}
          </div>
        ))}
      </section>

      {/* ─── CTA ─── */}
      <section style={{
        background: 'linear-gradient(135deg,#1e1b4b,#312e81)',
        padding: '5rem 1.5rem', textAlign: 'center', color: '#fff'
      }}>
        <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, marginBottom: '1rem' }}>Ready to Get Started?</h2>
        <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '2rem', fontSize: '1.1rem' }}>Join 50,000+ freelancers and clients already on SkillSphere.</p>
        <Link to="/signup" style={{
          textDecoration: 'none', padding: '1rem 3rem', borderRadius: '12px',
          background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff',
          fontWeight: 700, fontSize: '1.1rem', boxShadow: '0 8px 32px rgba(59,130,246,0.5)'
        }}>Create Free Account 🚀</Link>
      </section>

    </div>
  );
}
