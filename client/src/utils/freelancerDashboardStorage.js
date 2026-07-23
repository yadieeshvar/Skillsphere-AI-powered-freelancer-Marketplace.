const STORAGE_PREFIX = 'skillSphereFreelancer';

const getUserKey = (user) => {
  if (!user) return 'guest';
  const id = user.id || user._id || user.email || 'guest';
  return String(id).toLowerCase().replace(/[^a-z0-9]+/g, '-');
};

const getItem = (user, key, fallback) => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}:${getUserKey(user)}:${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const setItem = (user, key, value) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(`${STORAGE_PREFIX}:${getUserKey(user)}:${key}`, JSON.stringify(value));
};

const removeItem = (user, key) => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(`${STORAGE_PREFIX}:${getUserKey(user)}:${key}`);
};

const createDefaultProfile = (user) => ({
  fullName: user?.name || 'Your Name',
  headline: 'Senior Product Designer & Frontend Engineer',
  bio: 'I build polished, conversion-focused digital experiences with a strong product mindset.',
  email: user?.email || '',
  phone: '+1 555-0100',
  location: user?.city || 'Lagos',
  country: user?.country || 'Nigeria',
  experience: '8+ years',
  hourlyRate: 80,
  skills: ['React', 'UI/UX', 'Node.js', 'TypeScript'],
  socialLinks: { linkedin: 'https://linkedin.com', github: 'https://github.com', instagram: '' },
  resume: '',
  coverImage: '',
  avatar: '',
  rating: 4.9,
  completedJobs: 128,
  completionRate: 96,
  totalEarnings: 24000,
  monthlyEarnings: 4200,
});

const createDefaultJobs = () => [
  {
    id: 'job-1',
    title: 'Senior React Frontend Engineer',
    description: 'Build a high-performance analytics workspace for a B2B SaaS platform.',
    skills: ['React', 'TypeScript', 'UI/UX'],
    budget: 1800,
    experienceLevel: 'Expert',
    postedAt: '2026-07-20',
    location: 'Remote',
  },
  {
    id: 'job-2',
    title: 'Product Designer for Mobile App',
    description: 'Design polished onboarding flows and dashboard interactions for a fintech startup.',
    skills: ['Figma', 'UI/UX', 'Design Systems'],
    budget: 1200,
    experienceLevel: 'Intermediate',
    postedAt: '2026-07-18',
    location: 'Hybrid',
  },
  {
    id: 'job-3',
    title: 'Node.js API Developer',
    description: 'Create secure and scalable backend services with modern API patterns.',
    skills: ['Node.js', 'API Design', 'PostgreSQL'],
    budget: 1600,
    experienceLevel: 'Intermediate',
    postedAt: '2026-07-14',
    location: 'Remote',
  },
];

const createDefaultGigs = () => [
  {
    id: 'gig-1',
    title: 'SaaS Dashboard UI Kit',
    description: 'A premium, reusable dashboard experience for modern products.',
    category: 'Design',
    completedAt: '2026-06-10',
    price: 650,
    status: 'Completed',
  },
  {
    id: 'gig-2',
    title: 'Analytics Platform Buildout',
    description: 'React + Node implementation for a real-time analytics workspace.',
    category: 'Development',
    completedAt: '2026-05-28',
    price: 1400,
    status: 'Completed',
  },
];

const createDefaultNotifications = () => [
  {
    id: 'n1',
    title: 'Interview invite received',
    body: 'A client invited you to a discovery call for the SaaS dashboard project.',
    createdAt: '2026-07-20T10:00:00.000Z',
    unread: true,
    type: 'job',
  },
  {
    id: 'n2',
    title: 'Payment processed',
    body: 'Your latest milestone payout has been successfully released.',
    createdAt: '2026-07-18T09:30:00.000Z',
    unread: false,
    type: 'payment',
  },
];

const createDefaultSettings = () => ({
  emailNotifications: true,
  inAppNotifications: true,
  darkMode: true,
  twoFactorEnabled: false,
  paymentMethod: 'Bank transfer',
  withdrawalSettings: 'Weekly',
  recoveryEmail: 'backup@example.com',
});

export const bootstrapDashboardData = (user) => {
  const profile = getItem(user, 'profile', null);
  const jobs = getItem(user, 'jobs', null);
  const gigs = getItem(user, 'gigs', null);
  const applications = getItem(user, 'applications', []);
  const notifications = getItem(user, 'notifications', null);
  const settings = getItem(user, 'settings', null);

  if (!profile) {
    const baseProfile = createDefaultProfile(user);
    setItem(user, 'profile', baseProfile);
  }
  if (!jobs) {
    setItem(user, 'jobs', createDefaultJobs());
  }
  if (!gigs) {
    setItem(user, 'gigs', createDefaultGigs());
  }
  if (!notifications) {
    setItem(user, 'notifications', createDefaultNotifications());
  }
  if (!settings) {
    setItem(user, 'settings', createDefaultSettings());
  }

  return {
    profile: getItem(user, 'profile', createDefaultProfile(user)),
    jobs: getItem(user, 'jobs', createDefaultJobs()),
    gigs: getItem(user, 'gigs', createDefaultGigs()),
    applications: getItem(user, 'applications', []),
    notifications: getItem(user, 'notifications', createDefaultNotifications()),
    settings: getItem(user, 'settings', createDefaultSettings()),
  };
};

export const saveDashboardData = (user, data) => {
  if (!user) return;
  if (data.profile) setItem(user, 'profile', data.profile);
  if (data.jobs) setItem(user, 'jobs', data.jobs);
  if (data.gigs) setItem(user, 'gigs', data.gigs);
  if (Array.isArray(data.applications)) setItem(user, 'applications', data.applications);
  if (data.notifications) setItem(user, 'notifications', data.notifications);
  if (data.settings) setItem(user, 'settings', data.settings);
};

export const clearDashboardData = (user) => {
  if (!user) return;
  ['profile', 'jobs', 'gigs', 'applications', 'notifications', 'settings'].forEach((key) => removeItem(user, key));
};

export const buildAnalytics = (profile, applications, gigs) => {
  const completedJobs = applications.filter((item) => item.status === 'accepted').length + (gigs?.length || 0);
  const monthlyEarnings = [
    { label: 'Jan', amount: 1800 },
    { label: 'Feb', amount: 2400 },
    { label: 'Mar', amount: 2200 },
    { label: 'Apr', amount: 2900 },
    { label: 'May', amount: 3600 },
    { label: 'Jun', amount: 4200 },
  ];
  return {
    totalEarnings: profile?.totalEarnings || 24000,
    monthlyEarnings,
    completedJobs,
    averageRating: profile?.rating || 4.9,
    completionRate: profile?.completionRate || 96,
    activeClients: 14,
    responseTime: '1.2h',
    skills: profile?.skills || [],
  };
};
