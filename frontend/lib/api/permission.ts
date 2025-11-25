import { apiClient } from '../api-client';
import { ApiResponse } from '../types';

export interface Permission {
  id: string;
  name: string;
  slug: string;
  module: string;
  description?: string;
  createdAt: string;
}

export interface UserWithPermissions {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userPermissions: Array<{
    permission: Permission;
  }>;
  role: {
    id: string;
    name: string;
    slug: string;
    permissions: Array<{
      permission: Permission;
    }>;
  };
}

export const permissionApi = {
  getPermissions: async (): Promise<ApiResponse<Permission[]>> => {
    return apiClient.get<ApiResponse<Permission[]>>('/permissions');
  },

  getUserPermissions: async (userId: string): Promise<ApiResponse<Permission[]>> => {
    return apiClient.get<ApiResponse<Permission[]>>(`/permissions/users/${userId}`);
  },

  getUserWithPermissions: async (userId: string): Promise<ApiResponse<UserWithPermissions>> => {
    return apiClient.get<ApiResponse<UserWithPermissions>>(`/permissions/users/${userId}/details`);
  },

  updateUserPermissions: async (userId: string, permissionIds: string[]): Promise<ApiResponse<Permission[]>> => {
    return apiClient.put<ApiResponse<Permission[]>>(`/permissions/users/${userId}`, { permissionIds });
  },
};

