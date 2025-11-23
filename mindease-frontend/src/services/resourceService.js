/**
 * Resource Service
 * Handles mental health resources API calls
 */

import api from './api';

export const resourceService = {
  // Get all resources with optional filters
  getResources: async (filters = {}) => {
    const params = new URLSearchParams();
    
    if (filters.emotion) params.append('emotion', filters.emotion);
    if (filters.category) params.append('category', filters.category);
    if (filters.limit) params.append('limit', filters.limit);

    const response = await api.get(`/resources?${params.toString()}`);
    return response.data;
  },

  // Get single resource
  getResource: async (id) => {
    const response = await api.get(`/resources/${id}`);
    return response.data;
  },
};

export default resourceService;
