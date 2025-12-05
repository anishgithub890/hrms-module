import { apiClient } from '../api-client';
import { ApiResponse, Company, PaginationParams, FilterParams } from '../types';

export const companyApi = {
  getAllCompanies: async (params?: PaginationParams & FilterParams) => {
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
  activateCompany: async (id: string) => {
    return apiClient.post<ApiResponse<Company>>(`/company/${id}/activate`);
  },
  deactivateCompany: async (id: string) => {
    return apiClient.post<ApiResponse<Company>>(`/company/${id}/deactivate`);
  },
  restoreCompany: async (id: string) => {
    return apiClient.post<ApiResponse<Company>>(`/company/${id}/restore`);
  },
  permanentlyDeleteCompany: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/company/${id}/permanent`);
  },
  getDeletedCompanies: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Company[]>>('/company', { ...params, deleted: true });
  },
};

