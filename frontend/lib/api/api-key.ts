import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams, FilterParams } from '../types';

export interface ApiKey {
  id: string;
  name?: string;
  companyId: string;
  requestedById: string;
  generatedById?: string;
  status: 'pending' | 'approved' | 'active' | 'expired' | 'revoked';
  expiresAt?: string;
  lastUsedAt?: string;
  requestDate: string;
  approvedAt?: string;
  revokedAt?: string;
  createdAt: string;
  updatedAt: string;
  keyPrefix?: string; // Masked API key prefix for display (e.g., "sk_live_****")
  plainKey?: string; // Decrypted plain key for display in table
  company?: {
    id: string;
    name: string;
    slug: string;
    email?: string;
  };
  requestedBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  generatedBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  plainApiKey?: string; // Only returned when generating a new key
}

export const apiKeyApi = {
  // Company Admin: Request API access
  requestApiAccess: async (data: { name?: string; expirationMonths?: number }) => {
    return apiClient.post<ApiResponse<ApiKey>>('/api-keys/request', data);
  },

  // Company Admin: Get their API keys
  getMyApiKeys: async () => {
    return apiClient.get<ApiResponse<ApiKey[]>>('/api-keys/my-keys');
  },

  // Company Admin: Cancel API key request
  cancelApiKeyRequest: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/api-keys/${id}`);
  },

  // Super Admin: Get all API key requests
  getApiKeyRequests: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<ApiKey[]>>('/api-keys', params);
  },

  // Super Admin: Generate API key
  generateApiKey: async (id: string, expirationMonths: number | null) => {
    return apiClient.post<ApiResponse<ApiKey>>(`/api-keys/${id}/generate`, {
      expirationMonths: expirationMonths !== null ? expirationMonths : undefined,
    });
  },

  // Super Admin: Revoke API key
  revokeApiKey: async (id: string) => {
    return apiClient.post<ApiResponse<ApiKey>>(`/api-keys/${id}/revoke`);
  },
};

