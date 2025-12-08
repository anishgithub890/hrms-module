import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { CompensationPlan, CompensationAllocation } from '../types';

export type { CompensationPlan, CompensationAllocation };

export const compensationApi = {
  // Compensation Plans
  getCompensationPlans: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    type?: string;
  }) => {
    return apiClient.get<ApiResponse<CompensationPlan[]>>('/extended-hrms/compensation-plans', params);
  },
  getCompensationPlan: async (id: string) => {
    return apiClient.get<ApiResponse<CompensationPlan>>(`/extended-hrms/compensation-plans/${id}`);
  },
  createCompensationPlan: async (data: Partial<CompensationPlan>) => {
    return apiClient.post<ApiResponse<CompensationPlan>>('/extended-hrms/compensation-plans', data);
  },
  updateCompensationPlan: async (id: string, data: Partial<CompensationPlan>) => {
    return apiClient.put<ApiResponse<CompensationPlan>>(`/extended-hrms/compensation-plans/${id}`, data);
  },
  deleteCompensationPlan: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/extended-hrms/compensation-plans/${id}`);
  },
  // Compensation Allocations
  getCompensationAllocations: async (params?: PaginationParams & {
    planId?: string;
    employeeId?: string;
    status?: string;
  }) => {
    return apiClient.get<ApiResponse<CompensationAllocation[]>>('/extended-hrms/compensation-allocations', params);
  },
  getCompensationAllocation: async (id: string) => {
    return apiClient.get<ApiResponse<CompensationAllocation>>(`/extended-hrms/compensation-allocations/${id}`);
  },
  createCompensationAllocation: async (data: Partial<CompensationAllocation>) => {
    return apiClient.post<ApiResponse<CompensationAllocation>>('/extended-hrms/compensation-allocations', data);
  },
  updateCompensationAllocation: async (id: string, data: Partial<CompensationAllocation>) => {
    return apiClient.put<ApiResponse<CompensationAllocation>>(`/extended-hrms/compensation-allocations/${id}`, data);
  },
  deleteCompensationAllocation: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/extended-hrms/compensation-allocations/${id}`);
  },
};

