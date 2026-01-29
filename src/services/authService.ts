import { accountsApi, handleApiError } from './api';
import { AuthResponse, LoginCredentials, User } from '@/types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await accountsApi.post<AuthResponse>('/api/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const response = await accountsApi.post<AuthResponse>('/api/auth/refresh', {
        refreshToken,
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async logout(): Promise<void> {
    try {
      await accountsApi.post('/api/auth/logout');
    } catch (error) {
      // Ignore logout errors - we'll clear local state anyway
      console.error('Logout error:', error);
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const response = await accountsApi.get<User>('/api/auth/me');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await accountsApi.put<User>('/api/auth/profile', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await accountsApi.post('/api/auth/change-password', {
        currentPassword,
        newPassword,
      });
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
