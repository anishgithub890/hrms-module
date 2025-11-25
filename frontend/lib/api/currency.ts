import { apiClient } from '../api-client';
import { ApiResponse, CurrencyExchangeRate } from '../types';

export interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  country?: string;
  countryCode?: string;
  isActive: boolean;
  isDefault: boolean;
  isEnabled: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export const currencyApi = {
  // Get all available currencies
  getCurrencies: async () => {
    return apiClient.get<ApiResponse<Currency[]>>('/currency/list');
  },

  // Initialize default currencies (admin)
  initializeCurrencies: async () => {
    return apiClient.post<ApiResponse>('/currency/initialize');
  },

  // Create or update currency (admin)
  upsertCurrency: async (data: Partial<Currency>) => {
    return apiClient.post<ApiResponse<Currency>>('/currency/manage', data);
  },

  // Toggle currency for company
  toggleCurrency: async (currencyCode: string, isEnabled: boolean) => {
    return apiClient.put<ApiResponse<Currency>>(`/currency/${currencyCode}/toggle`, { isEnabled });
  },

  // Update display order
  updateDisplayOrder: async (currencyCode: string, displayOrder: number) => {
    return apiClient.put<ApiResponse<Currency>>(`/currency/${currencyCode}/order`, { displayOrder });
  },

  // Get exchange rate between two currencies
  getExchangeRate: async (fromCurrency: string, toCurrency: string, date?: string) => {
    return apiClient.get<ApiResponse<{
      fromCurrency: string;
      toCurrency: string;
      rate: number;
      date: string;
    }>>('/currency/rate', {
      fromCurrency,
      toCurrency,
      date,
    });
  },

  // Convert amount from one currency to another
  convertCurrency: async (amount: number, fromCurrency: string, toCurrency: string, date?: string) => {
    return apiClient.post<ApiResponse<{
      originalAmount: number;
      fromCurrency: string;
      toCurrency: string;
      convertedAmount: number;
      rate: number;
      date: string;
    }>>('/currency/convert', {
      amount,
      fromCurrency,
      toCurrency,
      date,
    });
  },

  // Get all exchange rates
  getExchangeRates: async () => {
    return apiClient.get<ApiResponse<CurrencyExchangeRate[]>>('/currency/rates');
  },

  // Create or update exchange rate
  upsertExchangeRate: async (data: {
    fromCurrency: string;
    toCurrency: string;
    rate: number;
    effectiveDate?: string;
    source?: string;
  }) => {
    return apiClient.post<ApiResponse<CurrencyExchangeRate>>('/currency/rate', data);
  },

  // Fetch latest rates from external API
  fetchLatestRates: async (baseCurrency: string = 'AED') => {
    return apiClient.post<ApiResponse>('/currency/fetch-latest', { baseCurrency });
  },
};

