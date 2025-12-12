import { apiClient } from '../api-client';
import { EmployeeJourney, EmployeeJourneyInstance, ApiResponse, PaginationParams } from '../types';

export const employeeJourneyApi = {
  // ==================== EMPLOYEE JOURNEYS ====================
  createJourney: async (data: {
    name: string;
    description?: string;
    trigger?: string;
    isActive?: boolean;
  }): Promise<EmployeeJourney> => {
    const response = await apiClient.post<ApiResponse<EmployeeJourney>>('/employee-journeys', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getJourneys: async (params?: PaginationParams & {
    search?: string;
    trigger?: string;
    isActive?: boolean;
  }): Promise<{ journeys: EmployeeJourney[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<EmployeeJourney[]>>('/employee-journeys', { params });
    return {
      journeys: response.data || [],
      pagination: response.pagination,
    };
  },

  getJourneyById: async (id: string): Promise<EmployeeJourney> => {
    const response = await apiClient.get<ApiResponse<EmployeeJourney>>(`/employee-journeys/${id}`);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  updateJourney: async (id: string, data: {
    name?: string;
    description?: string;
    trigger?: string;
    isActive?: boolean;
  }): Promise<EmployeeJourney> => {
    const response = await apiClient.put<ApiResponse<EmployeeJourney>>(`/employee-journeys/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deleteJourney: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/employee-journeys/${id}`);
  },

  // ==================== EMPLOYEE JOURNEY INSTANCES ====================
  createInstance: async (data: {
    journeyId: string;
    employeeId: string;
  }): Promise<EmployeeJourneyInstance> => {
    const response = await apiClient.post<ApiResponse<EmployeeJourneyInstance>>('/employee-journeys/instances', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getInstances: async (params?: PaginationParams & {
    journeyId?: string;
    employeeId?: string;
    status?: string;
  }): Promise<{ instances: EmployeeJourneyInstance[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<EmployeeJourneyInstance[]>>('/employee-journeys/instances', { params });
    return {
      instances: response.data || [],
      pagination: response.pagination,
    };
  },

  getInstanceById: async (id: string): Promise<EmployeeJourneyInstance> => {
    const response = await apiClient.get<ApiResponse<EmployeeJourneyInstance>>(`/employee-journeys/instances/${id}`);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  updateInstance: async (id: string, data: {
    status?: string;
    progress?: number;
  }): Promise<EmployeeJourneyInstance> => {
    const response = await apiClient.put<ApiResponse<EmployeeJourneyInstance>>(`/employee-journeys/instances/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deleteInstance: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/employee-journeys/instances/${id}`);
  },
};

