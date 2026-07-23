import api from './api.js';

const AUTH_STORAGE_KEY = 'skillSphereUsers';

const getStoredUsers = () => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveStoredUsers = (users) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(users));
};

const fallbackLogin = (credentials) => {
  const users = getStoredUsers();
  const match = users.find((user) => user.email?.toLowerCase() === credentials.email?.toLowerCase() && user.password === credentials.password);
  if (!match) {
    throw new Error('Wrong credentials');
  }

  const user = {
    id: match.id || match._id || `${match.email}-${Math.random().toString(36).slice(2, 7)}`,
    name: match.name,
    email: match.email,
    role: match.role || 'freelancer',
    city: match.city,
    country: match.country,
    state: match.state,
    avatar: match.avatar || '',
  };

  return {
    token: `local-${user.id}`,
    refreshToken: `refresh-${user.id}`,
    user,
  };
};

const fallbackRegister = (userData) => {
  const users = getStoredUsers();
  const email = userData.email?.toLowerCase();
  const existing = users.find((item) => item.email?.toLowerCase() === email);
  if (existing) {
    throw new Error('Account already exists');
  }

  const user = {
    id: `user-${Date.now()}`,
    name: userData.name,
    email,
    password: userData.password,
    role: userData.role || 'freelancer',
    city: userData.city || '',
    country: userData.country || '',
    state: userData.state || '',
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  saveStoredUsers(users);

  return {
    token: `local-${user.id}`,
    refreshToken: `refresh-${user.id}`,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      city: user.city,
      country: user.country,
      state: user.state,
    },
  };
};

const authService = {
  login: async (credentials) => {
    try {
      const { data } = await api.post('/auth/login', credentials);
      return data;
    } catch (error) {
      if (error?.response?.status && error.response.status < 500) {
        throw error;
      }
      return fallbackLogin(credentials);
    }
  },

  register: async (userData) => {
    try {
      const { data } = await api.post('/auth/register', userData);
      return data;
    } catch (error) {
      if (error?.response?.status && error.response.status < 500) {
        throw error;
      }
      return fallbackRegister(userData);
    }
  },

  logout: async () => {
    try {
      const { data } = await api.post('/auth/logout');
      return data;
    } catch {
      return { success: true };
    }
  },

  forgotPassword: async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },

  resetPassword: async (token, password) => {
    const { data } = await api.post(`/auth/reset-password/${token}`, { password });
    return data;
  },

  verifyEmail: async (token) => {
    const { data } = await api.get(`/auth/verify-email/${token}`);
    return data;
  },

  googleLogin: async (tokenId) => {
    const { data } = await api.post('/auth/google', { tokenId });
    return data;
  },

  refreshToken: async (refreshToken) => {
    const { data } = await api.post('/auth/refresh-token', { refreshToken });
    return data;
  },

  setup2FA: async () => {
    const { data } = await api.post('/auth/2fa/setup');
    return data;
  },

  verify2FA: async (code) => {
    const { data } = await api.post('/auth/2fa/verify', { code });
    return data;
  },

  disable2FA: async (code) => {
    const { data } = await api.post('/auth/2fa/disable', { code });
    return data;
  },

  getMe: async () => {
    try {
      const { data } = await api.get('/auth/me');
      return data;
    } catch {
      const storedUser = typeof window !== 'undefined' ? window.localStorage.getItem('skillSphereUser') : null;
      if (storedUser) {
        return { user: JSON.parse(storedUser) };
      }
      return { user: null };
    }
  },
};

export default authService;
