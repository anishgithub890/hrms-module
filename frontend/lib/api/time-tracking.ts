import { apiClient } from '../api-client';
import { TimeTracking, ApiResponse, PaginationParams } from '../types';

export const timeTrackingApi = {
  // Create time tracking record
  create: async (data: {
    employeeId: string;
    projectId?: string;
    taskId?: string;
    date: string;
    startTime: string;
    endTime?: string;
    duration?: number;
    breakDuration?: number;
    description?: string;
    billable?: boolean;
    approved?: boolean;
  }): Promise<TimeTracking> => {
    const response = await apiClient.post<ApiResponse<TimeTracking>>('/advanced-hrms/time-tracking', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  // Get all time tracking records
  getAll: async (params?: PaginationParams & {
    employeeId?: string;
    projectId?: string;
    approved?: boolean;
    billable?: boolean;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<{ timeTrackings: TimeTracking[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<TimeTracking[]>>('/advanced-hrms/time-tracking', { params });
    return {
      timeTrackings: response.data || [],
      pagination: response.pagination,
    };
  },

  // Get time tracking record by ID
  getById: async (id: string): Promise<TimeTracking> => {
    const response = await apiClient.get<ApiResponse<TimeTracking>>(`/advanced-hrms/time-tracking/${id}`);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  // Update time tracking record
  update: async (id: string, data: {
    projectId?: string;
    taskId?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    duration?: number;
    breakDuration?: number;
    description?: string;
    billable?: boolean;
    approved?: boolean;
  }): Promise<TimeTracking> => {
    const response = await apiClient.put<ApiResponse<TimeTracking>>(`/advanced-hrms/time-tracking/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  // Delete time tracking record
  delete: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/advanced-hrms/time-tracking/${id}`);
  },
};

