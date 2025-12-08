import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { OffboardingPlan, OffboardingInstance } from '../types';

export type { OffboardingPlan, OffboardingInstance };

export const offboardingApi = {
  // Offboarding Plans
  getOffboardingPlans: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
  }) => {
    return apiClient.get<ApiResponse<OffboardingPlan[]>>('/advanced-hrms/offboarding-plans', params);
  },
  getOffboardingPlan: async (id: string) => {
    return apiClient.get<ApiResponse<OffboardingPlan>>(`/advanced-hrms/offboarding-plans/${id}`);
  },
  createOffboardingPlan: async (data: Partial<OffboardingPlan>) => {
    return apiClient.post<ApiResponse<OffboardingPlan>>('/advanced-hrms/offboarding-plans', data);
  },
  updateOffboardingPlan: async (id: string, data: Partial<OffboardingPlan>) => {
    return apiClient.put<ApiResponse<OffboardingPlan>>(`/advanced-hrms/offboarding-plans/${id}`, data);
  },
  deleteOffboardingPlan: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/offboarding-plans/${id}`);
  },
  // Offboarding Instances
  getOffboardingInstances: async (params?: PaginationParams & {
    employeeId?: string;
    planId?: string;
    status?: string;
  }) => {
    return apiClient.get<ApiResponse<OffboardingInstance[]>>('/advanced-hrms/offboarding-instances', params);
  },
  getOffboardingInstance: async (id: string) => {
    return apiClient.get<ApiResponse<OffboardingInstance>>(`/advanced-hrms/offboarding-instances/${id}`);
  },
  createOffboardingInstance: async (data: Partial<OffboardingInstance>) => {
    return apiClient.post<ApiResponse<OffboardingInstance>>('/advanced-hrms/offboarding-instances', data);
  },
  updateOffboardingInstance: async (id: string, data: Partial<OffboardingInstance>) => {
    return apiClient.put<ApiResponse<OffboardingInstance>>(`/advanced-hrms/offboarding-instances/${id}`, data);
  },
  deleteOffboardingInstance: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/offboarding-instances/${id}`);
  },
};

