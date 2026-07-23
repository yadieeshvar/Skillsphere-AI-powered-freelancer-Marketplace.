import api from './api.js';

const applicationService = {
  getApplications: async (params = {}) => {
    const { data } = await api.get('/applications', { params });
    return data;
  },

  applyToJob: async (jobId, applicationData) => {
    const formData = new FormData();
    Object.entries(applicationData).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });
    const hasFile = applicationData.attachment instanceof File;
    const { data } = await api.post(
      `/jobs/${jobId}/apply`,
      hasFile ? formData : applicationData,
      hasFile ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}
    );
    return data;
  },

  updateStatus: async (applicationId, status, reason = '') => {
    const { data } = await api.put(`/applications/${applicationId}/status`, { status, reason });
    return data;
  },

  withdrawApplication: async (applicationId) => {
    const { data } = await api.delete(`/applications/${applicationId}`);
    return data;
  },

  getApplicationById: async (applicationId) => {
    const { data } = await api.get(`/applications/${applicationId}`);
    return data;
  },
};

export default applicationService;
