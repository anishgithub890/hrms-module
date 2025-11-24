import { apiClient } from '../api-client';
import { ApiResponse, Employee, Department, Attendance, LeaveRequest, PaginationParams, FilterParams } from '../types';

export const hrmsApi = {
  // Employees
  getEmployees: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Employee[]>>('/hrms/employees', params);
  },
  getEmployee: async (id: string) => {
    return apiClient.get<ApiResponse<Employee>>(`/hrms/employees/${id}`);
  },
  createEmployee: async (data: Partial<Employee>) => {
    return apiClient.post<ApiResponse<Employee>>('/hrms/employees', data);
  },
  updateEmployee: async (id: string, data: Partial<Employee>) => {
    return apiClient.put<ApiResponse<Employee>>(`/hrms/employees/${id}`, data);
  },
  deleteEmployee: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/hrms/employees/${id}`);
  },

  // Departments
  getDepartments: async (params?: PaginationParams) => {
    return apiClient.get<ApiResponse<Department[]>>('/hrms/departments', params);
  },
  getDepartment: async (id: string) => {
    return apiClient.get<ApiResponse<Department>>(`/hrms/departments/${id}`);
  },
  createDepartment: async (data: Partial<Department>) => {
    return apiClient.post<ApiResponse<Department>>('/hrms/departments', data);
  },
  updateDepartment: async (id: string, data: Partial<Department>) => {
    return apiClient.put<ApiResponse<Department>>(`/hrms/departments/${id}`, data);
  },
  deleteDepartment: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/hrms/departments/${id}`);
  },

  // Attendance
  getAttendance: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Attendance[]>>('/hrms/attendance', params);
  },
  createAttendance: async (data: Partial<Attendance>) => {
    return apiClient.post<ApiResponse<Attendance>>('/hrms/attendance', data);
  },
  updateAttendance: async (id: string, data: Partial<Attendance>) => {
    return apiClient.put<ApiResponse<Attendance>>(`/hrms/attendance/${id}`, data);
  },

  // Leave Requests
  getLeaveRequests: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<LeaveRequest[]>>('/hrms/leave-requests', params);
  },
  getLeaveRequest: async (id: string) => {
    return apiClient.get<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}`);
  },
  createLeaveRequest: async (data: Partial<LeaveRequest>) => {
    return apiClient.post<ApiResponse<LeaveRequest>>('/hrms/leave-requests', data);
  },
  updateLeaveRequest: async (id: string, data: Partial<LeaveRequest>) => {
    return apiClient.put<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}`, data);
  },
  approveLeaveRequest: async (id: string) => {
    return apiClient.post<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}/approve`);
  },
  rejectLeaveRequest: async (id: string, reason?: string) => {
    return apiClient.post<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}/reject`, { reason });
  },
};

