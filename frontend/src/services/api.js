import axios from 'axios';

// API base URL - Using REACT_APP_BACKEND_URL from .env
const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication endpoints
export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Admin user management endpoints
export const adminAPI = {
  getAllUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  updateUser: async (userId, updateData) => {
    const response = await api.put(`/admin/users/${userId}`, updateData);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },
};

// Incident report endpoints
export const incidentAPI = {
  create: async (reportData) => {
    const response = await api.post('/incidents', reportData);
    return response.data;
  },

  getAll: async (filters = {}) => {
    const response = await api.get('/incidents', { params: filters });
    return response.data;
  },

  getById: async (reportId) => {
    const response = await api.get(`/incidents/${reportId}`);
    return response.data;
  },

  update: async (reportId, updateData) => {
    const response = await api.put(`/incidents/${reportId}`, updateData);
    return response.data;
  },

  delete: async (reportId) => {
    const response = await api.delete(`/incidents/${reportId}`);
    return response.data;
  },

  getUserReports: async (userId) => {
    const response = await api.get(`/incidents/user/${userId}`);
    return response.data;
  },
};

// Status check endpoints
export const statusAPI = {
  create: async (statusData) => {
    const response = await api.post('/status', statusData);
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/status');
    return response.data;
  },
};

// Weather API endpoints
export const weatherAPI = {
  getCurrentWeather: async (lat, lon) => {
    const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;
    if (!API_KEY) {
      throw new Error('OpenWeather API key not configured');
    }
    const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
    return response.data;
  },

  getWeatherForecast: async (lat, lon) => {
    const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;
    if (!API_KEY) {
      throw new Error('OpenWeather API key not configured');
    }
    const response = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
    return response.data;
  },
};

export default api;