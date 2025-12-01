import { apiClient } from '../api-client';
import { ApiResponse, Dashboard, DashboardWidget } from '../types';

export const dashboardApi = {
  // Dashboard CRUD
  getDashboards: async () => {
    return apiClient.get<ApiResponse<Dashboard[]>>('/dashboards');
  },

  getTemplates: async () => {
    return apiClient.get<ApiResponse<Dashboard[]>>('/dashboards/templates');
  },

  getDefaultDashboard: async () => {
    return apiClient.get<ApiResponse<Dashboard>>('/dashboards/default');
  },

  getDashboardById: async (id: string) => {
    return apiClient.get<ApiResponse<Dashboard>>(`/dashboards/${id}`);
  },

  createDashboard: async (data: Partial<Dashboard>) => {
    return apiClient.post<ApiResponse<Dashboard>>('/dashboards', data);
  },

  createTemplate: async (data: Partial<Dashboard>) => {
    return apiClient.post<ApiResponse<Dashboard>>('/dashboards/templates', data);
  },

  updateDashboard: async (id: string, data: Partial<Dashboard>) => {
    return apiClient.put<ApiResponse<Dashboard>>(`/dashboards/${id}`, data);
  },

  deleteDashboard: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/dashboards/${id}`);
  },

  setDefaultDashboard: async (id: string) => {
    return apiClient.post<ApiResponse<Dashboard>>(`/dashboards/${id}/set-default`, {});
  },

  selectTemplate: async (templateId: string) => {
    return apiClient.post<ApiResponse<Dashboard>>(`/dashboards/templates/${templateId}/select`, {});
  },

  updateDashboardLayout: async (id: string, layout: any) => {
    return apiClient.put<ApiResponse<Dashboard>>(`/dashboards/${id}/layout`, { layout });
  },

  // Widget CRUD
  addWidget: async (dashboardId: string, data: Partial<DashboardWidget>) => {
    return apiClient.post<ApiResponse<DashboardWidget>>(`/dashboards/${dashboardId}/widgets`, data);
  },

  updateWidget: async (id: string, data: Partial<DashboardWidget>) => {
    return apiClient.put<ApiResponse<DashboardWidget>>(`/dashboards/widgets/${id}`, data);
  },

  deleteWidget: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/dashboards/widgets/${id}`);
  },

  updateWidgetLayout: async (dashboardId: string, widgets: Array<{ id: string; position?: any; size?: any }>) => {
    return apiClient.put<ApiResponse<Dashboard>>(`/dashboards/${dashboardId}/widgets/layout`, { widgets });
  },

  // Stats
  getStats: async () => {
    return apiClient.get<ApiResponse<{
      leadsCount: number;
      contactsCount: number;
      dealsCount: number;
      employeesCount: number;
      activeDealsValue: number;
    }>>('/dashboards/stats');
  },

  // Widget Data
  getWidgetData: async (widgetId: string) => {
    return apiClient.get<ApiResponse<any>>(`/dashboards/widgets/${widgetId}/data`);
  },

  // Available Widgets from Templates
  getAvailableWidgets: async () => {
    return apiClient.get<ApiResponse<DashboardWidget[]>>('/dashboards/widgets/available');
  },

  // Add Widget from Template
  addWidgetFromTemplate: async (dashboardId: string, templateWidgetId: string, position?: any, size?: any) => {
    return apiClient.post<ApiResponse<DashboardWidget>>(`/dashboards/${dashboardId}/widgets/from-template`, {
      templateWidgetId,
      position,
      size,
    });
  },
};

