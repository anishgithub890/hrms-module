import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { PriceBook, PriceBookEntry, PriceBookAssignment } from '../types';

export type { PriceBook, PriceBookEntry, PriceBookAssignment };

export const priceBookApi = {
  getPriceBooks: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
    isStandard?: boolean;
  }) => {
    return apiClient.get<ApiResponse<PriceBook[]>>('/price-books', params);
  },
  getPriceBook: async (id: string) => {
    return apiClient.get<ApiResponse<PriceBook>>(`/price-books/${id}`);
  },
  createPriceBook: async (data: Partial<PriceBook>) => {
    return apiClient.post<ApiResponse<PriceBook>>('/price-books', data);
  },
  updatePriceBook: async (id: string, data: Partial<PriceBook>) => {
    return apiClient.put<ApiResponse<PriceBook>>(`/price-books/${id}`, data);
  },
  deletePriceBook: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/price-books/${id}`);
  },
  addPriceBookEntry: async (priceBookId: string, data: Partial<PriceBookEntry>) => {
    return apiClient.post<ApiResponse<PriceBookEntry>>(`/price-books/${priceBookId}/entries`, data);
  },
  updatePriceBookEntry: async (id: string, data: Partial<PriceBookEntry>) => {
    return apiClient.put<ApiResponse<PriceBookEntry>>(`/price-books/entries/${id}`, data);
  },
  deletePriceBookEntry: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/price-books/entries/${id}`);
  },
};

