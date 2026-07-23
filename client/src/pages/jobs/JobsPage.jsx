import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar.jsx';
import { bootstrapDashboardData } from '../../utils/freelancerDashboardStorage.js';

export default function JobsPage() {
  const { darkMode } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const bg = darkMode ? '#020617' : '#f8fafc';
  const card = darkMode ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const sub = darkMode ? '#94a3b8' : '#64748b';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)';
  const inputBg = darkMode ? 'rgba(255,255,255,0.06)' : '#fff';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [skills, setSkills] = useState(searchParams.get('skills') || '');
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get('experienceLevel') || '');
  const [budget, setBudget] = useState(searchParams.get('budget') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  useEffect(() => {
    const { jobs: localJobs } = bootstrapDashboardData(user);
    setJobs(localJobs || []);
    setLoading(false);
  }, [user]);

  const filteredJobs = useMemo(() => {
    const query = search.toLowerCase();
    const skillTerms = skills.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
    const next = jobs.filter((job) => {
      const matchesText = !query || `${job.title} ${job.description}`.toLowerCase().includes(query);
      const matchesSkills = skillTerms.length === 0 || skillTerms.every((term) => job.skills?.some((skill) => skill.toLowerCase().includes(term)));
      const matchesExperience = !experienceLevel || job.experienceLevel?.toLowerCase() === experienceLevel.toLowerCase();
      const matchesBudget = !budget || Number(job.budget) <= Number(budget);
      return matchesText && matchesSkills && matchesExperience && matchesBudget;
    });

    return next.sort((a, b) => {
      if (sort === 'highest') return (b.budget || 0) - (a.budget || 0);
      if (sort === 'oldest') return new Date(a.postedAt) - new Date(b.postedAt);
      return new Date(b.postedAt) - new Date(a.postedAt);
    });
  }, [jobs, search, skills, experienceLevel, budget, sort]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (search) params.search = search;
    if (skills) params.skills = skills;
    if (experienceLevel) params.experienceLevel = experienceLevel;
    if (budget) params.budget = budget;
    if (sort) params.sort = sort;
    setSearchParams(params);
  };

  const inputStyle = {
    padding: '0.72rem 0.95rem', borderRadius: '10px', border: `1px solid ${border}`, background: inputBg, color: text, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', width: '100%', fontFamily: 'inherit',
  };

  return (
    <div style={{ background: bg, minHeight: '100vh', color: text }}>
      <Navbar />
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ margin: 0, color: '#3b82f6', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.72rem' }}>Find jobs</p>
            <h1 style={{ margin: '0.4rem 0 0', fontSize: '1.8rem', fontWeight: 800 }}>Browse the latest opportunities</h1>
            <p style={{ margin: '0.35rem 0 0', color: sub }}>Search by keyword, skill, budget, and experience level.</p>
          </div>
          {user?.role === 'client' && <button onClick={() => navigate('/jobs/create')} style={{ padding: '0.75rem 1rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>+ Post job</button>}
        </div>

        <form onSubmit={handleSearch} style={{ background: card, border: `1px solid ${border}`, borderRadius: '18px', padding: '1.2rem', display: 'flex', flexWrap: 'wrap', gap: '0.9rem', alignItems: 'end', marginBottom: '1.4rem' }}>
          <div style={{ flex: '2 1 220px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: sub, marginBottom: '0.35rem' }}>Search</label>
            <input style={inputStyle} placeholder="React developer, UI design, analytics" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 170px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: sub, marginBottom: '0.35rem' }}>Skills</label>
            <input style={inputStyle} placeholder="React, Node.js" value={skills} onChange={(e) => setSkills(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: sub, marginBottom: '0.35rem' }}>Experience</label>
            <select style={inputStyle} value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
              <option value="">Any level</option>
              <option value="entry">Entry</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </div>
          <div style={{ flex: '1 1 130px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: sub, marginBottom: '0.35rem' }}>Budget</label>
            <input style={inputStyle} type="number" placeholder="Max" value={budget} onChange={(e) => setBudget(e.target.value)} />
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: sub, marginBottom: '0.35rem' }}>Sort</label>
            <select style={inputStyle} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="highest">Highest rate</option>
            </select>
          </div>
          <button type="submit" style={{ padding: '0.8rem 1.2rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Apply filters</button>
        </form>

        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: sub }}>Loading jobs…</div> : filteredJobs.length === 0 ? <div style={{ textAlign: 'center', padding: '3rem', color: sub }}>No jobs match your filters right now.</div> : <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>{filteredJobs.map((job) => (
          <div key={job.id} style={{ background: card, border: `1px solid ${border}`, borderRadius: '18px', padding: '1.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>{job.title}</h3>
                  <span style={{ padding: '0.28rem 0.7rem', borderRadius: '999px', background: 'rgba(16,185,129,0.12)', color: '#10b981', fontWeight: 700, fontSize: '0.75rem' }}>{job.experienceLevel}</span>
                </div>
                <p style={{ margin: '0.3rem 0 0.8rem', color: sub, lineHeight: 1.7 }}>{job.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>{(job.skills || []).map((skill) => <span key={skill} style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6', padding: '0.3rem 0.6rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700 }}>{skill}</span>)}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', color: sub, fontSize: '0.9rem' }}>
                  <span>💰 ${job.budget?.toLocaleString() || 0}</span>
                  <span>📍 {job.location || 'Remote'}</span>
                  <span>🗓️ {new Date(job.postedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <button style={{ alignSelf: 'flex-start', padding: '0.75rem 1rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Apply</button>
            </div>
          </div>
        ))}</div>}
      </div>
    </div>
  );
}
