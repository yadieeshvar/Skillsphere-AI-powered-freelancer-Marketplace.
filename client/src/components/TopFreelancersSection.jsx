import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import freelancerService from '../services/freelancerService.js';

// High-quality realistic freelancer profile dataset
const MOCK_FREELANCERS = [
  {
    id: 1,
    name: 'Nadia Mansouri',
    title: 'Senior UI/UX & Product Designer',
    location: '🇺🇸 San Francisco, CA',
    bio: 'Crafting intuitive SaaS dashboards & mobile apps.',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 58,
    tags: ['Figma', 'UI/UX'],
    rating: 4.98,
    reviewsCount: 94,
    jobSuccess: '99%',
    topRated: true,
    completedProjects: 62,
    reputationScore: 89,
    totalEarnings: 84000,
  },
  {
    id: 2,
    name: 'Omar Hassan',
    title: 'Full Stack Software Engineer',
    location: '🇨🇦 Toronto, ON',
    bio: 'React, Node.js microservices & cloud architectures.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 65,
    tags: ['React', 'Node.js'],
    rating: 4.92,
    reviewsCount: 112,
    jobSuccess: '98%',
    topRated: true,
    completedProjects: 78,
    reputationScore: 92,
    totalEarnings: 120000,
  },
  {
    id: 3,
    name: 'Sara Kaplan',
    title: 'Growth & SEO Strategist',
    location: '🇬🇧 London, UK',
    bio: 'Scaling organic search traffic & conversion funnels.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 45,
    tags: ['SEO', 'Growth'],
    rating: 4.89,
    reviewsCount: 76,
    jobSuccess: '97%',
    topRated: false,
    completedProjects: 54,
    reputationScore: 85,
    totalEarnings: 62000,
  },
  {
    id: 4,
    name: 'Alex Rivera',
    title: 'Lead Mobile App Developer',
    location: '🇦🇺 Sydney, Australia',
    bio: 'iOS, Android & Flutter apps with 1M+ downloads.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 70,
    tags: ['Flutter', 'iOS'],
    rating: 4.96,
    reviewsCount: 88,
    jobSuccess: '100%',
    topRated: true,
    completedProjects: 71,
    reputationScore: 94,
    totalEarnings: 145000,
  },
  {
    id: 5,
    name: 'Leila Benali',
    title: 'Technical Writer & Copywriter',
    location: '🇫🇷 Paris, France',
    bio: 'Developer guides, API docs & technical blogs.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 42,
    tags: ['Docs', 'Copywriting'],
    rating: 4.85,
    reviewsCount: 140,
    jobSuccess: '96%',
    topRated: false,
    completedProjects: 89,
    reputationScore: 87,
    totalEarnings: 55000,
  },
  {
    id: 6,
    name: 'Hassan El-Sayed',
    title: 'DevOps & Cloud Architect',
    location: '🇩🇪 Berlin, Germany',
    bio: 'AWS infrastructure, Kubernetes & CI/CD pipelines.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 80,
    tags: ['AWS', 'Kubernetes'],
    rating: 4.94,
    reviewsCount: 65,
    jobSuccess: '99%',
    topRated: true,
    completedProjects: 65,
    reputationScore: 90,
    totalEarnings: 160000,
  },
  {
    id: 7,
    name: 'Mona Fernandez',
    title: 'Brand Identity Designer',
    location: '🇪🇸 Madrid, Spain',
    bio: 'Brand identities, logo suites & visual marketing.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 50,
    tags: ['Branding', 'Logos'],
    rating: 4.91,
    reviewsCount: 82,
    jobSuccess: '98%',
    topRated: true,
    completedProjects: 58,
    reputationScore: 88,
    totalEarnings: 72000,
  },
  {
    id: 8,
    name: 'Youssef Shariff',
    title: 'Data Scientist & ML Engineer',
    location: '🇺🇸 New York, NY',
    bio: 'Predictive ML models & interactive BI dashboards.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 75,
    tags: ['Python', 'ML'],
    rating: 4.97,
    reviewsCount: 53,
    jobSuccess: '100%',
    topRated: true,
    completedProjects: 42,
    reputationScore: 91,
    totalEarnings: 110000,
  },
  {
    id: 9,
    name: 'Zara Lin',
    title: 'Agile Scrum Master & PM',
    location: '🇸🇬 Singapore',
    bio: 'Managing cross-functional remote engineering teams.',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 60,
    tags: ['Agile', 'Jira'],
    rating: 4.88,
    reviewsCount: 95,
    jobSuccess: '97%',
    topRated: false,
    completedProjects: 73,
    reputationScore: 86,
    totalEarnings: 88000,
  },
  {
    id: 10,
    name: 'Khaled Al-Mansoor',
    title: 'Cyber Security Specialist',
    location: '🇦🇪 Dubai, UAE',
    bio: 'Penetration testing & SOC security compliance.',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=256&q=80',
    hourlyRate: 85,
    tags: ['Security', 'Audits'],
    rating: 4.95,
    reviewsCount: 47,
    jobSuccess: '100%',
    topRated: true,
    completedProjects: 48,
    reputationScore: 93,
    totalEarnings: 135000,
  },
];

