import { apiClient } from '../api-client';
import { ApiResponse, Opportunity, OpportunityProduct, OpportunityCompetitor, PaginationParams, FilterParams } from '../types';

export const opportunityApi = {
  // Opportunities
  getOpportunities: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Opportunity[]>>('/opportunities', params);
  },
  getOpportunity: async (id: string) => {
    return apiClient.get<ApiResponse<Opportunity>>(`/opportunities/${id}`);
  },
  createOpportunity: async (data: Partial<Opportunity>) => {
    return apiClient.post<ApiResponse<Opportunity>>('/opportunities', data);
  },
  updateOpportunity: async (id: string, data: Partial<Opportunity>) => {
    return apiClient.put<ApiResponse<Opportunity>>(`/opportunities/${id}`, data);
  },
  deleteOpportunity: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/opportunities/${id}`);
  },

  // Opportunity Products
  getOpportunityProducts: async (opportunityId: string) => {
    return apiClient.get<ApiResponse<OpportunityProduct[]>>(`/opportunities/${opportunityId}/products`);
  },
  addOpportunityProduct: async (opportunityId: string, data: Partial<OpportunityProduct>) => {
    return apiClient.post<ApiResponse<OpportunityProduct>>(`/opportunities/${opportunityId}/products`, data);
  },
  updateOpportunityProduct: async (opportunityId: string, productId: string, data: Partial<OpportunityProduct>) => {
    return apiClient.put<ApiResponse<OpportunityProduct>>(`/opportunities/${opportunityId}/products/${productId}`, data);
  },
  removeOpportunityProduct: async (opportunityId: string, productId: string) => {
    return apiClient.delete<ApiResponse>(`/opportunities/${opportunityId}/products/${productId}`);
  },

  // Opportunity Competitors
  getOpportunityCompetitors: async (opportunityId: string) => {
    return apiClient.get<ApiResponse<OpportunityCompetitor[]>>(`/opportunities/${opportunityId}/competitors`);
  },
  addOpportunityCompetitor: async (opportunityId: string, data: Partial<OpportunityCompetitor>) => {
    return apiClient.post<ApiResponse<OpportunityCompetitor>>(`/opportunities/${opportunityId}/competitors`, data);
  },
  updateOpportunityCompetitor: async (opportunityId: string, competitorId: string, data: Partial<OpportunityCompetitor>) => {
    return apiClient.put<ApiResponse<OpportunityCompetitor>>(`/opportunities/${opportunityId}/competitors/${competitorId}`, data);
  },
  removeOpportunityCompetitor: async (opportunityId: string, competitorId: string) => {
    return apiClient.delete<ApiResponse>(`/opportunities/${opportunityId}/competitors/${competitorId}`);
  },
};

