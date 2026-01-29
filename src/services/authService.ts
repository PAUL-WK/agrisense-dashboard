import { accountsApi, handleApiError } from './api';
import { AuthResponse, LoginCredentials, User } from '@/types';

// API response wrapper from local backend
interface ApiResponseWrapper<T> {
  status: {
    code: number;
    message: string;
    description: string;
  };
  data: T;
}

// Raw auth response from backend
interface BackendAuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    roleName?: string;
    permissions?: string[];
    organization?: {
      id: string;
      name: string;
      type?: string;
    };
    organizationId?: string;
    organizationName?: string;
    isActive: boolean;
    isVerified: boolean;
    dateCreated: string;
  };
}

// Transform backend response to frontend format
function transformAuthResponse(backendData: BackendAuthResponse): AuthResponse {
  return {
    user: {
      id: backendData.user.id,
      email: backendData.user.email,
      firstName: backendData.user.firstName,
      lastName: backendData.user.lastName,
      phone: backendData.user.phoneNumber,
      role: (backendData.user.roleName as 'FARMER' | 'ADMIN' | 'AGRONOMIST' | 'MANAGER') || 'FARMER',
      organizationId: backendData.user.organizationId || backendData.user.organization?.id,
      organizationName: backendData.user.organizationName || backendData.user.organization?.name,
      createdAt: backendData.user.dateCreated,
      updatedAt: backendData.user.dateCreated,
    },
    tokens: {
      accessToken: backendData.accessToken,
      refreshToken: backendData.refreshToken,
      expiresIn: backendData.expiresIn,
    },
  };
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await accountsApi.post<ApiResponseWrapper<BackendAuthResponse>>('/v1/auth', credentials);
      return transformAuthResponse(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const response = await accountsApi.post<ApiResponseWrapper<BackendAuthResponse>>(
        `/v1/auth/refresh?refreshToken=${encodeURIComponent(refreshToken)}`
      );
      return transformAuthResponse(response.data.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async logout(): Promise<void> {
    // Local backend doesn't have a logout endpoint - just clear local state
    console.log('Logout - clearing local state');
  },

  async getCurrentUser(): Promise<User> {
    try {
      const response = await accountsApi.get<ApiResponseWrapper<BackendAuthResponse['user']>>('/v1/users/me');
      const userData = response.data.data;
      return {
        id: userData.id,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phoneNumber,
        role: (userData.roleName as 'FARMER' | 'ADMIN' | 'AGRONOMIST' | 'MANAGER') || 'FARMER',
        organizationId: userData.organizationId || userData.organization?.id,
        organizationName: userData.organizationName || userData.organization?.name,
        createdAt: userData.dateCreated,
        updatedAt: userData.dateCreated,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await accountsApi.put<ApiResponseWrapper<BackendAuthResponse['user']>>('/v1/users/me', data);
      const userData = response.data.data;
      return {
        id: userData.id,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phoneNumber,
        role: (userData.roleName as 'FARMER' | 'ADMIN' | 'AGRONOMIST' | 'MANAGER') || 'FARMER',
        organizationId: userData.organizationId || userData.organization?.id,
        organizationName: userData.organizationName || userData.organization?.name,
        createdAt: userData.dateCreated,
        updatedAt: userData.dateCreated,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await accountsApi.post('/v1/auth/password/reset', null, {
        params: { currentPassword, newPassword }
      });
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
