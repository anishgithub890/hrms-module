import { apiClient } from '../api-client';
import { ApiResponse, LeaveConfiguration } from '../types';

export const leaveConfigApi = {
  // Get leave configuration
  getConfig: async () => {
    return apiClient.get<ApiResponse<LeaveConfiguration>>('/leave-config');
  },

  // Update leave configuration
  updateConfig: async (data: Partial<LeaveConfiguration>) => {
    return apiClient.put<ApiResponse<LeaveConfiguration>>('/leave-config', data);
  },

  // Accrue annual leave for an employee
  accrueAnnualLeave: async (employeeId: string) => {
    return apiClient.post<ApiResponse<{ employeeId: string; accruedDays: number }>>(
      `/leave-config/accrue/${employeeId}`
    );
  },
};

