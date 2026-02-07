import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { useAuthStore } from '@/stores/authStore';

// API Base URLs - uses env vars for production, falls back to localhost for local dev
const API_URLS = {
  accounts: import.meta.env.VITE_ACCOUNTS_API_URL || 'http://localhost:8081',
  gis: import.meta.env.VITE_GIS_API_URL || 'http://localhost:8082',
  db: import.meta.env.VITE_DB_API_URL || 'http://localhost:8083',
  ai: import.meta.env.VITE_AI_API_URL || 'http://localhost:8084',
  eoProcessor: import.meta.env.VITE_EO_PROCESSOR_API_URL || 'http://localhost:8087',
} as const;

// Default client ID for multi-tenant support
const DEFAULT_CLIENT_ID = '22222222-2222-2222-2222-222222222222';

// Create axios instance factory
const createApiInstance = (baseURL: string): AxiosInstance => {
  const instance = axios.create({
    baseURL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor - add auth token and client ID
  instance.interceptors.request.use(
    (config) => {
      const { tokens } = useAuthStore.getState();
      if (tokens?.accessToken) {
        config.headers.Authorization = `Bearer ${tokens.accessToken}`;
      }
      // Add X-Client-ID header for multi-tenant support
      config.headers['X-Client-ID'] = DEFAULT_CLIENT_ID;
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor - handle token refresh
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
      
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        
        try {
          const { tokens, refreshAuth, logout } = useAuthStore.getState();
          if (tokens?.refreshToken) {
            await refreshAuth();
            const newTokens = useAuthStore.getState().tokens;
            if (newTokens?.accessToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
              return instance(originalRequest);
            }
          }
        } catch (refreshError) {
          useAuthStore.getState().logout();
          window.location.href = '/login';
        }
      }
      
      return Promise.reject(error);
    }
  );

  return instance;
};

// API instances
export const accountsApi = createApiInstance(API_URLS.accounts);
export const gisApi = createApiInstance(API_URLS.gis);
export const dbApi = createApiInstance(API_URLS.db);
export const aiApi = createApiInstance(API_URLS.ai);
export const eoProcessorApi = createApiInstance(API_URLS.eoProcessor);

// Generic error handler
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message || error.response?.data?.error;
    if (message) return message;
    
    switch (error.response?.status) {
      case 400:
        return 'Invalid request. Please check your input.';
      case 401:
        return 'Session expired. Please login again.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'The requested resource was not found.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return error.message || 'An unexpected error occurred.';
    }
  }
  return 'An unexpected error occurred.';
};
