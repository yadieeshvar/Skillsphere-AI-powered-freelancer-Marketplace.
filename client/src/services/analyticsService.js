import api from './api.js';

const analyticsService = {
  getHomepageStats: async (country = 'Global') => {
    const { data } = await api.get('/analytics/home', { params: { country } });
    return data;
  },

  getClientAnalytics: async (params = {}) => {
    const { data } = await api.get('/analytics/client', { params });
    return data;
  },

  getFreelancerAnalytics: async (params = {}) => {
    const { data } = await api.get('/analytics/freelancer', { params });
    return data;
  },

  getAdminAnalytics: async (params = {}) => {
    const { data } = await api.get('/analytics/admin', { params });
    return data;
  },

  getEarningsByMonth: async (year) => {
    const { data } = await api.get('/analytics/earnings', { params: { year } });
    return data;
  },

  getJobsByCategory: async () => {
    const { data } = await api.get('/analytics/jobs-by-category');
    return data;
  },

  getUserGrowth: async (months = 12) => {
    const { data } = await api.get('/analytics/user-growth', { params: { months } });
    return data;
  },

  getRevenueStats: async (params = {}) => {
    const { data } = await api.get('/analytics/revenue', { params });
    return data;
  },

  exportReport: async (type, params = {}) => {
    const { data } = await api.get(`/analytics/export/${type}`, {
      params,
      responseType: 'blob',
    });
    return data;
  },
};

export default analyticsService;