const CATEGORIES = [
  {
    key: 'month',
    title: 'Top Freelancers of the Month',
    subtitle: 'Highest earning talent and most in-demand specialists.',
    sortBy: 'totalEarnings',
  },
  {
    key: 'day',
    title: 'Top Freelancers of the Day',
    subtitle: 'Fast-moving talent with high hourly rates and recent demand.',
    sortBy: 'hourlyRate',
  },
  {
    key: 'allTime',
    title: 'Top Rated of All Time',
    subtitle: 'Consistently rated professionals with excellent client feedback.',
    sortBy: 'rating',
  },
  {
    key: 'projects',
    title: 'Top Performers',
    subtitle: 'Experienced talent with the deepest freelance portfolios.',
    sortBy: 'completedProjects',
  },
  {
    key: 'trending',
    title: 'Trending Freelancers',
    subtitle: 'The fastest-growing and most sought-after profiles.',
    sortBy: 'reputationScore',
  },
];

const getProfilesForCategory = (key, pool) => {
  const copy = [...pool];
  switch (key) {
    case 'month':
      return copy.sort((a, b) => b.totalEarnings - a.totalEarnings).slice(0, 5);
    case 'day':
      return copy.sort((a, b) => b.hourlyRate - a.hourlyRate).slice(0, 5);
    case 'allTime':
      return copy.sort((a, b) => b.rating - a.rating).slice(0, 5);
    case 'projects':
      return copy.sort((a, b) => b.completedProjects - a.completedProjects).slice(0, 5);
    case 'trending':
      return copy.sort((a, b) => b.reputationScore - a.reputationScore).slice(0, 5);
    default:
      return copy.slice(0, 5);
  }
};

