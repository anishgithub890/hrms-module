import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { SuccessionPlan, DevelopmentPlan } from '../types';

export type { SuccessionPlan, DevelopmentPlan };

export const successionDevelopmentApi = {
  // Succession Plans
  getSuccessionPlans: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    positionId?: string;
    employeeId?: string;
  }) => {
    return apiClient.get<ApiResponse<SuccessionPlan[]>>('/extended-hrms/succession-plans', params);
  },
  getSuccessionPlan: async (id: string) => {
    return apiClient.get<ApiResponse<SuccessionPlan>>(`/extended-hrms/succession-plans/${id}`);
  },
  createSuccessionPlan: async (data: Partial<SuccessionPlan>) => {
    return apiClient.post<ApiResponse<SuccessionPlan>>('/extended-hrms/succession-plans', data);
  },
  updateSuccessionPlan: async (id: string, data: Partial<SuccessionPlan>) => {
    return apiClient.put<ApiResponse<SuccessionPlan>>(`/extended-hrms/succession-plans/${id}`, data);
  },
  deleteSuccessionPlan: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/extended-hrms/succession-plans/${id}`);
  },
  // Development Plans
  getDevelopmentPlans: async (params?: PaginationParams & {
    employeeId?: string;
    status?: string;
    type?: string;
    successionPlanId?: string;
  }) => {
    return apiClient.get<ApiResponse<DevelopmentPlan[]>>('/extended-hrms/development-plans', params);
  },
  getDevelopmentPlan: async (id: string) => {
    return apiClient.get<ApiResponse<DevelopmentPlan>>(`/extended-hrms/development-plans/${id}`);
  },
  createDevelopmentPlan: async (data: Partial<DevelopmentPlan>) => {
    return apiClient.post<ApiResponse<DevelopmentPlan>>('/extended-hrms/development-plans', data);
  },
  updateDevelopmentPlan: async (id: string, data: Partial<DevelopmentPlan>) => {
    return apiClient.put<ApiResponse<DevelopmentPlan>>(`/extended-hrms/development-plans/${id}`, data);
  },
  deleteDevelopmentPlan: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/extended-hrms/development-plans/${id}`);
  },
};

