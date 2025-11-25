import { apiClient } from '../api-client';
import { ApiResponse, Role } from '../types';

export interface Permission {
  id: string;
  name: string;
  slug: string;
  module: string;
  description?: string;
}

export interface RoleWithDetails extends Role {
  _count?: {
    users: number;
    permissions: number;
  };
  permissions?: Array<{
    permission: Permission;
  }>;
}

export const roleApi = {
  getRoles: async (): Promise<ApiResponse<RoleWithDetails[]>> => {
    return apiClient.get<ApiResponse<RoleWithDetails[]>>('/roles');
  },

  getRole: async (id: string): Promise<ApiResponse<RoleWithDetails>> => {
    return apiClient.get<ApiResponse<RoleWithDetails>>(`/roles/${id}`);
  },

  createRole: async (data: {
    name: string;
    slug?: string;
    description?: string;
    permissionIds?: string[];
  }): Promise<ApiResponse<RoleWithDetails>> => {
    return apiClient.post<ApiResponse<RoleWithDetails>>('/roles', data);
  },

  updateRole: async (id: string, data: {
    name?: string;
    slug?: string;
    description?: string;
    permissionIds?: string[];
  }): Promise<ApiResponse<RoleWithDetails>> => {
    return apiClient.put<ApiResponse<RoleWithDetails>>(`/roles/${id}`, data);
  },

  deleteRole: async (id: string): Promise<ApiResponse> => {
    return apiClient.delete<ApiResponse>(`/roles/${id}`);
  },

  getPermissions: async (): Promise<ApiResponse<Permission[]>> => {
    return apiClient.get<ApiResponse<Permission[]>>('/roles/permissions');
  },
};

