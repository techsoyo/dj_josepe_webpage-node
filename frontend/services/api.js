// services/api.js
// Centralized axios instance with sane defaults for this Next.js app.
// Reads base URL from NEXT_PUBLIC_API_BASE (preferred) or NEXT_PUBLIC_API_URL (fallback).

import axios from 'axios';
import authService from './authService.js';

const base =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_BASE) ||
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ||
  'http://localhost:4000/api';

const api = axios.create({
  baseURL: base,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

// Attach token
api.interceptors.request.use((config) => {
  const headers = authService.getAuthHeaders();
  config.headers = { ...(config.headers || {}), ...headers };
  // Avoid caching on authenticated endpoints
  if (headers.Authorization) {
    config.headers['Cache-Control'] = 'no-store';
    config.headers['Pragma'] = 'no-cache';
  }
  return config;
});

// Normalize responses and handle 401
api.interceptors.response.use(
  (resp) => resp.data ?? resp,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      if (typeof window !== 'undefined') {
        authService.clearSession();
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
