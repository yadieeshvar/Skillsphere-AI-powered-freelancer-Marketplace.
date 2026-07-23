import api from './api.js';

const jobService = {
  getJobs: async (filters = {}) => {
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
    const { data } = await api.get(`/jobs?${params.toString()}`);
    return data;
  },

  getJob: async (id) => {
    const { data } = await api.get(`/jobs/${id}`);
    return data;
  },

  createJob: async (jobData) => {
    const { data } = await api.post('/jobs', jobData);
    return data;
  },

  updateJob: async (id, jobData) => {
    const { data } = await api.put(`/jobs/${id}`, jobData);
    return data;
  },

  deleteJob: async (id) => {
    const { data } = await api.delete(`/jobs/${id}`);
    return data;
  },

  saveJob: async (id) => {
    const { data } = await api.post(`/jobs/${id}/save`);
    return data;
  },

  getSavedJobs: async () => {
    const { data } = await api.get('/jobs/saved');
    return data;
  },

  hireFreelancer: async (jobId, freelancerId) => {
    const { data } = await api.post(`/jobs/${jobId}/hire`, { freelancerId });
    return data;
  },

  getJobApplications: async (jobId) => {
    const { data } = await api.get(`/jobs/${jobId}/applications`);
    return data;
  },

  getRecommendedJobs: async () => {
    const { data } = await api.get('/jobs/recommended');
    return data;
  },
};

export default jobService;