export default function TopFreelancersSection({ darkMode = false }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [freelancerPool, setFreelancerPool] = useState(MOCK_FREELANCERS);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredCardIndex, setHoveredCardIndex] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedFreelancer, setSelectedFreelancer] = useState(null);

  // Attempt to fetch real API profiles if available
  useEffect(() => {
    let isMounted = true;
    async function fetchProfiles() {
      try {
        const response = await freelancerService.getFreelancers({ limit: 15 });
        const list = response?.freelancers || (Array.isArray(response) ? response : null);
        if (list && list.length >= 5 && isMounted) {
          const mapped = list.map((item, idx) => {
            const fallback = MOCK_FREELANCERS[idx % MOCK_FREELANCERS.length];
            return {
              id: item.id || item._id || fallback.id,
              name: item.name || item.user?.name || fallback.name,
              title: item.title || item.headline || fallback.title,
              location: item.location?.city ? `📍 ${item.location.city}, ${item.location.country || ''}` : fallback.location,
              bio: item.bio || item.summary || fallback.bio,
              avatar: item.avatarUrl || item.avatar || fallback.avatar,
              hourlyRate: item.hourlyRate || item.rate || fallback.hourlyRate,
              tags: item.skills?.map((s) => (typeof s === 'string' ? s : s.name)) || fallback.tags,
              rating: item.averageRatingValue || item.rating || fallback.rating,
              reviewsCount: item.reviewsCount || fallback.reviewsCount,
              jobSuccess: item.jobSuccess || fallback.jobSuccess,
              topRated: item.topRated ?? fallback.topRated,
              completedProjects: item.completedProjects || fallback.completedProjects,
              reputationScore: item.reputationScore || fallback.reputationScore,
              totalEarnings: item.totalEarnings || fallback.totalEarnings,
            };
          });
          setFreelancerPool(mapped);
        }
      } catch (e) {
        // Fallback to mock data
      }
    }
    fetchProfiles();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeCategory = CATEGORIES[activeCategoryIndex];
  const activeProfiles = useMemo(
    () => getProfilesForCategory(activeCategory.key, freelancerPool),
    [activeCategory.key, freelancerPool]
  );

  // Automatic silk-smooth wave transition timer (2.5 seconds per card)
  // Advances through cards 0 -> 1 -> 2 -> 3 -> 4, then transitions to the next category seamlessly.
  useEffect(() => {
    if (isPaused || authModalOpen) return;

    const interval = setInterval(() => {
      setActiveCardIndex((prevCard) => {
        if (prevCard >= activeProfiles.length - 1) {
          setActiveCategoryIndex((prevCat) => (prevCat + 1) % CATEGORIES.length);
          return 0;
        }
        return prevCard + 1;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isPaused, authModalOpen, activeProfiles.length]);

  const handleCategorySelect = (index) => {
    setActiveCategoryIndex(index);
    setActiveCardIndex(0);
  };

  const handleViewProfile = (freelancer) => {
    if (isAuthenticated) {
      navigate(`/freelancer/${freelancer.id}`);
      return;
    }
    setSelectedFreelancer(freelancer);
    setAuthModalOpen(true);
  };

  const handleModalClose = () => {
    setAuthModalOpen(false);
    setSelectedFreelancer(null);
  };

  const handleLoginRedirect = () => {
    setAuthModalOpen(false);
    navigate('/login');
  };

  const handleRegisterRedirect = () => {
    setAuthModalOpen(false);
    navigate('/signup');
  };

  // Hovering overrides automatic wave position
  const currentActiveIndex = hoveredCardIndex !== null ? hoveredCardIndex : activeCardIndex;

  return (
    <section className="relative overflow-hidden py-12 bg-transparent text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="space-y-2 text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
            Top Rated Talent
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl lg:text-4xl tracking-tight">
            {activeCategory.title}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
            {activeCategory.subtitle}
          </p>
        </div>

        {/* Category Filter Pills & Wave Progress Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category, index) => {
              const isActive = index === activeCategoryIndex;
              return (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => handleCategorySelect(index)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-300 ${
                    isActive
                      ? 'border border-sky-500 bg-sky-500/15 text-sky-700 dark:border-sky-400 dark:bg-slate-800 dark:text-sky-300 shadow-sm'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className={`h-2 w-2 rounded-full ${isPaused ? 'bg-amber-500 animate-pulse' : 'bg-sky-500 animate-ping'}`} />
            {isPaused ? 'Wave Paused' : `Card ${activeCardIndex + 1} of 5 Active`}
          </div>
        </div>

        {/* INNER DARK CONTAINER BOX AROUND THE 5 CARDS */}
        <div
          className="relative rounded-2xl border border-slate-700/80 bg-slate-900 p-4 sm:p-6 shadow-2xl"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            setHoveredCardIndex(null);
          }}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => {
            setIsPaused(false);
            setHoveredCardIndex(null);
          }}
        >
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800 rounded-t-2xl overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all duration-500 ease-out"
              style={{ width: `${((activeCardIndex + 1) / 5) * 100}%` }}
            />
          </div>
          <div className="flex flex-row justify-center items-center gap-3.5 md:gap-4 overflow-x-auto py-5 px-1 min-h-[380px] scrollbar-none">
            {activeProfiles.map((freelancer, index) => {
              const isElevated = index === currentActiveIndex;

              return (
                <div
                  key={`freelancer-card-${freelancer.id}-${activeCategory.key}`}
                  onMouseEnter={() => setHoveredCardIndex(index)}
                  onMouseLeave={() => setHoveredCardIndex(null)}
                  className={`relative flex min-w-[200px] max-w-[215px] flex-1 cursor-pointer select-none flex-col justify-between rounded-xl p-3.5 border transition-all duration-500 ease-out ${
                    isElevated
                      ? '-translate-y-4 scale-102 shadow-xl border-sky-500 dark:border-sky-400 bg-gray-100 dark:bg-slate-800 ring-2 ring-sky-500/30 dark:ring-sky-400/30 z-20'
                      : 'translate-y-0 shadow-sm border-gray-300 dark:border-slate-700 bg-gray-200/90 dark:bg-slate-800/90 text-black dark:text-white opacity-85 hover:opacity-100 z-10'
                  }`}
                >
                  {/* Top Header: Avatar & Online Status */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="relative">
                        <img
                          src={freelancer.avatar}
                          alt={freelancer.name}
                          className={`h-11 w-11 rounded-xl object-cover shadow-sm transition-all duration-300 ring-1 ${
                            isElevated ? 'ring-2 ring-sky-500 dark:ring-sky-400' : 'ring-gray-400 dark:ring-slate-600'
                          }`}
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-gray-200 bg-emerald-500 dark:border-slate-800" />
                      </div>

                      {freelancer.topRated && (
                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-extrabold transition-colors ${
                          isElevated
                            ? 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-500/30'
                            : 'bg-gray-300 text-black dark:bg-slate-700 dark:text-white border border-gray-400 dark:border-slate-600'
                        }`}>
                          ★ Top Rated
                        </span>
                      )}
                    </div>

                    {/* Name & Title */}
                    <div>
                      <div className="flex items-center gap-1">
                        <h3 className={`truncate text-sm font-extrabold transition-colors ${isElevated ? 'text-sky-600 dark:text-sky-400' : 'text-black dark:text-white'}`}>
                          {freelancer.name}
                        </h3>
                        <svg className={`h-3.5 w-3.5 shrink-0 ${isElevated ? 'text-sky-500' : 'text-black dark:text-white'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="truncate text-[11px] font-bold text-black dark:text-gray-200">
                        {freelancer.title}
                      </p>
                      <p className="truncate text-[10px] font-semibold text-black dark:text-gray-300">
                        {freelancer.location}
                      </p>
                    </div>

                    {/* Rating & Job Success */}
                    <div className="flex items-center justify-between border-y border-gray-300 py-1.5 dark:border-slate-700 text-[11px] font-bold text-black dark:text-white">
                      <div className="flex items-center gap-1">
                        <span className="text-amber-500">★</span>
                        <span>{freelancer.rating}</span>
                        <span className="text-[10px] text-black dark:text-gray-300 font-normal">({freelancer.reviewsCount})</span>
                      </div>
                      <div className="text-black dark:text-gray-200 text-[10px] font-extrabold">
                        {freelancer.jobSuccess}
                      </div>
                    </div>

                    {/* Bio Excerpt */}
                    <p className="line-clamp-2 text-[11px] leading-snug text-black dark:text-gray-200 font-medium">
                      "{freelancer.bio}"
                    </p>

                    {/* Skill Tags */}
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {freelancer.tags.slice(0, 2).map((tag) => (
                        <span
                          key={`${freelancer.id}-${tag}`}
                          className={`rounded-md px-2 py-0.5 text-[9px] font-extrabold border transition-colors ${
                            isElevated
                              ? 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/30'
                              : 'bg-gray-300 text-black dark:bg-slate-700 dark:text-white border-gray-400 dark:border-slate-600'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Bottom: Rate & CTA Button */}
                  <div className="mt-4 space-y-2 pt-2 border-t border-gray-300 dark:border-slate-700">
                    <div className="flex items-center justify-between text-xs font-extrabold text-black dark:text-white">
                      <span>${freelancer.hourlyRate}/hr</span>
                      <span className="text-[10px] text-black dark:text-gray-300 font-bold">${(freelancer.totalEarnings / 1000).toFixed(0)}k+ earned</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleViewProfile(freelancer)}
                      className={`w-full rounded-lg py-2 text-xs font-extrabold transition-all duration-300 ${
                        isElevated
                          ? 'bg-sky-600 text-white shadow-md hover:bg-sky-500'
                          : 'bg-gray-900 text-white hover:bg-black dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600'
                      }`}
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-sm rounded-2xl border border-gray-300 bg-gray-100 p-6 text-black shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 text-xl text-sky-500 font-bold">
              🔒
            </div>

            <h3 className="text-center text-lg font-extrabold text-black dark:text-white">
              Sign In Required
            </h3>
            
            <p className="mt-2 text-center text-xs leading-relaxed text-black dark:text-gray-300 font-semibold">
              Please register or log in to view freelancer profiles.
            </p>

            {selectedFreelancer && (
              <div className="mt-4 rounded-xl bg-gray-200 p-3 border border-gray-300 dark:bg-slate-800 dark:border-slate-700">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-black dark:text-gray-400">Target Profile</p>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <img
                    src={selectedFreelancer.avatar}
                    alt={selectedFreelancer.name}
                    className="h-9 w-9 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-black dark:text-white">{selectedFreelancer.name}</p>
                    <p className="truncate text-[11px] text-black dark:text-gray-300 font-medium">{selectedFreelancer.title}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleRegisterRedirect}
                className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-extrabold text-white shadow transition hover:bg-sky-500"
              >
                Register Now
              </button>
              
              <button
                type="button"
                onClick={handleLoginRedirect}
                className="w-full rounded-lg border border-gray-400 bg-gray-200 px-4 py-2.5 text-xs font-extrabold text-black transition hover:bg-gray-300 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                Log In
              </button>
            </div>

            <button
              type="button"
              onClick={handleModalClose}
              className="mt-3 w-full text-center text-[11px] font-bold text-black dark:text-gray-400 hover:underline transition"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
