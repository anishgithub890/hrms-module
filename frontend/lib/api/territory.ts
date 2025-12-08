import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { Territory, TerritoryAssignment } from '../types';

export type { Territory, TerritoryAssignment };

export const territoryApi = {
  getTerritories: async (params?: PaginationParams & {
    search?: string;
    type?: string;
    isActive?: boolean;
    parentId?: string;
  }) => {
    return apiClient.get<ApiResponse<Territory[]>>('/territory-partner/territories', params);
  },
  getTerritory: async (id: string) => {
    return apiClient.get<ApiResponse<Territory>>(`/territory-partner/territories/${id}`);
  },
  createTerritory: async (data: Partial<Territory>) => {
    return apiClient.post<ApiResponse<Territory>>('/territory-partner/territories', data);
  },
  updateTerritory: async (id: string, data: Partial<Territory>) => {
    return apiClient.put<ApiResponse<Territory>>(`/territory-partner/territories/${id}`, data);
  },
  deleteTerritory: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/territory-partner/territories/${id}`);
  },
  assignTerritory: async (data: Partial<TerritoryAssignment>) => {
    return apiClient.post<ApiResponse<TerritoryAssignment>>('/territory-partner/territories/assign', data);
  },
};

