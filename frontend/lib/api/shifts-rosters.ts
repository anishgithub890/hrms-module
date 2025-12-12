import { apiClient } from '../api-client';
import { Shift, Roster, RosterShift, ApiResponse, PaginationParams } from '../types';

export const shiftsRostersApi = {
  // ==================== SHIFTS ====================
  // Create shift
  createShift: async (data: {
    name: string;
    code?: string;
    startTime: string;
    endTime: string;
    breakDuration?: number;
    isNightShift?: boolean;
    isFlexible?: boolean;
  }): Promise<Shift> => {
    const response = await apiClient.post<ApiResponse<Shift>>('/extended-hrms/shifts', data);
    if (!response.data) throw new Error('Failed to create shift');
    return response.data;
  },

  // Get all shifts
  getShifts: async (params?: PaginationParams & {
    search?: string;
  }): Promise<{ shifts: Shift[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<Shift[]>>('/extended-hrms/shifts', { params });
    return {
      shifts: response.data || [],
      pagination: response.pagination,
    };
  },

  // Get shift by ID
  getShiftById: async (id: string): Promise<Shift> => {
    const response = await apiClient.get<ApiResponse<Shift>>(`/extended-hrms/shifts/${id}`);
    if (!response.data) throw new Error('Shift not found');
    return response.data;
  },

  // Update shift
  updateShift: async (id: string, data: {
    name?: string;
    code?: string;
    startTime?: string;
    endTime?: string;
    breakDuration?: number;
    isNightShift?: boolean;
    isFlexible?: boolean;
  }): Promise<Shift> => {
    const response = await apiClient.put<ApiResponse<Shift>>(`/extended-hrms/shifts/${id}`, data);
    if (!response.data) throw new Error('Failed to update shift');
    return response.data;
  },

  // Delete shift
  deleteShift: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/shifts/${id}`);
  },

  // ==================== ROSTERS ====================
  // Create roster
  createRoster: async (data: {
    name: string;
    periodStart: string;
    periodEnd: string;
    status?: string;
    departmentId?: string;
  }): Promise<Roster> => {
    const response = await apiClient.post<ApiResponse<Roster>>('/extended-hrms/rosters', data);
    if (!response.data) throw new Error('Failed to create roster');
    return response.data;
  },

  // Get all rosters
  getRosters: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    departmentId?: string;
  }): Promise<{ rosters: Roster[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<Roster[]>>('/extended-hrms/rosters', { params });
    return {
      rosters: response.data || [],
      pagination: response.pagination,
    };
  },

  // Get roster by ID
  getRosterById: async (id: string): Promise<Roster> => {
    const response = await apiClient.get<ApiResponse<Roster>>(`/extended-hrms/rosters/${id}`);
    if (!response.data) throw new Error('Roster not found');
    return response.data;
  },

  // Update roster
  updateRoster: async (id: string, data: {
    name?: string;
    periodStart?: string;
    periodEnd?: string;
    status?: string;
    departmentId?: string;
  }): Promise<Roster> => {
    const response = await apiClient.put<ApiResponse<Roster>>(`/extended-hrms/rosters/${id}`, data);
    if (!response.data) throw new Error('Failed to update roster');
    return response.data;
  },

  // Delete roster
  deleteRoster: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/rosters/${id}`);
  },

  // ==================== ROSTER SHIFTS ====================
  createRosterShift: async (data: {
    rosterId: string;
    shiftId: string;
    employeeId: string;
    date: string;
    status?: string;
    swappedWith?: string;
    notes?: string;
  }): Promise<RosterShift> => {
    const response = await apiClient.post<ApiResponse<RosterShift>>('/extended-hrms/roster-shifts', data);
    if (!response.data) throw new Error('Failed to create roster shift');
    return response.data;
  },

  getRosterShifts: async (params?: PaginationParams & {
    rosterId?: string;
    shiftId?: string;
    employeeId?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<{ rosterShifts: RosterShift[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<RosterShift[]>>('/extended-hrms/roster-shifts', { params });
    return {
      rosterShifts: response.data || [],
      pagination: response.pagination,
    };
  },

  getRosterShiftById: async (id: string): Promise<RosterShift> => {
    const response = await apiClient.get<ApiResponse<RosterShift>>(`/extended-hrms/roster-shifts/${id}`);
    if (!response.data) throw new Error('Roster shift not found');
    return response.data;
  },

  updateRosterShift: async (id: string, data: {
    shiftId?: string;
    employeeId?: string;
    date?: string;
    status?: string;
    swappedWith?: string;
    notes?: string;
  }): Promise<RosterShift> => {
    const response = await apiClient.put<ApiResponse<RosterShift>>(`/extended-hrms/roster-shifts/${id}`, data);
    if (!response.data) throw new Error('Failed to update roster shift');
    return response.data;
  },

  deleteRosterShift: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/roster-shifts/${id}`);
  },
};

