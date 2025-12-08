import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { SalesProcess, SalesProcessStage } from '../types';

export type { SalesProcess, SalesProcessStage };

export const salesProcessApi = {
  // Sales Processes
  getSalesProcesses: async (params?: PaginationParams & {
    search?: string;
    entityType?: string;
    isActive?: boolean;
    isDefault?: boolean;
  }) => {
    return apiClient.get<ApiResponse<SalesProcess[]>>('/sales-processes', params);
  },
  getSalesProcess: async (id: string) => {
    return apiClient.get<ApiResponse<SalesProcess>>(`/sales-processes/${id}`);
  },
  createSalesProcess: async (data: Partial<SalesProcess>) => {
    return apiClient.post<ApiResponse<SalesProcess>>('/sales-processes', data);
  },
  updateSalesProcess: async (id: string, data: Partial<SalesProcess>) => {
    return apiClient.put<ApiResponse<SalesProcess>>(`/sales-processes/${id}`, data);
  },
  deleteSalesProcess: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/sales-processes/${id}`);
  },
  // Sales Process Stages
  getSalesProcessStages: async (processId: string) => {
    return apiClient.get<ApiResponse<SalesProcessStage[]>>(`/sales-processes/${processId}/stages`);
  },
  getSalesProcessStage: async (id: string) => {
    return apiClient.get<ApiResponse<SalesProcessStage>>(`/sales-processes/stages/${id}`);
  },
  createSalesProcessStage: async (processId: string, data: Partial<SalesProcessStage>) => {
    return apiClient.post<ApiResponse<SalesProcessStage>>(`/sales-processes/${processId}/stages`, data);
  },
  updateSalesProcessStage: async (id: string, data: Partial<SalesProcessStage>) => {
    return apiClient.put<ApiResponse<SalesProcessStage>>(`/sales-processes/stages/${id}`, data);
  },
  deleteSalesProcessStage: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/sales-processes/stages/${id}`);
  },
};

