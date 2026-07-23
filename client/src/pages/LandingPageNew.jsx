import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import analyticsService from '../services/analyticsService.js';
import TopFreelancersSection from '../components/TopFreelancersSection.jsx';
import StackedCardsSection from '../components/StackedCardsSection.jsx';



const benefits = [
  {
    title: 'Clear project matching',
    description: 'Find suitable talent quickly with detailed profiles, clear pricing, and trusted reviews.',
  },
  {
    title: 'Verified profiles',
    description: 'Review experience, portfolio highlights, and past work before you reach out.',
  },
  {
    title: 'Secure collaboration',
    description: 'Manage work with professional communication, milestone clarity, and dependable support.',
  },
  {
    title: 'Simple onboarding',
    description: 'Start with a straightforward account setup and move from discovery to hiring smoothly.',
  },
];

const faqs = [
  {
    q: 'How do I get started?',
    a: 'Register for an account, choose your role, and start exploring jobs or available professionals right away.',
  },
  {
    q: 'Can I hire remote talent?',
    a: 'Yes — browse remote-friendly professionals and connect with them directly from the platform.',
  },
  {
    q: 'How are payments handled?',
    a: 'Milestones and secure project workflows help keep work organized and payments predictable.',
  },
  {
    q: 'Is there support for different industries?',
    a: 'Yes — the platform is built for a wide range of freelance and client needs, from design to development.',
  },
];

const DEFAULT_HOMEPAGE_STATS = Object.freeze({
  professionals: 2400,
  countryFreelancers: 180,
  clientSatisfaction: 96,
});

const EXPERIENCE_TIERS = {
  entry: 1,
  mid: 2,
  expert: 3,
};

const haversineDistance = (coordA, coordB) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(coordB.lat - coordA.lat);
  const dLon = toRad(coordB.lng - coordA.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coordA.lat)) * Math.cos(toRad(coordB.lat)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

const calculateAIMatch = (job, freelancer) => {
  const jobSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  const freelancerSkills = Array.isArray(freelancer.skills) ? freelancer.skills : [];
  const skillSet = new Set(
    [...jobSkills, ...freelancerSkills].map((skill) => skill.toLowerCase().trim())
  );
  const matches = jobSkills.filter((skill) =>
    freelancerSkills.map((s) => s.toLowerCase().trim()).includes(skill.toLowerCase().trim())
  );
  const jaccard = skillSet.size === 0 ? 0 : matches.length / skillSet.size;
  const skillsScore = Math.round(jaccard * 40);

  const requiredTier = EXPERIENCE_TIERS[job.experienceLevel] || 1;
  const freelancerTier = freelancer.yearsExperience >= 8 ? 3 : freelancer.yearsExperience >= 4 ? 2 : 1;
  let experienceScore = 0;
  if (freelancerTier >= requiredTier) experienceScore = 20;
  else if (requiredTier - freelancerTier === 1) experienceScore = 10;

  const distanceKm = haversineDistance(job.location, freelancer.location);
  let distanceScore = 5;
  if (distanceKm <= 50) distanceScore = 15;
  else if (distanceKm <= 100) distanceScore = 10;

  let budgetScore = 0;
  if (freelancer.rate <= job.maxBudget) budgetScore = 10;
  else if (freelancer.rate <= job.maxBudget * 1.2) budgetScore = 5;

  const reputationScore = Math.round(((freelancer.rating || 0) / 5) * 15);
  const score = Math.min(100, skillsScore + experienceScore + distanceScore + budgetScore + reputationScore);

  return {
    score,
    components: {
      skills: skillsScore,
      experience: experienceScore,
      distance: distanceScore,
      budget: budgetScore,
      reputation: reputationScore,
    },
    job,
    freelancer,
    distanceKm: Math.round(distanceKm),
  };
};

const JOBS = [
  {
    id: 'job-1',
    title: 'Senior React Developer',
    company: 'LaunchPad Labs',
    experienceLevel: 'mid',
    maxBudget: 85,
    requiredSkills: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'REST APIs'],
    location: { lat: 28.6139, lng: 77.209 },
  },
  {
    id: 'job-2',
    title: 'UI/UX Designer',
    company: 'BrightStudio',
    experienceLevel: 'entry',
    maxBudget: 60,
    requiredSkills: ['Figma', 'Sketch', 'User Research', 'Prototyping'],
    location: { lat: 28.7041, lng: 77.1025 },
  },
];

