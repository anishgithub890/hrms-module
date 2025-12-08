import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { Partner, PartnerProgram, PartnerReferral } from '../types';

export type { Partner, PartnerProgram, PartnerReferral };

export const partnerApi = {
  getPartners: async (params?: PaginationParams & {
    search?: string;
    type?: string;
    status?: string;
    tier?: string;
  }) => {
    return apiClient.get<ApiResponse<Partner[]>>('/territory-partner/partners', params);
  },
  getPartner: async (id: string) => {
    return apiClient.get<ApiResponse<Partner>>(`/territory-partner/partners/${id}`);
  },
  createPartner: async (data: Partial<Partner>) => {
    return apiClient.post<ApiResponse<Partner>>('/territory-partner/partners', data);
  },
  updatePartner: async (id: string, data: Partial<Partner>) => {
    return apiClient.put<ApiResponse<Partner>>(`/territory-partner/partners/${id}`, data);
  },
  deletePartner: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/territory-partner/partners/${id}`);
  },
  getPartnerPrograms: async (params?: PaginationParams & {
    search?: string;
    type?: string;
    isActive?: boolean;
  }) => {
    return apiClient.get<ApiResponse<PartnerProgram[]>>('/territory-partner/partner-programs', params);
  },
  getPartnerProgram: async (id: string) => {
    return apiClient.get<ApiResponse<PartnerProgram>>(`/territory-partner/partner-programs/${id}`);
  },
  createPartnerProgram: async (data: Partial<PartnerProgram>) => {
    return apiClient.post<ApiResponse<PartnerProgram>>('/territory-partner/partner-programs', data);
  },
  updatePartnerProgram: async (id: string, data: Partial<PartnerProgram>) => {
    return apiClient.put<ApiResponse<PartnerProgram>>(`/territory-partner/partner-programs/${id}`, data);
  },
  deletePartnerProgram: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/territory-partner/partner-programs/${id}`);
  },
};

