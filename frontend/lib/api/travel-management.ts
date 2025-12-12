import { apiClient } from '../api-client';
import { TravelRequest, TravelExpense, TravelAdvance, ApiResponse, PaginationParams } from '../types';

export const travelManagementApi = {
  createRequest: async (data: {
    employeeId: string;
    purpose: string;
    destination: string;
    startDate: string;
    endDate: string;
    travelType?: string;
    status?: string;
    estimatedCost?: number;
    currency?: string;
    notes?: string;
  }): Promise<TravelRequest> => {
    const response = await apiClient.post<ApiResponse<TravelRequest>>('/extended-hrms/travel-requests', data);
    if (!response.data) throw new Error('Failed to create travel request');
    return response.data;
  },

  getRequests: async (params?: PaginationParams & {
    employeeId?: string;
    status?: string;
    travelType?: string;
    startDateFrom?: string;
    startDateTo?: string;
  }): Promise<{ requests: TravelRequest[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<TravelRequest[]>>('/extended-hrms/travel-requests', { params });
    return {
      requests: response.data || [],
      pagination: response.pagination,
    };
  },

  getRequestById: async (id: string): Promise<TravelRequest> => {
    const response = await apiClient.get<ApiResponse<TravelRequest>>(`/extended-hrms/travel-requests/${id}`);
    if (!response.data) throw new Error('Travel request not found');
    return response.data;
  },

  updateRequest: async (id: string, data: {
    purpose?: string;
    destination?: string;
    startDate?: string;
    endDate?: string;
    travelType?: string;
    status?: string;
    estimatedCost?: number;
    currency?: string;
    notes?: string;
    rejectionReason?: string;
  }): Promise<TravelRequest> => {
    const response = await apiClient.put<ApiResponse<TravelRequest>>(`/extended-hrms/travel-requests/${id}`, data);
    if (!response.data) throw new Error('Failed to update travel request');
    return response.data;
  },

  deleteRequest: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/travel-requests/${id}`);
  },

  // ==================== TRAVEL EXPENSES ====================
  createExpense: async (data: {
    requestId: string;
    category: string;
    description: string;
    amount: number;
    currency?: string;
    receiptUrl?: string;
    date: string;
    status?: string;
  }): Promise<TravelExpense> => {
    const response = await apiClient.post<ApiResponse<TravelExpense>>('/extended-hrms/travel-expenses', data);
    if (!response.data) throw new Error('Failed to create travel expense');
    return response.data;
  },

  getExpenses: async (params?: PaginationParams & {
    requestId?: string;
    category?: string;
    status?: string;
  }): Promise<{ expenses: TravelExpense[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<TravelExpense[]>>('/extended-hrms/travel-expenses', { params });
    return {
      expenses: response.data || [],
      pagination: response.pagination,
    };
  },

  getExpenseById: async (id: string): Promise<TravelExpense> => {
    const response = await apiClient.get<ApiResponse<TravelExpense>>(`/extended-hrms/travel-expenses/${id}`);
    if (!response.data) throw new Error('Travel expense not found');
    return response.data;
  },

  updateExpense: async (id: string, data: {
    category?: string;
    description?: string;
    amount?: number;
    currency?: string;
    receiptUrl?: string;
    date?: string;
    status?: string;
  }): Promise<TravelExpense> => {
    const response = await apiClient.put<ApiResponse<TravelExpense>>(`/extended-hrms/travel-expenses/${id}`, data);
    if (!response.data) throw new Error('Failed to update travel expense');
    return response.data;
  },

  deleteExpense: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/travel-expenses/${id}`);
  },

  // ==================== TRAVEL ADVANCES ====================
  createAdvance: async (data: {
    requestId: string;
    amount: number;
    currency?: string;
    status?: string;
    notes?: string;
  }): Promise<TravelAdvance> => {
    const response = await apiClient.post<ApiResponse<TravelAdvance>>('/extended-hrms/travel-advances', data);
    if (!response.data) throw new Error('Failed to create travel advance');
    return response.data;
  },

  getAdvances: async (params?: PaginationParams & {
    requestId?: string;
    status?: string;
  }): Promise<{ advances: TravelAdvance[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<TravelAdvance[]>>('/extended-hrms/travel-advances', { params });
    return {
      advances: response.data || [],
      pagination: response.pagination,
    };
  },

  getAdvanceById: async (id: string): Promise<TravelAdvance> => {
    const response = await apiClient.get<ApiResponse<TravelAdvance>>(`/extended-hrms/travel-advances/${id}`);
    if (!response.data) throw new Error('Travel advance not found');
    return response.data;
  },

  updateAdvance: async (id: string, data: {
    amount?: number;
    currency?: string;
    status?: string;
    notes?: string;
  }): Promise<TravelAdvance> => {
    const response = await apiClient.put<ApiResponse<TravelAdvance>>(`/extended-hrms/travel-advances/${id}`, data);
    if (!response.data) throw new Error('Failed to update travel advance');
    return response.data;
  },

  deleteAdvance: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/travel-advances/${id}`);
  },
};

