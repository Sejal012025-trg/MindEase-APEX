/**
 * Chat Service
 * Handles chat API calls
 */

import api from './api';

export const chatService = {
  // Send message to chat
  sendMessage: async (message, sessionId) => {
    const response = await api.post('/chat', { message, sessionId });
    return response.data;
  },

  // Get chat history
  getChatHistory: async (sessionId) => {
    const response = await api.get(`/chat/history/${sessionId}`);
    return response.data;
  },

  // Get user's chat sessions
  getUserSessions: async () => {
    const response = await api.get('/chat/sessions');
    return response.data;
  },
  // Clear/delete a chat session
  clearChat: async (sessionId) => {
    const response = await api.delete(`/chat/${sessionId}`);
    return response.data;
  },
};

export default chatService;
