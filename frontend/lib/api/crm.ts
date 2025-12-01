import { apiClient } from '../api-client';
import { ApiResponse, Lead, Contact, Deal, Account, Activity, LeadFollowup, PaginationParams, FilterParams } from '../types';

export const crmApi = {
  // Leads
  getLeads: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Lead[]>>('/crm/leads', params);
  },
  getLead: async (id: string) => {
    return apiClient.get<ApiResponse<Lead>>(`/crm/leads/${id}`);
  },
  createLead: async (data: Partial<Lead>) => {
    return apiClient.post<ApiResponse<Lead>>('/crm/leads', data);
  },
  updateLead: async (id: string, data: Partial<Lead>) => {
    return apiClient.put<ApiResponse<Lead>>(`/crm/leads/${id}`, data);
  },
  deleteLead: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm/leads/${id}`);
  },
  convertLead: async (id: string, data: any) => {
    return apiClient.post<ApiResponse>(`/crm/leads/${id}/convert`, data);
  },

  // Lead Follow-ups
  getLeadFollowups: async (leadId: string) => {
    return apiClient.get<ApiResponse<LeadFollowup[]>>(`/crm/leads/${leadId}/followups`);
  },
  getLatestLeadFollowup: async (leadId: string) => {
    return apiClient.get<ApiResponse<LeadFollowup>>(`/crm/leads/${leadId}/followups/latest`);
  },
  getFollowup: async (id: string) => {
    return apiClient.get<ApiResponse<LeadFollowup>>(`/crm/followups/${id}`);
  },
  createLeadFollowup: async (leadId: string, data: Partial<LeadFollowup>) => {
    return apiClient.post<ApiResponse<LeadFollowup>>(`/crm/leads/${leadId}/followups`, data);
  },
  updateFollowup: async (id: string, data: Partial<LeadFollowup>) => {
    return apiClient.put<ApiResponse<LeadFollowup>>(`/crm/followups/${id}`, data);
  },
  deleteFollowup: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm/followups/${id}`);
  },

  // Contacts
  getContacts: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Contact[]>>('/crm/contacts', params);
  },
  getContact: async (id: string) => {
    return apiClient.get<ApiResponse<Contact>>(`/crm/contacts/${id}`);
  },
  createContact: async (data: Partial<Contact>) => {
    return apiClient.post<ApiResponse<Contact>>('/crm/contacts', data);
  },
  updateContact: async (id: string, data: Partial<Contact>) => {
    return apiClient.put<ApiResponse<Contact>>(`/crm/contacts/${id}`, data);
  },
  deleteContact: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm/contacts/${id}`);
  },

  // Deals
  getDeals: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Deal[]>>('/crm/deals', params);
  },
  getDeal: async (id: string) => {
    return apiClient.get<ApiResponse<Deal>>(`/crm/deals/${id}`);
  },
  createDeal: async (data: Partial<Deal>) => {
    return apiClient.post<ApiResponse<Deal>>('/crm/deals', data);
  },
  updateDeal: async (id: string, data: Partial<Deal>) => {
    return apiClient.put<ApiResponse<Deal>>(`/crm/deals/${id}`, data);
  },
  deleteDeal: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm/deals/${id}`);
  },

  // Accounts
  getAccounts: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Account[]>>('/crm/accounts', params);
  },
  getAccount: async (id: string) => {
    return apiClient.get<ApiResponse<Account>>(`/crm/accounts/${id}`);
  },
  createAccount: async (data: Partial<Account>) => {
    return apiClient.post<ApiResponse<Account>>('/crm/accounts', data);
  },
  updateAccount: async (id: string, data: Partial<Account>) => {
    return apiClient.put<ApiResponse<Account>>(`/crm/accounts/${id}`, data);
  },
  deleteAccount: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm/accounts/${id}`);
  },

  // Activities
  getActivities: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Activity[]>>('/crm/activities', params);
  },
  getActivity: async (id: string) => {
    return apiClient.get<ApiResponse<Activity>>(`/crm/activities/${id}`);
  },
  createActivity: async (data: Partial<Activity>) => {
    return apiClient.post<ApiResponse<Activity>>('/crm/activities', data);
  },
  updateActivity: async (id: string, data: Partial<Activity>) => {
    return apiClient.put<ApiResponse<Activity>>(`/crm/activities/${id}`, data);
  },
  deleteActivity: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/crm/activities/${id}`);
  },
  completeActivity: async (id: string) => {
    return apiClient.post<ApiResponse<Activity>>(`/crm/activities/${id}/complete`);
  },
};

