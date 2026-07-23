import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar.jsx';
import jobService from '../services/jobService.js';
import freelancerService from '../services/freelancerService.js';

const EXPERIENCE_TIERS = {
  entry: 1,
  mid: 2,
  intermediate: 2,
  expert: 3,
};

function haversineDistance(coordA = {}, coordB = {}) {
  if (!coordA?.lat || !coordA?.lng || !coordB?.lat || !coordB?.lng) return Number.POSITIVE_INFINITY;
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(coordB.lat - coordA.lat);
  const dLon = toRad(coordB.lng - coordA.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coordA.lat)) * Math.cos(toRad(coordB.lat)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

const getFreelancerName = (freelancer) => freelancer?.user?.name || freelancer?.name || 'Freelancer';
const getFreelancerRate = (freelancer) => freelancer.hourlyRate || freelancer.rate || 0;
const getFreelancerRating = (freelancer) => freelancer.averageRatingValue || freelancer.averageRating || freelancer.rating || 0;
const getJobCompany = (job) => job?.clientId?.name || job?.company || 'Client';
const getJobSkills = (job) => {
  if (Array.isArray(job.skills) && job.skills.length > 0) return job.skills;
  if (Array.isArray(job.requiredSkills)) return job.requiredSkills;
  return [];
};

export function calculateAIMatch(job, freelancer) {
  const jobSkills = getJobSkills(job);
  const freelancerSkills = Array.isArray(freelancer.skills) ? freelancer.skills : [];
  const freelancerSkillStrings = freelancerSkills.map((skill) => (typeof skill === 'string' ? skill : skill?.name || '')).filter(Boolean);
  const jobSkillStrings = jobSkills.map((skill) => (typeof skill === 'string' ? skill : skill?.name || '')).filter(Boolean);
  const uniqueSkills = new Set([...jobSkillStrings, ...freelancerSkillStrings].map((skill) => skill.toLowerCase().trim()));
  const intersection = jobSkillStrings.filter((skill) => freelancerSkillStrings.map((s) => s.toLowerCase().trim()).includes(skill.toLowerCase().trim()));
  const jaccard = uniqueSkills.size === 0 ? 0 : intersection.length / uniqueSkills.size;
  const skillsScore = Math.round(jaccard * 40);

  const requiredTier = EXPERIENCE_TIERS[job.experienceLevel] || 1;
  const yearsExperience = typeof freelancer.yearsExperience === 'number'
    ? freelancer.yearsExperience
    : Array.isArray(freelancer.experience)
      ? freelancer.experience.reduce((total, item) => {
          const from = item?.from ? new Date(item.from) : null;
          const to = item?.to ? new Date(item.to) : new Date();
          if (!from || Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return total;
          return total + Math.max(0, (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24 * 365));
        }, 0)
      : 0;
  const freelancerTier = yearsExperience >= 8 ? 3 : yearsExperience >= 4 ? 2 : 1;
  let experienceScore = 0;
  if (freelancerTier >= requiredTier) {
    experienceScore = 20;
  } else if (requiredTier - freelancerTier === 1) {
    experienceScore = 10;
  }

  const distanceKm = haversineDistance(job.location, freelancer.location);
  let distanceScore = 5;
  if (distanceKm <= 50) distanceScore = 15;
  else if (distanceKm <= 100) distanceScore = 10;

  const freelancerRate = getFreelancerRate(freelancer);
  const maxBudget = job.budget?.max || job.budget?.min || job.maxBudget || 0;
  let budgetScore = 0;
  if (freelancerRate <= maxBudget && maxBudget > 0) {
    budgetScore = 10;
  } else if (freelancerRate <= maxBudget * 1.2 && maxBudget > 0) {
    budgetScore = 5;
  }

  const ratingValue = getFreelancerRating(freelancer);
  const reputationScore = Math.round(Math.min(ratingValue, 5) / 5 * 15);
  const totalScore = Math.min(100, skillsScore + experienceScore + distanceScore + budgetScore + reputationScore);

  return {
    score: totalScore,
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
}

export default function AiMatchingPage() {
  const navigate = useNavigate();
  const { darkMode } = useSelector((state) => state.ui);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [matches, setMatches] = React.useState([]);
  const [topMatch, setTopMatch] = React.useState(null);
  const [selectedMatch, setSelectedMatch] = React.useState(null);
  const [matchingActive, setMatchingActive] = React.useState(false);
  const [loadingMatches, setLoadingMatches] = React.useState(false);
  const [matchLoadError, setMatchLoadError] = React.useState('');
  const [availableStats, setAvailableStats] = React.useState({ jobsCount: 0, freelancersCount: 0 });
  const [loadingPools, setLoadingPools] = React.useState(false);

  const background = darkMode ? '#030615' : '#f8fafc';
  const text = darkMode ? '#f8fafc' : '#0f172a';
  const cardBg = darkMode ? '#0f172a' : '#ffffff';
  const border = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const subText = darkMode ? '#94a3b8' : '#64748b';

  const engineStatus = isAuthenticated && availableStats.jobsCount > 0 && availableStats.freelancersCount > 0
    ? 'Engine Ready'
    : 'Awaiting Data';

  const fetchLivePools = React.useCallback(async () => {
    try {
      setLoadingPools(true);
      const [jobsResponse, freelancersResponse] = await Promise.all([
        jobService.getJobs({ status: 'open', limit: 50 }),
        freelancerService.getFreelancers({ limit: 50 }),
      ]);

      const jobs = Array.isArray(jobsResponse?.jobs) ? jobsResponse.jobs : [];
      const freelancers = Array.isArray(freelancersResponse?.freelancers)
        ? freelancersResponse.freelancers
        : [];

      setAvailableStats({ jobsCount: jobs.length, freelancersCount: freelancers.length });
      setLoadingPools(false);
      return { jobs, freelancers };
    } catch (error) {
      console.error('AI matching data error:', error);
      setMatchLoadError('Unable to load live matching data. Please try again later.');
      setLoadingPools(false);
      return { jobs: [], freelancers: [] };
    }
  }, []);

  React.useEffect(() => {
    fetchLivePools();
  }, [fetchLivePools]);

  const runMatching = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setMatchingActive(false);
    setMatchLoadError('');
    setLoadingMatches(true);

    const { jobs, freelancers } = await fetchLivePools();
    if (jobs.length === 0 || freelancers.length === 0) {
      setLoadingMatches(false);
      return;
    }

    const results = [];
    jobs.forEach((job) => {
      freelancers.forEach((freelancer) => {
        const matched = calculateAIMatch(job, freelancer);
        if (matched) results.push(matched);
      });
    });

    const sorted = results.sort((a, b) => b.score - a.score);
    setMatches(sorted);
    setTopMatch(sorted[0] || null);
    setSelectedMatch(sorted[0] || null);
    setMatchingActive(sorted.length > 0);
    setLoadingMatches(false);
  };

  const handleBrowseMatches = () => {
    const matchResults = document.getElementById('match-results');
    if (matchResults) {
      matchResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div style={{ minHeight: '100vh', background, color: text, fontFamily: "'Inter', sans-serif" }}>
      <Navbar />
      <main style={{ maxWidth: '1180px', margin: '0 auto', padding: '3.5rem 1.5rem 4rem' }}>
        <section className="rounded-[2rem] border border-slate-200/70 bg-white/95 p-8 shadow-[0_35px_120px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-950/90">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-600">AI ENGINE</span>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">Intelligent Talent Matching</h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">Our multi-dimensional scoring algorithm evaluates every freelancer across 5 dimensions to surface the best match for your project.</p>
          </div>

          <div className="mt-10 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6">
              {[
                {
                  title: 'Skills Match',
                  description: 'Jaccard similarity between required and possessed skills',
                  widthClass: 'w-2/5',
                  percent: '40%',
                },
                {
                  title: 'Experience',
                  description: 'Years mapped to job level (entry/mid/expert)',
                  widthClass: 'w-1/5',
                  percent: '20%',
                },
                {
                  title: 'Distance',
                  description: 'Haversine geo-proximity within 50km radius',
                  widthClass: 'w-3/20',
                  percent: '15%',
                },
                {
                  title: 'Budget Fit',
                  description: 'Closeness of hourly rate to project budget',
                  widthClass: 'w-1/10',
                  percent: '10%',
                },
                {
                  title: 'Reputation',
                  description: 'Rating, badge, on-time delivery score',
                  widthClass: 'w-3/20',
                  percent: '15%',
                },
              ].map((item) => (
                <div key={item.title} className="rounded-[1.75rem] border border-slate-200/75 bg-slate-50 p-6 dark:border-slate-700/75 dark:bg-slate-950/80">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{item.title}</h2>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{item.percent}</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.description}</p>
                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className={`h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 ${item.widthClass}`} />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-[2rem] border border-slate-200/75 bg-slate-950/95 p-8 shadow-xl shadow-slate-900/10 dark:border-slate-700/70 dark:bg-slate-900/95">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">LIVE COMPATIBILITY ENGINE</p>
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${engineStatus === 'Engine Ready' ? 'bg-emerald-500/10 text-emerald-500 ring-emerald-500/20' : 'bg-amber-500/10 text-amber-500 ring-amber-500/20'}`}>
                  {engineStatus}
                </span>
              </div>

              <div className="mt-10 flex flex-col items-center gap-5 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-800 text-4xl text-sky-400 shadow-[0_20px_50px_rgba(14,165,233,0.18)]">🤖</div>
                <div>
                  <h2 className="text-2xl font-extrabold text-white">Engine Ready — Authentication Required</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-300">Log in or register to run the real-time multi-dimensional AI matching engine across active jobs and freelancers.</p>
                </div>
              </div>

              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
                {!isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="inline-flex w-full items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 sm:w-auto"
                    >
                      Login to Continue
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/login?mode=register')}
                      className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white sm:w-auto"
                    >
                      Register
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={runMatching}
                      disabled={loadingMatches}
                      className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                    >
                      {loadingMatches ? 'Starting AI Matching…' : 'Start AI Matching'}
                    </button>
                    <button
                      type="button"
                      onClick={handleBrowseMatches}
                      disabled={matches.length === 0}
                      className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/70 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      Browse Matches
                    </button>
                  </>
                )}
              </div>

              <div className="mt-8 rounded-3xl border border-slate-800/80 bg-slate-950/80 p-5 text-sm text-slate-400">
                <p className="font-medium text-slate-200">Active dataset</p>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-300">
                  <span className="rounded-full bg-slate-800 px-3 py-1">{availableStats.jobsCount} open jobs</span>
                  <span className="rounded-full bg-slate-800 px-3 py-1">{availableStats.freelancersCount} freelancers</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {matchingActive && matches.length > 0 && (
          <section style={{ marginTop: '2.5rem', borderRadius: '28px', padding: '2rem', background: cardBg, border: `1px solid ${border}`, boxShadow: '0 20px 45px rgba(15,23,42,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.9rem', fontWeight: 900 }}>Matched candidates</h2>
                <p style={{ margin: '0.65rem 0 0', color: subText }}>Sorted by highest compatibility score.</p>
              </div>
              <span style={{ color: '#94a3b8', fontWeight: 700 }}>{matches.length} total matches</span>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
              {matches.map((match) => (
                <div key={`${match.job.id}-${match.freelancer.id}`} style={{ borderRadius: '22px', padding: '1.25rem 1.4rem', background: darkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc', border: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.1)'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, color: '#38bdf8', fontWeight: 700, fontSize: '0.85rem' }}>{getJobCompany(match.job)}</p>
                      <h3 style={{ margin: '0.4rem 0 0', fontSize: '1.25rem', fontWeight: 800 }}>{getFreelancerName(match.freelancer)}</h3>
                      <p style={{ margin: '0.4rem 0 0', color: '#64748b' }}>{match.freelancer.title || 'Freelancer'} · {match.job.title || 'Job'} · {Number.isFinite(match.distanceKm) ? `${match.distanceKm}km away` : 'Location unknown'}</p>
                    </div>
                    <div style={{ textAlign: 'right', minWidth: '130px' }}>
                      <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#111827' }}>{match.score}%</div>
                      <button
                        type="button"
                        onClick={() => setSelectedMatch(match)}
                        style={{ marginTop: '0.75rem', padding: '0.65rem 1rem', borderRadius: '12px', border: '1px solid rgba(56,189,248,0.15)', background: 'rgba(56,189,248,0.08)', color: '#38bdf8', fontWeight: 700, cursor: 'pointer' }}>
                        View Match Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {selectedMatch && (
              <div style={{ marginTop: '1.5rem', padding: '1.6rem', borderRadius: '24px', background: darkMode ? 'rgba(255,255,255,0.04)' : '#f8fafc', border: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.1)'}` }}>
                <h3 style={{ margin: '0 0 1rem', fontSize: '1.45rem', fontWeight: 800 }}>Match Details</h3>
                <p style={{ margin: '0 0 0.75rem', color: subText }}><strong>Job:</strong> {selectedMatch.job.title || 'Job'} at {getJobCompany(selectedMatch.job)}</p>
                <p style={{ margin: '0 0 0.75rem', color: subText }}><strong>Freelancer:</strong> {getFreelancerName(selectedMatch.freelancer)} — {selectedMatch.freelancer.title || 'Professional'}</p>
                <p style={{ margin: '0 0 1rem', color: subText }}><strong>Distance:</strong> {Number.isFinite(selectedMatch.distanceKm) ? `${selectedMatch.distanceKm} km` : 'Unknown'} · <strong>Rate:</strong> ${getFreelancerRate(selectedMatch.freelancer)}/hr · <strong>Rating:</strong> {getFreelancerRating(selectedMatch.freelancer)}/5</p>
                <div style={{ display: 'grid', gap: '0.9rem' }}>
                  {Object.entries(selectedMatch.components).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', color: '#334155' }}>
                      <span style={{ textTransform: 'capitalize' }}>{key}</span>
                      <span>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
