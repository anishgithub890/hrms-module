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
  plainKey?: string;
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
  plainApiKey?: string;
}

export const apiKeyApi = {
  getAllApiKeys: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<ApiKey[]>>('/api-keys', params);
  },
  generateApiKey: async (id: string, expirationMonths: number | null) => {
    return apiClient.post<ApiResponse<ApiKey>>(`/api-keys/${id}/generate`, {
      expirationMonths: expirationMonths !== null ? expirationMonths : undefined,
    });
  },
  revokeApiKey: async (id: string) => {
    return apiClient.post<ApiResponse<ApiKey>>(`/api-keys/${id}/revoke`);
  },
};

