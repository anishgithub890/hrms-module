import { apiClient } from '../api-client';
import { ApiResponse, User } from '../types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export const authApi = {
  login: async (credentials: LoginCredentials & { twoFactorCode?: string }): Promise<AuthResponse | { requiresTwoFactor: boolean; userId: string }> => {
    const response = await apiClient.post<ApiResponse<AuthResponse | { requiresTwoFactor: boolean; userId: string }>>('/auth/login', credentials);
    return response.data!;
  },
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },
  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>('/auth/me');
    return response.data!;
  },
  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/refresh', {
      refreshToken,
    });
    return response.data!;
  },
  updateProfile: async (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    password?: string;
    currentPassword?: string;
  }): Promise<User> => {
    const response = await apiClient.put<ApiResponse<User>>('/auth/profile', data);
    return response.data!;
  },
};

