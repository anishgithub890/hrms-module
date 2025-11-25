import { apiClient } from '../api-client';
import { ApiResponse, LeaveType } from '../types';

export const leaveTypeApi = {
  // Get all leave types (default + custom)
  getLeaveTypes: async () => {
    return apiClient.get<ApiResponse<{
      default: Array<Omit<LeaveType, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>>;
      custom: LeaveType[];
      all: Array<LeaveType & { isDefault?: boolean }>;
    }>>('/leave-types');
  },

  // Create custom leave type
  createLeaveType: async (data: Partial<LeaveType>) => {
    return apiClient.post<ApiResponse<LeaveType>>('/leave-types', data);
  },

  // Update custom leave type
  updateLeaveType: async (id: string, data: Partial<LeaveType>) => {
    return apiClient.put<ApiResponse<LeaveType>>(`/leave-types/${id}`, data);
  },

  // Delete custom leave type
  deleteLeaveType: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/leave-types/${id}`);
  },
};

