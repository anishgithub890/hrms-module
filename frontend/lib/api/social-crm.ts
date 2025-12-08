import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { SocialProfile, SocialInteraction } from '../types';

export type { SocialProfile, SocialInteraction };

export const socialCrmApi = {
  // Social Profiles
  getSocialProfiles: async (params?: PaginationParams & {
    entityType?: string;
    entityId?: string;
    platform?: string;
  }) => {
    return apiClient.get<ApiResponse<SocialProfile[]>>('/social-crm/profiles', params);
  },
  getSocialProfile: async (id: string) => {
    return apiClient.get<ApiResponse<SocialProfile>>(`/social-crm/profiles/${id}`);
  },
  createSocialProfile: async (data: Partial<SocialProfile>) => {
    return apiClient.post<ApiResponse<SocialProfile>>('/social-crm/profiles', data);
  },
  updateSocialProfile: async (id: string, data: Partial<SocialProfile>) => {
    return apiClient.put<ApiResponse<SocialProfile>>(`/social-crm/profiles/${id}`, data);
  },
  deleteSocialProfile: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/social-crm/profiles/${id}`);
  },
  // Social Interactions
  getSocialInteractions: async (params?: PaginationParams & {
    socialProfileId?: string;
    type?: string;
    sentiment?: string;
    postedAtFrom?: string;
    postedAtTo?: string;
  }) => {
    return apiClient.get<ApiResponse<SocialInteraction[]>>('/social-crm/interactions', params);
  },
  getSocialInteraction: async (id: string) => {
    return apiClient.get<ApiResponse<SocialInteraction>>(`/social-crm/interactions/${id}`);
  },
  createSocialInteraction: async (data: Partial<SocialInteraction>) => {
    return apiClient.post<ApiResponse<SocialInteraction>>('/social-crm/interactions', data);
  },
  updateSocialInteraction: async (id: string, data: Partial<SocialInteraction>) => {
    return apiClient.put<ApiResponse<SocialInteraction>>(`/social-crm/interactions/${id}`, data);
  },
  deleteSocialInteraction: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/social-crm/interactions/${id}`);
  },
};

