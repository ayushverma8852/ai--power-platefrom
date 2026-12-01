import axios from 'axios';

// Base API URL pointing to the Spring Boot backend
const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();
const API_BASE_URL = rawApiBaseUrl
  ? (/^https?:\/\//i.test(rawApiBaseUrl) ? rawApiBaseUrl : `https://${rawApiBaseUrl}`).replace(/\/+$/, '')
  : 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request Interceptor: Attach JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('interviewprep_jwt');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Centralized error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // 401 Unauthorized: token expired or invalid
      if (error.response.status === 401) {
        console.warn('[API] 401 Unauthorized received. Clearing stored auth session.');
        localStorage.removeItem('token');
        localStorage.removeItem('interviewprep_jwt');
        localStorage.removeItem('interviewprep_user');
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
      
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error ||
        `Server error: ${error.response.status}`;
      return Promise.reject(new Error(errorMessage));
    } else if (error.request) {
      // Backend server is unreachable or offline (or blocked by CORS)
      const isBrowser = typeof window !== 'undefined';
      const isLocalFrontend = isBrowser && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
      const pointsToLocalBackend = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(API_BASE_URL);
      const message =
        !isLocalFrontend && pointsToLocalBackend
          ? `Backend server is unreachable (${API_BASE_URL}). Set VITE_API_BASE_URL to your deployed backend URL and redeploy the frontend.`
          : `Backend server is unreachable (${API_BASE_URL}). Please verify the backend is running and CORS allows this origin.`;
      return Promise.reject(new Error(message));
    } else {
      return Promise.reject(new Error(error.message || 'An unexpected network error occurred.'));
    }
  }
);

export default api;
export { API_BASE_URL };
