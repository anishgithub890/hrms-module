import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { LeadScoringRule, LeadRoutingRule } from '../types';

export type { LeadScoringRule, LeadRoutingRule };

export const leadScoringRoutingApi = {
  // Lead Scoring Rules
  getLeadScoringRules: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
  }) => {
    return apiClient.get<ApiResponse<LeadScoringRule[]>>('/lead-scoring-routing/scoring-rules', params);
  },
  getLeadScoringRule: async (id: string) => {
    return apiClient.get<ApiResponse<LeadScoringRule>>(`/lead-scoring-routing/scoring-rules/${id}`);
  },
  createLeadScoringRule: async (data: Partial<LeadScoringRule>) => {
    return apiClient.post<ApiResponse<LeadScoringRule>>('/lead-scoring-routing/scoring-rules', data);
  },
  updateLeadScoringRule: async (id: string, data: Partial<LeadScoringRule>) => {
    return apiClient.put<ApiResponse<LeadScoringRule>>(`/lead-scoring-routing/scoring-rules/${id}`, data);
  },
  deleteLeadScoringRule: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/lead-scoring-routing/scoring-rules/${id}`);
  },
  // Lead Routing Rules
  getLeadRoutingRules: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
    routingType?: string;
  }) => {
    return apiClient.get<ApiResponse<LeadRoutingRule[]>>('/lead-scoring-routing/routing-rules', params);
  },
  getLeadRoutingRule: async (id: string) => {
    return apiClient.get<ApiResponse<LeadRoutingRule>>(`/lead-scoring-routing/routing-rules/${id}`);
  },
  createLeadRoutingRule: async (data: Partial<LeadRoutingRule>) => {
    return apiClient.post<ApiResponse<LeadRoutingRule>>('/lead-scoring-routing/routing-rules', data);
  },
  updateLeadRoutingRule: async (id: string, data: Partial<LeadRoutingRule>) => {
    return apiClient.put<ApiResponse<LeadRoutingRule>>(`/lead-scoring-routing/routing-rules/${id}`, data);
  },
  deleteLeadRoutingRule: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/lead-scoring-routing/routing-rules/${id}`);
  },
};