const FREELANCERS = [
  {
    id: 'fl-1',
    name: 'Ayesha Khan',
    title: 'Full Stack Developer',
    skills: ['React', 'JavaScript', 'Node.js', 'TypeScript', 'GraphQL'],
    yearsExperience: 5,
    rate: 80,
    rating: 4.8,
    location: { lat: 28.7041, lng: 77.1025 },
  },
  {
    id: 'fl-2',
    name: 'Rahul Patel',
    title: 'Frontend Engineer',
    skills: ['React', 'Vue', 'CSS', 'HTML', 'JavaScript'],
    yearsExperience: 3,
    rate: 65,
    rating: 4.4,
    location: { lat: 28.5355, lng: 77.391 },
  },
  {
    id: 'fl-3',
    name: 'Neha Singh',
    title: 'Product Designer',
    skills: ['Figma', 'User Research', 'Prototyping', 'Accessibility'],
    yearsExperience: 4,
    rate: 55,
    rating: 4.9,
    location: { lat: 28.4595, lng: 77.0266 },
  },
  {
    id: 'fl-4',
    name: 'Arjun Sharma',
    title: 'Software Engineer',
    skills: ['JavaScript', 'Node.js', 'React', 'AWS', 'Docker'],
    yearsExperience: 7,
    rate: 95,
    rating: 4.6,
    location: { lat: 28.6692, lng: 77.4538 },
  },
];

