import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { AccountRelationship, ContactRelationship } from '../types';

export type { AccountRelationship, ContactRelationship };

export const accountContactRelationshipsApi = {
  // Account Relationships
  getAccountRelationships: async (params?: PaginationParams & {
    accountId?: string;
    relatedAccountId?: string;
    relationshipType?: string;
    isActive?: boolean;
  }) => {
    return apiClient.get<ApiResponse<AccountRelationship[]>>('/account-contact-relationships/account-relationships', params);
  },
  getAccountRelationship: async (id: string) => {
    return apiClient.get<ApiResponse<AccountRelationship>>(`/account-contact-relationships/account-relationships/${id}`);
  },
  createAccountRelationship: async (data: Partial<AccountRelationship>) => {
    return apiClient.post<ApiResponse<AccountRelationship>>('/account-contact-relationships/account-relationships', data);
  },
  updateAccountRelationship: async (id: string, data: Partial<AccountRelationship>) => {
    return apiClient.put<ApiResponse<AccountRelationship>>(`/account-contact-relationships/account-relationships/${id}`, data);
  },
  deleteAccountRelationship: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/account-contact-relationships/account-relationships/${id}`);
  },
  // Contact Relationships
  getContactRelationships: async (params?: PaginationParams & {
    contactId?: string;
    relatedContactId?: string;
    relationshipType?: string;
    isActive?: boolean;
  }) => {
    return apiClient.get<ApiResponse<ContactRelationship[]>>('/account-contact-relationships/contact-relationships', params);
  },
  getContactRelationship: async (id: string) => {
    return apiClient.get<ApiResponse<ContactRelationship>>(`/account-contact-relationships/contact-relationships/${id}`);
  },
  createContactRelationship: async (data: Partial<ContactRelationship>) => {
    return apiClient.post<ApiResponse<ContactRelationship>>('/account-contact-relationships/contact-relationships', data);
  },
  updateContactRelationship: async (id: string, data: Partial<ContactRelationship>) => {
    return apiClient.put<ApiResponse<ContactRelationship>>(`/account-contact-relationships/contact-relationships/${id}`, data);
  },
  deleteContactRelationship: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/account-contact-relationships/contact-relationships/${id}`);
  },
};

