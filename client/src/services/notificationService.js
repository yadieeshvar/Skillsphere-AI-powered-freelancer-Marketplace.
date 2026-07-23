import api from './api.js';

const notificationService = {
  getNotifications: async (params = {}) => {
    const { data } = await api.get('/notifications', { params });
    return data;
  },

  markAsRead: async (id) => {
    const { data } = await api.put(`/notifications/${id}/read`);
    return data;
  },

  markAllAsRead: async () => {
    const { data } = await api.put('/notifications/read-all');
    return data;
  },

  deleteNotification: async (id) => {
    const { data } = await api.delete(`/notifications/${id}`);
    return data;
  },

  getUnreadCount: async () => {
    const { data } = await api.get('/notifications/unread-count');
    return data;
  },

  updatePreferences: async (preferences) => {
    const { data } = await api.put('/notifications/preferences', preferences);
    return data;
  },
};

export default notificationService;
