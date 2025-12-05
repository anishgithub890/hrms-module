import { apiClient } from '../api-client';
import { ApiResponse } from '../types';

export interface Session {
  id: string;
  userId: string;
  deviceInfo?: string;
  deviceType?: string;
  browser?: string;
  os?: string;
  location?: string;
  ipAddress?: string;
  isActive: boolean;
  lastActivityAt: string;
  expiresAt: string;
  createdAt: string;
}

export const sessionApi = {
  getSessions: async (): Promise<ApiResponse<Session[]>> => {
    return apiClient.get<ApiResponse<Session[]>>('/sessions');
  },

  revokeSession: async (sessionId: string): Promise<ApiResponse> => {
    return apiClient.delete<ApiResponse>(`/sessions/${sessionId}`);
  },

  revokeAllOtherSessions: async (): Promise<ApiResponse<{ revokedCount: number }>> => {
    return apiClient.delete<ApiResponse<{ revokedCount: number }>>('/sessions/others/revoke');
  },

  revokeAllSessions: async (): Promise<ApiResponse<{ revokedCount: number }>> => {
    return apiClient.delete<ApiResponse<{ revokedCount: number }>>('/sessions/all/revoke');
  },
};

