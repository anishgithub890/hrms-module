import { apiClient } from '../api-client';
import { ApiResponse, LoginCredentials, RegisterData, AuthResponse, User, Role } from '../types';

export const authApi = {
  login: async (credentials: LoginCredentials & { twoFactorCode?: string }): Promise<AuthResponse | { requiresTwoFactor: boolean; userId: string }> => {
    const response = await apiClient.post<ApiResponse<AuthResponse | { requiresTwoFactor: boolean; userId: string }>>('/auth/login', credentials);
    return response.data!;
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data!;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  getCurrentUser: async (): Promise<AuthResponse['user']> => {
    const response = await apiClient.get<ApiResponse<AuthResponse['user']>>('/auth/me');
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
  }): Promise<AuthResponse['user']> => {
    const response = await apiClient.put<ApiResponse<AuthResponse['user']>>('/auth/profile', data);
    return response.data!;
  },

  getCompanyUsers: async (params?: { page?: number; limit?: number }): Promise<ApiResponse<User[]>> => {
    return apiClient.get<ApiResponse<User[]>>('/auth/company-users', params);
  },

  getCompanyRoles: async (): Promise<ApiResponse<Role[]>> => {
    return apiClient.get<ApiResponse<Role[]>>('/auth/company-roles');
  },

  createUser: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    roleId: string;
  }): Promise<ApiResponse<User>> => {
    return apiClient.post<ApiResponse<User>>('/auth/users', data);
  },

  updateUserStatus: async (userId: string, isActive: boolean): Promise<ApiResponse<User>> => {
    return apiClient.put<ApiResponse<User>>(`/auth/users/${userId}/status`, { isActive });
  },
};

