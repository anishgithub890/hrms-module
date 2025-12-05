import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams, FilterParams } from '../types';

export interface SystemStats {
  totalCompanies: number;
  activeCompanies: number;
  totalUsers: number;
  activeUsers: number;
  totalApiKeys: number;
  activeApiKeys: number;
  companiesThisMonth: number;
  usersThisMonth: number;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  isActive: boolean;
  isSuperAdmin: boolean;
  isCompanyAdmin: boolean;
  companyId: string;
  roleId: string;
  company?: {
    id: string;
    name: string;
    slug: string;
  };
  role?: {
    id: string;
    name: string;
    slug: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  slug: string;
  description?: string;
  companyId: string;
  isSystem: boolean;
  company?: {
    id: string;
    name: string;
    slug: string;
  };
  _count?: {
    users: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  name: string;
  slug: string;
  module: string;
  description?: string;
  _count?: {
    rolePermissions: number;
    userPermissions: number;
    companyAdminPermissions: number;
  };
  createdAt: string;
}

export const superAdminApi = {
  getSystemStats: async () => {
    return apiClient.get<ApiResponse<SystemStats>>('/super-admin/stats');
  },
  getAllUsers: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<User[]>>('/super-admin/users', params);
  },
  getUser: async (id: string) => {
    return apiClient.get<ApiResponse<User>>(`/super-admin/users/${id}`);
  },
  createUser: async (data: Partial<User> & { password: string }) => {
    return apiClient.post<ApiResponse<User>>('/super-admin/users', data);
  },
  updateUser: async (id: string, data: Partial<User>) => {
    return apiClient.put<ApiResponse<User>>(`/super-admin/users/${id}`, data);
  },
  deleteUser: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/super-admin/users/${id}`);
  },
  getAllRoles: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Role[]>>('/super-admin/roles', params);
  },
  getAllPermissions: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Permission[]>>('/super-admin/permissions', params);
  },
  getCompanyRoles: async (companyId: string) => {
    return apiClient.get<ApiResponse<Role[]>>('/super-admin/company-roles', { companyId });
  },
};

