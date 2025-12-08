import { apiClient } from '../api-client';
import { ApiResponse, Quote, QuoteLineItem, QuoteVersion, PaginationParams, FilterParams } from '../types';

export const quoteApi = {
  // Quotes
  getQuotes: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Quote[]>>('/advanced-crm/quotes', params);
  },
  getQuote: async (id: string) => {
    return apiClient.get<ApiResponse<Quote>>(`/advanced-crm/quotes/${id}`);
  },
  createQuote: async (data: Partial<Quote>) => {
    return apiClient.post<ApiResponse<Quote>>('/advanced-crm/quotes', data);
  },
  updateQuote: async (id: string, data: Partial<Quote>) => {
    return apiClient.put<ApiResponse<Quote>>(`/advanced-crm/quotes/${id}`, data);
  },
  deleteQuote: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-crm/quotes/${id}`);
  },

  // Quote Line Items
  addQuoteLineItem: async (quoteId: string, data: Partial<QuoteLineItem>) => {
    return apiClient.post<ApiResponse<QuoteLineItem>>(`/advanced-crm/quotes/${quoteId}/line-items`, data);
  },
  removeQuoteLineItem: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-crm/quotes/line-items/${id}`);
  },

  // Quote Versions
  getQuoteVersions: async (quoteId: string) => {
    return apiClient.get<ApiResponse<QuoteVersion[]>>(`/quotes/${quoteId}/versions`);
  },
  createQuoteVersion: async (quoteId: string, data: Partial<QuoteVersion>) => {
    return apiClient.post<ApiResponse<QuoteVersion>>(`/quotes/${quoteId}/versions`, data);
  },
};

