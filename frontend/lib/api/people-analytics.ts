import { apiClient } from '../api-client';
import { PeopleAnalyticsReport, ApiResponse, PaginationParams } from '../types';

export const peopleAnalyticsApi = {
  // ==================== REPORTS ====================
  createReport: async (data: {
    name: string;
    type: string;
    description?: string;
    filters?: any;
    metrics?: any;
    data?: any;
    chartConfig?: any;
    isPublic?: boolean;
  }): Promise<PeopleAnalyticsReport> => {
    const response = await apiClient.post<ApiResponse<PeopleAnalyticsReport>>('/people-analytics/reports', data);
    if (!response.data) throw new Error('Failed to create report');
    return response.data;
  },

  getReports: async (params?: PaginationParams & {
    search?: string;
    type?: string;
    isPublic?: boolean;
  }): Promise<{ reports: PeopleAnalyticsReport[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<PeopleAnalyticsReport[]>>('/people-analytics/reports', { params });
    return {
      reports: response.data || [],
      pagination: response.pagination,
    };
  },

  getReportById: async (id: string): Promise<PeopleAnalyticsReport> => {
    const response = await apiClient.get<ApiResponse<PeopleAnalyticsReport>>(`/people-analytics/reports/${id}`);
    if (!response.data) throw new Error('Report not found');
    return response.data;
  },

  updateReport: async (id: string, data: {
    name?: string;
    type?: string;
    description?: string;
    filters?: any;
    metrics?: any;
    data?: any;
    chartConfig?: any;
    isPublic?: boolean;
  }): Promise<PeopleAnalyticsReport> => {
    const response = await apiClient.put<ApiResponse<PeopleAnalyticsReport>>(`/people-analytics/reports/${id}`, data);
    if (!response.data) throw new Error('Failed to update report');
    return response.data;
  },

  deleteReport: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/people-analytics/reports/${id}`);
  },
};

