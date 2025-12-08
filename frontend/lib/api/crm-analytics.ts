import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { CrmReport, CrmDashboard, CrmDashboardWidget } from '../types';

export type { CrmReport, CrmDashboard, CrmDashboardWidget };

export const crmAnalyticsApi = {
  // CRM Reports
  getCrmReports: async (params?: PaginationParams & {
    search?: string;
    type?: string;
    isPublic?: boolean;
  }) => {
    return apiClient.get<ApiResponse<CrmReport[]>>('/crm-analytics/reports', params);
  },
  getCrmReport: async (id: string) => {
    return apiClient.get<ApiResponse<CrmReport>>(`/crm-analytics/reports/${id}`);
  },
  createCrmReport: async (data: Partial<CrmReport>) => {
    return apiClient.post<ApiResponse<CrmReport>>('/crm-analytics/reports', data);
  },
  updateCrmReport: async (id: string, data: Partial<CrmReport>) => {
    return apiClient.put<ApiResponse<CrmReport>>(`/crm-analytics/reports/${id}`, data);
  },
  deleteCrmReport: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm-analytics/reports/${id}`);
  },
  // CRM Dashboards
  getCrmDashboards: async (params?: PaginationParams & {
    search?: string;
    isPublic?: boolean;
    isDefault?: boolean;
  }) => {
    return apiClient.get<ApiResponse<CrmDashboard[]>>('/crm-analytics/dashboards', params);
  },
  getCrmDashboard: async (id: string) => {
    return apiClient.get<ApiResponse<CrmDashboard>>(`/crm-analytics/dashboards/${id}`);
  },
  createCrmDashboard: async (data: Partial<CrmDashboard>) => {
    return apiClient.post<ApiResponse<CrmDashboard>>('/crm-analytics/dashboards', data);
  },
  updateCrmDashboard: async (id: string, data: Partial<CrmDashboard>) => {
    return apiClient.put<ApiResponse<CrmDashboard>>(`/crm-analytics/dashboards/${id}`, data);
  },
  deleteCrmDashboard: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm-analytics/dashboards/${id}`);
  },
  // CRM Dashboard Widgets
  getCrmDashboardWidgets: async (dashboardId: string) => {
    return apiClient.get<ApiResponse<CrmDashboardWidget[]>>(`/crm-analytics/dashboards/${dashboardId}/widgets`);
  },
  getCrmDashboardWidget: async (id: string) => {
    return apiClient.get<ApiResponse<CrmDashboardWidget>>(`/crm-analytics/widgets/${id}`);
  },
  createCrmDashboardWidget: async (dashboardId: string, data: Partial<CrmDashboardWidget>) => {
    return apiClient.post<ApiResponse<CrmDashboardWidget>>(`/crm-analytics/dashboards/${dashboardId}/widgets`, data);
  },
  updateCrmDashboardWidget: async (id: string, data: Partial<CrmDashboardWidget>) => {
    return apiClient.put<ApiResponse<CrmDashboardWidget>>(`/crm-analytics/widgets/${id}`, data);
  },
  deleteCrmDashboardWidget: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm-analytics/widgets/${id}`);
  },
};

