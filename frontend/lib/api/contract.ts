import { apiClient } from '../api-client';
import { ApiResponse, Contract, ContractLineItem, ContractRenewal, ContractAmendment, PaginationParams, FilterParams } from '../types';

export const contractApi = {
  // Contracts
  getContracts: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Contract[]>>('/advanced-crm/contracts', params);
  },
  getContract: async (id: string) => {
    return apiClient.get<ApiResponse<Contract>>(`/advanced-crm/contracts/${id}`);
  },
  createContract: async (data: Partial<Contract>) => {
    return apiClient.post<ApiResponse<Contract>>('/advanced-crm/contracts', data);
  },
  updateContract: async (id: string, data: Partial<Contract>) => {
    return apiClient.put<ApiResponse<Contract>>(`/advanced-crm/contracts/${id}`, data);
  },
  deleteContract: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-crm/contracts/${id}`);
  },

  // Contract Line Items
  addContractLineItem: async (contractId: string, data: Partial<ContractLineItem>) => {
    return apiClient.post<ApiResponse<ContractLineItem>>(`/contracts/${contractId}/line-items`, data);
  },
  removeContractLineItem: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/contracts/line-items/${id}`);
  },

  // Contract Renewals
  getContractRenewals: async (contractId: string) => {
    return apiClient.get<ApiResponse<ContractRenewal[]>>(`/contracts/${contractId}/renewals`);
  },
  createContractRenewal: async (contractId: string, data: Partial<ContractRenewal>) => {
    return apiClient.post<ApiResponse<ContractRenewal>>(`/contracts/${contractId}/renewals`, data);
  },

  // Contract Amendments
  getContractAmendments: async (contractId: string) => {
    return apiClient.get<ApiResponse<ContractAmendment[]>>(`/contracts/${contractId}/amendments`);
  },
  createContractAmendment: async (contractId: string, data: Partial<ContractAmendment>) => {
    return apiClient.post<ApiResponse<ContractAmendment>>(`/contracts/${contractId}/amendments`, data);
  },
};

