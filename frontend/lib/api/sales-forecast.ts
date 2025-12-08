import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';

export interface SalesForecast {
  id: string;
  name: string;
  period: string; // monthly, quarterly, yearly
  startDate: string;
  endDate: string;
  forecastType: string; // revenue, quantity, units
  target: number;
  currency: string;
  actual?: number;
  variance?: number;
  status: string; // draft, submitted, approved, closed
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    items?: number;
    adjustments?: number;
  };
}

export interface SalesForecastItem {
  id: string;
  forecastId: string;
  userId?: string;
  territoryId?: string;
  category?: string;
  target: number;
  committed?: number;
  bestCase?: number;
  actual?: number;
  notes?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export const salesForecastApi = {
  getSalesForecasts: async (params?: PaginationParams & {
    search?: string;
    period?: string;
    status?: string;
    forecastType?: string;
  }) => {
    return apiClient.get<ApiResponse<SalesForecast[]>>('/sales-forecasts', params);
  },
  getSalesForecast: async (id: string) => {
    return apiClient.get<ApiResponse<SalesForecast>>(`/sales-forecasts/${id}`);
  },
  createSalesForecast: async (data: Partial<SalesForecast>) => {
    return apiClient.post<ApiResponse<SalesForecast>>('/sales-forecasts', data);
  },
  updateSalesForecast: async (id: string, data: Partial<SalesForecast>) => {
    return apiClient.put<ApiResponse<SalesForecast>>(`/sales-forecasts/${id}`, data);
  },
  deleteSalesForecast: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/sales-forecasts/${id}`);
  },
  submitSalesForecast: async (id: string) => {
    return apiClient.post<ApiResponse<SalesForecast>>(`/sales-forecasts/${id}/submit`);
  },
  approveSalesForecast: async (id: string) => {
    return apiClient.post<ApiResponse<SalesForecast>>(`/sales-forecasts/${id}/approve`);
  },
  closeSalesForecast: async (id: string) => {
    return apiClient.post<ApiResponse<SalesForecast>>(`/sales-forecasts/${id}/close`);
  },
};

