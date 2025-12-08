import { apiClient } from '../api-client';
import { ApiResponse, Campaign, CampaignMember, PaginationParams, FilterParams } from '../types';

export const campaignApi = {
  // Campaigns
  getCampaigns: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Campaign[]>>('/campaigns', params);
  },
  getCampaign: async (id: string) => {
    return apiClient.get<ApiResponse<Campaign>>(`/campaigns/${id}`);
  },
  createCampaign: async (data: Partial<Campaign>) => {
    return apiClient.post<ApiResponse<Campaign>>('/campaigns', data);
  },
  updateCampaign: async (id: string, data: Partial<Campaign>) => {
    return apiClient.put<ApiResponse<Campaign>>(`/campaigns/${id}`, data);
  },
  deleteCampaign: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/campaigns/${id}`);
  },

  // Campaign Members
  getCampaignMembers: async (campaignId: string) => {
    return apiClient.get<ApiResponse<CampaignMember[]>>(`/campaigns/${campaignId}/members`);
  },
  addCampaignMember: async (campaignId: string, data: Partial<CampaignMember>) => {
    return apiClient.post<ApiResponse<CampaignMember>>(`/campaigns/${campaignId}/members`, data);
  },
  removeCampaignMember: async (campaignId: string, memberId: string) => {
    return apiClient.delete<ApiResponse>(`/campaigns/${campaignId}/members/${memberId}`);
  },
  updateCampaignMember: async (campaignId: string, memberId: string, data: Partial<CampaignMember>) => {
    return apiClient.put<ApiResponse<CampaignMember>>(`/campaigns/${campaignId}/members/${memberId}`, data);
  },
};

