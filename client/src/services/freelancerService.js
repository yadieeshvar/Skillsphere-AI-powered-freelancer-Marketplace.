import api from './api.js';

const freelancerService = {
  getFreelancers: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(key, v));
        } else {
          params.append(key, value);
        }
      }
    });
    const { data } = await api.get(`/freelancers?${params.toString()}`);
    return data;
  },

  getFreelancer: async (id) => {
    const { data } = await api.get(`/freelancers/${id}`);
    return data;
  },

  updateProfile: async (profileData) => {
    const { data } = await api.put('/freelancers/profile', profileData);
    return data;
  },

  updateAvatar: async (formData) => {
    const { data } = await api.post('/freelancers/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  addPortfolio: async (portfolioData) => {
    const formData = new FormData();
    Object.entries(portfolioData).forEach(([key, value]) => {
      formData.append(key, value);
    });
    const { data } = await api.post('/freelancers/portfolio', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  removePortfolio: async (portfolioId) => {
    const { data } = await api.delete(`/freelancers/portfolio/${portfolioId}`);
    return data;
  },

  getAIRecommendations: async (jobId) => {
    const { data } = await api.get(`/freelancers/recommendations/${jobId}`);
    return data;
  },

  addReview: async (freelancerId, reviewData) => {
    const { data } = await api.post(`/freelancers/${freelancerId}/reviews`, reviewData);
    return data;
  },

  getReviews: async (freelancerId) => {
    const { data } = await api.get(`/freelancers/${freelancerId}/reviews`);
    return data;
  },
};

export default freelancerService;
