/**
 * Enhanced APEX Chatbot Service
 * Connects to OpenAI-powered APEX chatbot on port 8002
 */

const ENHANCED_CHATBOT_URL = 'http://localhost:8002';

export const enhancedChatService = {
  // Send message to enhanced APEX chatbot with OpenAI integration
  sendMessage: async (message) => {
    try {
      const response = await fetch(`${ENHANCED_CHATBOT_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Enhanced chatbot error:', error);
      throw error;
    }
  },

  // Check chatbot health
  checkHealth: async () => {
    try {
      const response = await fetch(`${ENHANCED_CHATBOT_URL}/health`);
      return response.ok;
    } catch (error) {
      console.error('Chatbot health check failed:', error);
      return false;
    }
  },

  // Get chatbot info
  getInfo: async () => {
    try {
      const response = await fetch(`${ENHANCED_CHATBOT_URL}/info`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get chatbot info error:', error);
      return null;
    }
  },
};

export default enhancedChatService;