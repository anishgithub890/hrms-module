import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams, FilterParams } from '../types';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  category: string;
  priority: string;
  isGlobal: boolean;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  targetCompanyId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  company?: {
    id: string;
    name: string;
  };
}

export const notificationApi = {
  getAllNotifications: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Notification[]>>('/notifications', params);
  },
  createNotification: async (data: {
    title: string;
    message: string;
    type?: string;
    category?: string;
    priority?: string;
    isGlobal?: boolean;
    startDate?: string;
    endDate?: string;
    targetCompanyId?: string;
  }) => {
    return apiClient.post<ApiResponse<Notification>>('/notifications', data);
  },
  updateNotification: async (id: string, data: Partial<Notification>) => {
    return apiClient.put<ApiResponse<Notification>>(`/notifications/${id}`, data);
  },
  deleteNotification: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/notifications/${id}`);
  },
};

