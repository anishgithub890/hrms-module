import { apiClient } from '../api-client';
import { ApiResponse } from '../types';

export interface TwoFactorSecret {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export const twoFactorApi = {
  generateSecret: async (): Promise<ApiResponse<TwoFactorSecret>> => {
    return apiClient.get<ApiResponse<TwoFactorSecret>>('/two-factor/generate-secret');
  },

  enable2FA: async (code: string): Promise<ApiResponse> => {
    return apiClient.post<ApiResponse>('/two-factor/enable', { code });
  },

  disable2FA: async (code: string): Promise<ApiResponse> => {
    return apiClient.post<ApiResponse>('/two-factor/disable', { code });
  },

  regenerateBackupCodes: async (): Promise<ApiResponse<{ backupCodes: string[] }>> => {
    return apiClient.post<ApiResponse<{ backupCodes: string[] }>>('/two-factor/regenerate-backup-codes');
  },
};

