import { apiClient } from '../api-client';
import { ApiResponse, PayrollConfiguration } from '../types';

export const payrollConfigApi = {
  // Get payroll configuration for a country
  getConfig: async (countryCode: string) => {
    return apiClient.get<ApiResponse<PayrollConfiguration>>(`/payroll-config/${countryCode}`);
  },

  // Get all configurations
  getAllConfigs: async () => {
    return apiClient.get<ApiResponse<PayrollConfiguration[]>>('/payroll-config');
  },

  // Create or update configuration
  upsertConfig: async (data: Partial<PayrollConfiguration>) => {
    return apiClient.post<ApiResponse<PayrollConfiguration>>('/payroll-config', data);
  },

  // Calculate tax
  calculateTax: async (grossSalary: number, countryCode: string) => {
    return apiClient.post<ApiResponse<{
      grossSalary: number;
      countryCode: string;
      taxAmount: number;
    }>>('/payroll-config/calculate-tax', {
      grossSalary,
      countryCode,
    });
  },
};

