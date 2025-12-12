import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams, FilterParams } from '../types';

export interface CurrencyExchangeRate {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  effectiveDate: string;
  source?: string;
  companyId?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  company?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface Company {
  id: string;
  name: string;
  slug: string;
}

export interface CreateExchangeRateData {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  effectiveDate?: string;
  source?: string;
  companyId?: string | null;
}

export interface UpdateExchangeRateData {
  rate?: number;
  effectiveDate?: string;
  source?: string;
  isActive?: boolean;
}

export const currencyApi = {
  getAllExchangeRates: async (params?: PaginationParams & FilterParams & {
    fromCurrency?: string;
    toCurrency?: string;
    companyId?: string;
    isActive?: boolean;
  }) => {
    return apiClient.get<ApiResponse<CurrencyExchangeRate[]>>('/super-admin/exchange-rates', params);
  },

  getExchangeRate: async (id: string) => {
    return apiClient.get<ApiResponse<CurrencyExchangeRate>>(`/super-admin/exchange-rates/${id}`);
  },

  createExchangeRate: async (data: CreateExchangeRateData) => {
    return apiClient.post<ApiResponse<CurrencyExchangeRate>>('/super-admin/exchange-rates', data);
  },

  updateExchangeRate: async (id: string, data: UpdateExchangeRateData) => {
    return apiClient.put<ApiResponse<CurrencyExchangeRate>>(`/super-admin/exchange-rates/${id}`, data);
  },

  deleteExchangeRate: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/super-admin/exchange-rates/${id}`);
  },

  getAllCompanies: async () => {
    return apiClient.get<ApiResponse<Company[]>>('/super-admin/companies');
  },
};

