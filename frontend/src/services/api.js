import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const apiService = {
  // Health check
  async getHealth() {
    const response = await api.get('/health');
    return response.data;
  },

  // Get model information
  async getModelInfo() {
    const response = await api.get('/model/info');
    return response.data;
  },

  // Get available bridges for a route
  async getAvailableBridges(sourceChain, destinationChain, token) {
    const response = await api.get(`/bridges/${sourceChain}/${destinationChain}/${token}`);
    return response.data;
  },

  // Predict fee for a specific bridge
  async predictFee(predictionData) {
    const response = await api.post('/predict', predictionData);
    return response.data;
  },

  // Compare multiple bridges
  async compareBridges(compareData) {
    const response = await api.post('/compare', compareData);
    return response.data;
  },
};

export default api;

