/**
 * Enhanced API Service with interceptors and error handling
 */

import axios from 'axios';
import errorHandler from '../utils/errorHandler';
import logger from '../utils/logger';

// Determine API URL based on environment
const getApiUrl = () => {
  // If accessing via port 80 (nginx), use relative path
  if (window.location.port === '' || window.location.port === '80') {
    return '/api'
  }
  
  // If accessing frontend directly on port 3000, use explicit backend URL
  if (window.location.port === '3000') {
    return import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
  }
  
  // Default fallback
  return import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
}

const api = axios.create({
  baseURL: getApiUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: false // Set to true if using cookies
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add request ID for tracking
    config.headers['X-Request-ID'] = generateRequestId();

    // Log API call start
    config.metadata = { startTime: new Date() };
    logger.debug(`API Request: ${config.method.toUpperCase()} ${config.url}`);

    return config;
  },
  (error) => {
    logger.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Log API call completion
    const duration = new Date() - response.config.metadata.startTime;
    
    logger.logApiCall(
      response.config.method.toUpperCase(),
      response.config.url,
      response.status,
      duration
    );

    return response;
  },
  (error) => {

    // Handle 401 (Unauthorized)
    if (error.response?.status === 401) {
      const isAuthMeEndpoint = error.config?.url?.includes('/auth/me');
      const isLoginEndpoint = error.config?.url?.includes('/auth/login');
      
      // Don't redirect on login endpoint (let the login page handle it)
      // Don't redirect on /auth/me during session restore (AuthContext will handle it)
      if (!isAuthMeEndpoint && !isLoginEndpoint) {
        console.log('🚨 401 Unauthorized on', error.config?.url, '- redirecting to login');
        errorHandler.handleUnauthorized();
      } else {
        console.log('🔓 401 on auth endpoint - not auto-redirecting');
      }
      
      return Promise.reject(error);
    }

    // Log error
    const duration = error.config?.metadata 
      ? new Date() - error.config.metadata.startTime 
      : 0;
    
    logger.error(
      `API Error: ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
      `Status: ${error.response?.status}`,
      `Duration: ${duration}ms`
    );

    // Handle error with centralized handler
    const errorDetails = errorHandler.handleError(
      error,
      `API ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
      false // Don't show toast for API errors (components will handle it)
    );

    // Attach error details to error object
    error.errorDetails = errorDetails;

    return Promise.reject(error);
  }
);

// Helper function to generate unique request ID
function generateRequestId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export default api;
