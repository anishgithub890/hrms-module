import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';

export interface Case {
  id: string;
  caseNumber: string;
  subject: string;
  description?: string;
  type?: string;
  priority: string;
  status: string;
  origin?: string;
  reason?: string;
  resolution?: string;
  resolvedAt?: string;
  closedAt?: string;
  accountId?: string;
  contactId?: string;
  productId?: string;
  assignedToId?: string;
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
  assignedTo?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  account?: {
    id: string;
    name: string;
  };
  contact?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    comments?: number;
    activities?: number;
  };
}

export interface CaseComment {
  id: string;
  caseId: string;
  comment: string;
  isPublic: boolean;
  isSolution: boolean;
  userId: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export const caseApi = {
  getCases: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    priority?: string;
    type?: string;
    accountId?: string;
    assignedToId?: string;
  }) => {
    return apiClient.get<ApiResponse<Case[]>>('/advanced-crm/cases', params);
  },
  getCase: async (id: string) => {
    return apiClient.get<ApiResponse<Case>>(`/advanced-crm/cases/${id}`);
  },
  createCase: async (data: Partial<Case>) => {
    return apiClient.post<ApiResponse<Case>>('/advanced-crm/cases', data);
  },
  updateCase: async (id: string, data: Partial<Case>) => {
    return apiClient.put<ApiResponse<Case>>(`/advanced-crm/cases/${id}`, data);
  },
  deleteCase: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-crm/cases/${id}`);
  },
  addComment: async (caseId: string, data: Partial<CaseComment>) => {
    return apiClient.post<ApiResponse<CaseComment>>(`/advanced-crm/cases/${caseId}/comments`, data);
  },
  removeComment: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-crm/cases/comments/${id}`);
  },
};

