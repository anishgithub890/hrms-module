import { apiClient } from '../api-client';
import { ApiResponse, Company, PaginationParams, FilterParams } from '../types';

export const companyApi = {
  // Super Admin: Get all companies
  getCompanies: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Company[]>>('/company', params);
  },
  getCompany: async (id: string) => {
    return apiClient.get<ApiResponse<Company>>(`/company/${id}`);
  },
  createCompany: async (data: Partial<Company>) => {
    return apiClient.post<ApiResponse<Company>>('/company', data);
  },
  updateCompany: async (id: string, data: Partial<Company>) => {
    return apiClient.put<ApiResponse<Company>>(`/company/${id}`, data);
  },
  deleteCompany: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/company/${id}`);
  },

  // Company Admin: Get own company
  getMyCompany: async () => {
    return apiClient.get<ApiResponse<Company>>('/company/me/company');
  },
  updateMyCompany: async (data: Partial<Company>) => {
    return apiClient.put<ApiResponse<Company>>('/company/me/company', data);
  },

  // Edit Log Settings
  enableEditLog: async () => {
    return apiClient.post<ApiResponse<Company>>('/company/edit-log/enable');
  },
  disableEditLog: async () => {
    return apiClient.post<ApiResponse<Company>>('/company/edit-log/disable');
  },
  getEditLogStatus: async () => {
    return apiClient.get<ApiResponse<{ editLogEnabled: boolean }>>('/company/edit-log/status');
  },

  // Employee-User Linking Settings
  enableEmployeeUserLinking: async () => {
    return apiClient.post<ApiResponse<Company>>('/company/employee-user-linking/enable');
  },
  disableEmployeeUserLinking: async () => {
    return apiClient.post<ApiResponse<Company>>('/company/employee-user-linking/disable');
  },
  getEmployeeUserLinkingStatus: async () => {
    return apiClient.get<ApiResponse<{ employeeUserLinkingEnabled: boolean }>>('/company/employee-user-linking/status');
  },
};

