import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { PartnerReferral } from '../types';

export type { PartnerReferral };

export const partnerReferralApi = {
  getPartnerReferrals: async (params?: PaginationParams & {
    partnerId?: string;
    status?: string;
    referralType?: string;
  }) => {
    return apiClient.get<ApiResponse<PartnerReferral[]>>('/partner-referrals', params);
  },
  getPartnerReferral: async (id: string) => {
    return apiClient.get<ApiResponse<PartnerReferral>>(`/partner-referrals/${id}`);
  },
  createPartnerReferral: async (data: Partial<PartnerReferral>) => {
    return apiClient.post<ApiResponse<PartnerReferral>>('/partner-referrals', data);
  },
  updatePartnerReferral: async (id: string, data: Partial<PartnerReferral>) => {
    return apiClient.put<ApiResponse<PartnerReferral>>(`/partner-referrals/${id}`, data);
  },
  deletePartnerReferral: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/partner-referrals/${id}`);
  },
};