export default function LandingPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [openFaq, setOpenFaq] = React.useState(null);
  const [homepageStats, setHomepageStats] = React.useState({
    ...DEFAULT_HOMEPAGE_STATS,
  });
  const navigate = useNavigate();
  const [statsLoading, setStatsLoading] = React.useState(false);
  const [userCity, setUserCity] = React.useState('Global');
  const [matchingActive, setMatchingActive] = React.useState(false);
  const [topMatch, setTopMatch] = React.useState(null);
  const [matches, setMatches] = React.useState([]);

  const background = '#e2e8f0';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const subText = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15, 23, 42, 0.08)';
  const heroImageUrl = 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1500&q=80';

  const formatStat = (value, suffix = '') => {
    if (value === 0) return `0${suffix}`;
    if (value === null || value === undefined || value === '') return '0';
    return `${value}${suffix}`;
  };

  const runMatching = () => {
    const candidateMatches = JOBS.flatMap((job) =>
      FREELANCERS.map((freelancer) => ({
        job,
        freelancer,
        score: calculateAIMatch(job, freelancer).score,
        components: calculateAIMatch(job, freelancer).components,
      }))
    );

    const bestMatch = candidateMatches.sort((a, b) => b.score - a.score)[0] || null;
    setTopMatch(bestMatch);
    setMatches(candidateMatches);
    setMatchingActive(true);
  };

  const fetchHomepageStats = React.useCallback(async () => {
    try {
      setStatsLoading(true);
      let detectedCountry = 'Global';

      const normalizeCountryName = (value) => {
        if (!value || typeof value !== 'string') return '';
        return value.trim().replace(/\s+/g, ' ');
      };

      const getMostFrequentCountry = (countries) => {
        const counts = countries.reduce((acc, country) => {
          const normalized = normalizeCountryName(country);
          if (!normalized) return acc;
          acc[normalized] = (acc[normalized] || 0) + 1;
          return acc;
        }, {});

        const entries = Object.entries(counts);
        if (!entries.length) return null;
        entries.sort((a, b) => b[1] - a[1]);
        return entries[0][0];
      };

      const resolveCountryFromGeolocation = async () => {
        if (!navigator?.geolocation) return null;

        return new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              try {
                const { latitude, longitude } = position.coords;
                const geoResponse = await fetch(
                  `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
                  { cache: 'no-store' }
                );
                const geoData = await geoResponse.json();
                resolve(normalizeCountryName(geoData?.address?.country) || null);
              } catch (err) {
                resolve(null);
              }
            },
            () => resolve(null),
            { timeout: 10000, maximumAge: 300000, enableHighAccuracy: false }
          );
        });
      };

      const resolveCountryFromIpServices = async () => {
        const sources = [
          {
            url: 'https://ipapi.co/json/',
            parser: (data) => data?.country_name,
          },
          {
            url: 'https://ipwhois.app/json/',
            parser: (data) => data?.country,
          },
          {
            url: 'https://ip-api.com/json/?fields=status,country',
            parser: (data) => (data?.status === 'success' ? data.country : null),
          },
          {
            url: 'https://extreme-ip-lookup.com/json/',
            parser: (data) => data?.country,
          },
          {
            url: 'https://get.geojs.io/v1/ip/geo.json',
            parser: (data) => data?.country,
          },
        ];

        const results = await Promise.allSettled(
          sources.map(async (source) => {
            const response = await fetch(source.url, { cache: 'no-store' });
            const data = await response.json();
            return normalizeCountryName(source.parser(data));
          })
        );

        return results
          .filter((result) => result.status === 'fulfilled' && result.value)
          .map((result) => result.value);
      };

      const detectCountryFallback = () => {
        try {
          const lang = navigator.language || (navigator.languages && navigator.languages[0]);
          if (lang && lang.includes('-')) {
            const region = lang.split('-')[1];
            if (region && Intl && Intl.DisplayNames) {
              return normalizeCountryName(new Intl.DisplayNames(['en'], { type: 'region' }).of(region));
            }
          }
        } catch (localeError) {
          return null;
        }
        return null;
      };

      try {
        const geoCountry = await resolveCountryFromGeolocation();
        if (geoCountry) {
          detectedCountry = geoCountry;
        } else {
          const ipCountries = await resolveCountryFromIpServices();
          const mostFrequent = getMostFrequentCountry(ipCountries);
          if (mostFrequent) {
            detectedCountry = mostFrequent;
          } else {
            const localeCountry = detectCountryFallback();
            detectedCountry = localeCountry || 'Global';
          }
        }
      } catch (geoError) {
        const localeCountry = detectCountryFallback();
        detectedCountry = localeCountry || 'Global';
      }

      setUserCity(detectedCountry);

      const data = await analyticsService.getHomepageStats(detectedCountry);
      const nextStats = {
        professionals: Number(data?.stats?.professionals ?? DEFAULT_HOMEPAGE_STATS.professionals),
        countryFreelancers: Number(data?.stats?.countryFreelancers ?? DEFAULT_HOMEPAGE_STATS.countryFreelancers),
        clientSatisfaction: Number(data?.stats?.clientSatisfaction ?? DEFAULT_HOMEPAGE_STATS.clientSatisfaction),
      };

      setHomepageStats(nextStats);
    } catch (err) {
      setHomepageStats({
        professionals: DEFAULT_HOMEPAGE_STATS.professionals,
        countryFreelancers: DEFAULT_HOMEPAGE_STATS.countryFreelancers,
        clientSatisfaction: DEFAULT_HOMEPAGE_STATS.clientSatisfaction,
      });
    } finally {
      setStatsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchHomepageStats();
    const interval = setInterval(fetchHomepageStats, 30000);
    return () => clearInterval(interval);
  }, [fetchHomepageStats]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-active');
          } else {
            entry.target.classList.remove('reveal-active');
          }
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll('.scroll-reveal, .scroll-zoom').forEach((section) => {
      section.classList.remove('reveal-active');
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ background, minHeight: '100vh', color: text, fontFamily: "'Inter', sans-serif", overflowX: 'hidden', transition: 'transform 0.18s ease, opacity 0.18s ease', scrollBehavior: 'smooth' }} className={darkMode ? 'dark' : ''}>
      <Navbar />
      <main style={{ width: '100vw', marginLeft: 'calc(50% - 50vw)', padding: '0', overflowX: 'hidden' }}>
        <section className="scroll-reveal" style={{ padding: '0 0 2rem', width: '100vw', margin: '0', marginLeft: '0' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '100%', margin: '0 auto', minHeight: '680px' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(180deg, rgba(15,23,42,0.5) 0%, rgba(15,23,42,0.75) 35%, rgba(15,23,42,0.9) 100%), url(${heroImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', boxShadow: '0 40px 120px rgba(0,0,0,0.35)' }} />
            <div style={{ position: 'relative', zIndex: 2, padding: '5rem 2rem 2rem', display: 'grid', gridTemplateColumns: '1.2fr minmax(320px, 520px)', gap: '2rem', alignItems: 'end' }}>
              <div style={{ maxWidth: '620px', color: '#ffffff' }}>
                <p style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.12)', padding: '0.75rem 1.1rem', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.18)', color: '#dbeafe', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1.5rem', backdropFilter: 'blur(12px)' }}>
                  Trusted freelance and client platform
                </p>
                <h1 style={{ fontSize: 'clamp(2.8rem, 5vw, 4.4rem)', lineHeight: 1.02, fontWeight: 800, marginBottom: '1rem', letterSpacing: '-0.05em', textShadow: '0 18px 55px rgba(0,0,0,0.28)' }}>
                  Find the right people for your next project.
                </h1>
                <p style={{ fontSize: '1.05rem', color: 'rgba(241, 245, 249, 0.88)', maxWidth: '690px', margin: '0 auto 2.2rem', lineHeight: 1.8 }}>
                  Discover reliable professionals, review clear profiles, and begin working with confidence. Whether you need help growing a product or finding your next opportunity, everything is built to feel simple and professional.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'flex-start', marginBottom: '0' }}>
                  {isAuthenticated ? (
                    <>
                      <Link to={user?.role === 'client' ? '/dashboard/client' : '/dashboard/freelancer'} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 1.8rem', borderRadius: '14px', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#ffffff', fontWeight: 700, textDecoration: 'none', minWidth: '190px', boxShadow: '0 18px 40px rgba(37,99,235,0.28)' }}>
                        Go to dashboard
                      </Link>
                      <Link to={user?.role === 'client' ? '/jobs/create' : '/jobs'} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 1.8rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.22)', color: '#ffffff', background: 'rgba(255,255,255,0.08)', fontWeight: 700, textDecoration: 'none', minWidth: '190px', backdropFilter: 'blur(14px)' }}>
                        Quick access
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link to="/login?mode=register" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 1.8rem', borderRadius: '14px', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#ffffff', fontWeight: 700, textDecoration: 'none', minWidth: '170px', boxShadow: '0 18px 40px rgba(37,99,235,0.28)' }}>
                        Register now
                      </Link>
                      <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 1.8rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.22)', color: '#ffffff', background: 'rgba(255,255,255,0.08)', fontWeight: 700, textDecoration: 'none', minWidth: '170px', backdropFilter: 'blur(14px)' }}>
                        Explore jobs
                      </Link>
                    </>
                  )}
                </div>
              </div>
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}>
                <div style={{ width: '100%', maxWidth: '520px', borderRadius: '36px', padding: '1.8rem', background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.24)', boxShadow: '0 30px 80px rgba(0,0,0,0.28)', backdropFilter: 'blur(20px)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(150px, 1fr))', gap: '0.95rem' }}>
                    {[
                      { label: 'Professionals', value: homepageStats.professionals ?? 0 },
                      { label: `Freelancers in ${userCity}`, value: homepageStats.countryFreelancers ?? 0 },
                      { label: 'Client Satisfaction', value: homepageStats.clientSatisfaction ?? 0 },
                    ].map((item) => (
                      <div key={item.label} style={{ padding: '1.2rem 1.2rem', borderRadius: '24px', background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.18)', minHeight: '150px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '0.7rem', backdropFilter: 'blur(16px)' }}>
                        <div style={{ color: 'rgba(226,232,240,0.95)', fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.05em', whiteSpace: 'normal', overflowWrap: 'break-word' }}>{item.label}</div>
                        <div style={{ fontSize: '2rem', fontWeight: 900, color: '#ffffff' }}>{formatStat(item.value)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <TopFreelancersSection darkMode={darkMode} />

        <section style={{ marginTop: '1.25rem' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderRadius: '20px', background: darkMode ? 'rgba(15,23,42,0.9)' : '#ffffff', border: `1px solid ${border}`, boxShadow: '0 12px 40px rgba(15,23,42,0.10)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxWidth: '600px' }}>
                <p style={{ margin: 0, color: '#60a5fa', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', fontSize: '0.7rem' }}>AI ENGINE</p>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 2vw, 1.65rem)', fontWeight: 800, color: darkMode ? '#f8fafc' : '#0f172a' }}>Intelligent Talent Matching</h2>
                <p style={{ margin: 0, color: darkMode ? '#94a3b8' : '#64748b', fontSize: '0.82rem', lineHeight: 1.6, maxWidth: '540px' }}>
                  Our scoring algorithm evaluates freelancers across 5 dimensions to surface the best match.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.55fr) minmax(320px, 0.45fr)', gap: '1rem', alignItems: 'stretch' }}>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {[
                    {
                      title: 'Skills Match',
                      weight: '40%',
                      description: 'Jaccard similarity between required and possessed skills',
                      value: 40,
                    },
                    {
                      title: 'Experience',
                      weight: '20%',
                      description: 'Years mapped to job level (entry/mid/expert)',
                      value: 20,
                    },
                    {
                      title: 'Distance',
                      weight: '15%',
                      description: 'Haversine geo-proximity within 50km radius',
                      value: 15,
                    },
                    {
                      title: 'Budget Fit',
                      weight: '10%',
                      description: 'Closeness of hourly rate to project budget',
                      value: 10,
                    },
                    {
                      title: 'Reputation',
                      weight: '15%',
                      description: 'Rating, badge, on-time delivery score',
                      value: 15,
                    },
                  ].map((metric) => (
                    <div key={metric.title} style={{ padding: '0.65rem 0.85rem', borderRadius: '12px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#f8fafd', border: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                        <h3 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 700, color: darkMode ? '#f8fafc' : '#0f172a' }}>{metric.title}</h3>
                        <span style={{ color: '#60a5fa', fontWeight: 700, fontSize: '0.75rem' }}>{metric.weight}</span>
                      </div>
                      <p style={{ margin: 0, color: darkMode ? '#94a3b8' : '#64748b', fontSize: '0.72rem', lineHeight: 1.4 }}>{metric.description}</p>
                      <div style={{ marginTop: '0.45rem', width: '100%', height: '5px', borderRadius: '999px', background: darkMode ? 'rgba(255,255,255,0.08)' : '#e2e8f0' }}>
                        <div style={{ width: metric.value + '%', height: '100%', borderRadius: '999px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ padding: '1.8rem 1.6rem', borderRadius: '20px', background: '#ffffff', border: `1px solid ${darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(148,163,184,0.22)'}`, boxShadow: '0 16px 40px rgba(15,23,42,0.12)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.8rem' }}>
                    <div>
                      <p style={{ margin: 0, textTransform: 'uppercase', color: '#0f172a', fontWeight: 700, fontSize: '0.68rem', letterSpacing: '0.18em' }}>Live Compatibility Engine</p>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.3rem 0.65rem', borderRadius: '999px', background: isAuthenticated ? 'rgba(34,197,94,0.16)' : 'rgba(234,88,12,0.14)', color: isAuthenticated ? '#22c55e' : '#b45309', fontWeight: 700, fontSize: '0.72rem' }}>
                      {isAuthenticated ? 'Engine Ready' : 'Awaiting Data'}
                    </span>
                  </div>

                  <div style={{ textAlign: 'center', color: '#111827' }}>
                    <div style={{ width: '48px', height: '48px', margin: '0 auto 0.6rem', borderRadius: '16px', background: 'rgba(31,41,55,0.08)', display: 'grid', placeItems: 'center' }}>
                      <img src="/logo.svg" alt="SkillSphere logo" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                    </div>
                    <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', fontWeight: 800, lineHeight: 1.2, color: '#111827' }}>{isAuthenticated ? `Welcome back, ${user?.name || 'there'}` : 'Engine Ready — Auth Required'}</h3>
                    <p style={{ margin: 0, color: '#1f2937', fontSize: '0.82rem', lineHeight: 1.5, maxWidth: '250px', marginLeft: 'auto', marginRight: 'auto' }}>
                      {isAuthenticated ? 'Your workspace is ready with dashboard access and intelligent hiring tools.' : 'Log in or register to run the real-time AI matching engine across active jobs.'}
                    </p>
                  </div>

                  <div style={{ display: 'grid', gap: '0.5rem', marginTop: '1rem' }}>
                    {!isAuthenticated ? (
                      <>
                        <button type="button" onClick={() => navigate('/login')} style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '10px', border: 'none', background: '#f3f4f6', color: '#111827', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>
                          Login to Continue
                        </button>
                        <button type="button" onClick={() => navigate('/login?mode=register')} style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#f9fafb', color: '#111827', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>
                          Register
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" onClick={runMatching} style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #34d399, #10b981)', color: '#ffffff', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>
                          Start AI Matching
                        </button>
                        <button type="button" onClick={() => navigate('/jobs')} style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '10px', border: `1px solid ${darkMode ? '#4f46e5' : '#2563eb'}`, background: darkMode ? 'rgba(59,130,246,0.1)' : '#ffffff', color: darkMode ? '#ffffff' : '#2563eb', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>
                          Browse Matches
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section style={{ width: '100vw', marginTop: '3rem', marginLeft: '0', padding: '2.2rem', borderRadius: '24px', border: `1px solid ${border}`, background: darkMode ? 'rgba(15,23,42,0.04)' : '#f8fafc' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ maxWidth: '620px' }}>
              <h2 style={{ fontSize: 'clamp(1.4rem, 2.2vw, 1.9rem)', marginBottom: '0.6rem', fontWeight: 800, color: '#000000' }}>Looking for something specific?</h2>
              <p style={{ color: '#000000', lineHeight: 1.7, margin: 0, fontWeight: 700 }}>Register to browse projects, discover talent, and start a professional conversation with the right people.</p>
            </div>
            <Link to="/login?mode=register" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.95rem 1.4rem', borderRadius: '14px', background: '#2563eb', color: '#ffffff', fontWeight: 700, textDecoration: 'none', transition: 'all 0.3s ease', cursor: 'pointer' }} onMouseEnter={(e) => { e.currentTarget.style.background = '#1d4ed8'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(37,99,235,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              Register to continue
            </Link>
          </div>
        </section>

        <StackedCardsSection darkMode={darkMode} />
      </main>
    </div>
  );
}
