import { apiClient } from '../api-client';
import { WorkforcePlan, WorkforcePlanPosition, WorkforceBudget, ApiResponse, PaginationParams } from '../types';

export const workforcePlanningApi = {
  // ==================== WORKFORCE PLANS ====================
  createPlan: async (data: {
    name: string;
    description?: string;
    type?: string;
    startDate: string;
    endDate: string;
    status?: string;
    scenario?: string;
  }): Promise<WorkforcePlan> => {
    const response = await apiClient.post<ApiResponse<WorkforcePlan>>('/workforce-planning', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getPlans: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    type?: string;
    scenario?: string;
  }): Promise<{ plans: WorkforcePlan[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<WorkforcePlan[]>>('/workforce-planning', { params });
    return {
      plans: response.data || [],
      pagination: response.pagination,
    };
  },

  getPlanById: async (id: string): Promise<WorkforcePlan> => {
    const response = await apiClient.get<ApiResponse<WorkforcePlan>>(`/workforce-planning/${id}`);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  updatePlan: async (id: string, data: {
    name?: string;
    description?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
    scenario?: string;
  }): Promise<WorkforcePlan> => {
    const response = await apiClient.put<ApiResponse<WorkforcePlan>>(`/workforce-planning/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deletePlan: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/workforce-planning/${id}`);
  },

  // ==================== WORKFORCE PLAN POSITIONS ====================
  addPosition: async (planId: string, data: {
    positionId?: string;
    jobProfileId?: string;
    departmentId?: string;
    currentHeadcount: number;
    plannedHeadcount: number;
    quarter?: number;
    year: number;
    reason?: string;
    priority?: string;
  }): Promise<WorkforcePlanPosition> => {
    const response = await apiClient.post<ApiResponse<WorkforcePlanPosition>>(`/workforce-planning/${planId}/positions`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getPositions: async (planId: string): Promise<WorkforcePlanPosition[]> => {
    const response = await apiClient.get<ApiResponse<WorkforcePlanPosition[]>>(`/workforce-planning/${planId}/positions`);
    return response.data || [];
  },

  updatePosition: async (id: string, data: {
    positionId?: string;
    jobProfileId?: string;
    departmentId?: string;
    currentHeadcount?: number;
    plannedHeadcount?: number;
    quarter?: number;
    year?: number;
    reason?: string;
    priority?: string;
  }): Promise<WorkforcePlanPosition> => {
    const response = await apiClient.put<ApiResponse<WorkforcePlanPosition>>(`/workforce-planning/positions/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deletePosition: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/workforce-planning/positions/${id}`);
  },

  // ==================== WORKFORCE BUDGETS ====================
  addBudget: async (planId: string, data: {
    category: string;
    amount: number;
    currency?: string;
    quarter?: number;
    year: number;
    notes?: string;
  }): Promise<WorkforceBudget> => {
    const response = await apiClient.post<ApiResponse<WorkforceBudget>>(`/workforce-planning/${planId}/budgets`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getBudgets: async (planId: string): Promise<WorkforceBudget[]> => {
    const response = await apiClient.get<ApiResponse<WorkforceBudget[]>>(`/workforce-planning/${planId}/budgets`);
    return response.data || [];
  },

  updateBudget: async (id: string, data: {
    category?: string;
    amount?: number;
    currency?: string;
    quarter?: number;
    year?: number;
    notes?: string;
  }): Promise<WorkforceBudget> => {
    const response = await apiClient.put<ApiResponse<WorkforceBudget>>(`/workforce-planning/budgets/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deleteBudget: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/workforce-planning/budgets/${id}`);
  },
};

