import { apiClient } from '../api-client';
import { ServiceRequest, ApiResponse, PaginationParams } from '../types';

export const serviceCenterApi = {
  createRequest: async (data: {
    ticketNumber: string;
    title: string;
    description?: string;
    category: string;
    priority?: string;
    status?: string;
    employeeId?: string;
    assignedToId?: string;
    attachments?: any;
  }): Promise<ServiceRequest> => {
    const response = await apiClient.post<ApiResponse<ServiceRequest>>('/extended-hrms/service-requests', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getRequests: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    category?: string;
    priority?: string;
    employeeId?: string;
    assignedToId?: string;
  }): Promise<{ requests: ServiceRequest[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<ServiceRequest[]>>('/extended-hrms/service-requests', { params });
    return {
      requests: response.data || [],
      pagination: response.pagination,
    };
  },

  getRequestById: async (id: string): Promise<ServiceRequest> => {
    const response = await apiClient.get<ApiResponse<ServiceRequest>>(`/extended-hrms/service-requests/${id}`);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  updateRequest: async (id: string, data: {
    title?: string;
    description?: string;
    category?: string;
    priority?: string;
    status?: string;
    assignedToId?: string;
    resolution?: string;
    rating?: number;
    feedback?: string;
  }): Promise<ServiceRequest> => {
    const response = await apiClient.put<ApiResponse<ServiceRequest>>(`/extended-hrms/service-requests/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  addComment: async (requestId: string, data: {
    comment: string;
    isInternal?: boolean;
  }): Promise<any> => {
    const response = await apiClient.post<ApiResponse>(`/extended-hrms/service-requests/${requestId}/comments`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },
};

