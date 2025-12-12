import { apiClient } from '../api-client';
import { ContingentWorker, ContingentTimesheet, ApiResponse, PaginationParams } from '../types';

export const contingentWorkforceApi = {
  // ==================== CONTINGENT WORKERS ====================
  createWorker: async (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    workerType?: string;
    companyName?: string;
    startDate: string;
    endDate?: string;
    status?: string;
    hourlyRate?: number;
    currency?: string;
    departmentId?: string;
    designationId?: string;
    projectId?: string;
    notes?: string;
  }): Promise<ContingentWorker> => {
    const response = await apiClient.post<ApiResponse<ContingentWorker>>('/contingent-workforce/workers', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getWorkers: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    workerType?: string;
    departmentId?: string;
  }): Promise<{ workers: ContingentWorker[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<ContingentWorker[]>>('/contingent-workforce/workers', { params });
    return {
      workers: response.data || [],
      pagination: response.pagination,
    };
  },

  getWorkerById: async (id: string): Promise<ContingentWorker> => {
    const response = await apiClient.get<ApiResponse<ContingentWorker>>(`/contingent-workforce/workers/${id}`);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  updateWorker: async (id: string, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    workerType?: string;
    companyName?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
    hourlyRate?: number;
    currency?: string;
    departmentId?: string;
    designationId?: string;
    projectId?: string;
    notes?: string;
  }): Promise<ContingentWorker> => {
    const response = await apiClient.put<ApiResponse<ContingentWorker>>(`/contingent-workforce/workers/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deleteWorker: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/contingent-workforce/workers/${id}`);
  },

  // ==================== CONTINGENT TIMESHEETS ====================
  createTimesheet: async (data: {
    workerId: string;
    weekStartDate: string;
    weekEndDate: string;
    totalHours: number;
    status?: string;
    notes?: string;
  }): Promise<ContingentTimesheet> => {
    const response = await apiClient.post<ApiResponse<ContingentTimesheet>>('/contingent-workforce/timesheets', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getTimesheets: async (params?: PaginationParams & {
    workerId?: string;
    status?: string;
    weekStartDateFrom?: string;
    weekStartDateTo?: string;
  }): Promise<{ timesheets: ContingentTimesheet[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<ContingentTimesheet[]>>('/contingent-workforce/timesheets', { params });
    return {
      timesheets: response.data || [],
      pagination: response.pagination,
    };
  },

  getTimesheetById: async (id: string): Promise<ContingentTimesheet> => {
    const response = await apiClient.get<ApiResponse<ContingentTimesheet>>(`/contingent-workforce/timesheets/${id}`);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  updateTimesheet: async (id: string, data: {
    weekStartDate?: string;
    weekEndDate?: string;
    totalHours?: number;
    status?: string;
    notes?: string;
  }): Promise<ContingentTimesheet> => {
    const response = await apiClient.put<ApiResponse<ContingentTimesheet>>(`/contingent-workforce/timesheets/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deleteTimesheet: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/contingent-workforce/timesheets/${id}`);
  },
};

