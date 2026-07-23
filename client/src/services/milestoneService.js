import api from './api.js';

const milestoneService = {
  getMilestones: async (jobId) => {
    const { data } = await api.get(`/jobs/${jobId}/milestones`);
    return data;
  },

  createMilestone: async (jobId, milestoneData) => {
    const { data } = await api.post(`/jobs/${jobId}/milestones`, milestoneData);
    return data;
  },

  updateMilestone: async (milestoneId, milestoneData) => {
    const { data } = await api.put(`/milestones/${milestoneId}`, milestoneData);
    return data;
  },

  submitWork: async (milestoneId, submissionData) => {
    const formData = new FormData();
    if (submissionData.description) {
      formData.append('description', submissionData.description);
    }
    if (submissionData.link) {
      formData.append('link', submissionData.link);
    }
    if (submissionData.files) {
      submissionData.files.forEach((file) => formData.append('files', file));
    }
    const { data } = await api.post(`/milestones/${milestoneId}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  approveMilestone: async (milestoneId) => {
    const { data } = await api.post(`/milestones/${milestoneId}/approve`);
    return data;
  },

  rejectMilestone: async (milestoneId, reason) => {
    const { data } = await api.post(`/milestones/${milestoneId}/reject`, { reason });
    return data;
  },

  releaseFunds: async (milestoneId) => {
    const { data } = await api.post(`/milestones/${milestoneId}/release`);
    return data;
  },
};

export default milestoneService;
