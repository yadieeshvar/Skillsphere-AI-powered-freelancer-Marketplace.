import api from './api.js';

const chatService = {
  getConversations: async () => {
    const { data } = await api.get('/conversations');
    return data;
  },

  startConversation: async (userId) => {
    const { data } = await api.post('/conversations', { userId });
    return data;
  },

  getMessages: async (conversationId, params = {}) => {
    const { data } = await api.get(`/conversations/${conversationId}/messages`, { params });
    return data;
  },

  sendMessage: async (messageData) => {
    const { conversationId, content, type = 'text', attachment } = messageData;
    const formData = new FormData();
    formData.append('content', content || '');
    formData.append('type', type);
    if (attachment) {
      formData.append('attachment', attachment);
    }
    const { data } = await api.post(
      `/conversations/${conversationId}/messages`,
      attachment ? formData : { content, type },
      attachment ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}
    );
    return data;
  },

  markAsRead: async (conversationId) => {
    const { data } = await api.put(`/conversations/${conversationId}/read`);
    return data;
  },

  deleteMessage: async (messageId) => {
    const { data } = await api.delete(`/messages/${messageId}`);
    return data;
  },
};

export default chatService;
