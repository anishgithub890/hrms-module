import { apiClient } from '../api-client';
import { ApiResponse, Employee, Department, Designation, Attendance, LeaveRequest, Payroll, PayrollTransaction, PaginationParams, FilterParams } from '../types';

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

  // Designations
  getDesignations: async (departmentId?: string) => {
    return apiClient.get<ApiResponse<Designation[]>>('/hrms/designations', departmentId ? { departmentId } : undefined);
  },
  getDesignation: async (id: string) => {
    return apiClient.get<ApiResponse<Designation>>(`/hrms/designations/${id}`);
  },
  createDesignation: async (data: Partial<Designation>) => {
    return apiClient.post<ApiResponse<Designation>>('/hrms/designations', data);
  },
  updateDesignation: async (id: string, data: Partial<Designation>) => {
    return apiClient.put<ApiResponse<Designation>>(`/hrms/designations/${id}`, data);
  },
  deleteDesignation: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/hrms/designations/${id}`);
  },

  // Attendance
  getAttendance: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Attendance[]>>('/hrms/attendance', { params });
  },
  getAttendanceRecord: async (id: string) => {
    return apiClient.get<ApiResponse<Attendance>>(`/hrms/attendance/${id}`);
  },
  createAttendance: async (data: Partial<Attendance>) => {
    return apiClient.post<ApiResponse<Attendance>>('/hrms/attendance', data);
  },
  updateAttendance: async (id: string, data: Partial<Attendance>) => {
    return apiClient.put<ApiResponse<Attendance>>(`/hrms/attendance/${id}`, data);
  },
  deleteAttendance: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/hrms/attendance/${id}`);
  },
  checkIn: async (employeeId?: string) => {
    return apiClient.post<ApiResponse<Attendance>>('/hrms/attendance/check-in', { employeeId });
  },
  checkOut: async (employeeId?: string) => {
    return apiClient.post<ApiResponse<Attendance>>('/hrms/attendance/check-out', { employeeId });
  },

  // Leave Requests
  getLeaveRequests: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<LeaveRequest[]>>('/hrms/leave-requests', { params });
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
  deleteLeaveRequest: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/hrms/leave-requests/${id}`);
  },
  approveLeaveRequest: async (id: string) => {
    return apiClient.post<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}/approve`);
  },
  rejectLeaveRequest: async (id: string, reason?: string) => {
    return apiClient.post<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}/reject`, { rejectionReason: reason });
  },
  cancelLeaveRequest: async (id: string) => {
    return apiClient.post<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}/cancel`);
  },
  updateLeaveRequestStatus: async (id: string, status: 'pending' | 'approved' | 'rejected' | 'cancelled', rejectionReason?: string) => {
    return apiClient.patch<ApiResponse<LeaveRequest>>(`/hrms/leave-requests/${id}/status`, { status, rejectionReason });
  },

  // Payroll
  getPayrolls: async (params?: PaginationParams & FilterParams) => {
    return apiClient.get<ApiResponse<Payroll[]>>('/hrms/payrolls', { params });
  },
  getPayroll: async (id: string) => {
    return apiClient.get<ApiResponse<Payroll>>(`/hrms/payrolls/${id}`);
  },
  createPayroll: async (data: Partial<Payroll>) => {
    return apiClient.post<ApiResponse<Payroll>>('/hrms/payrolls', data);
  },
  updatePayroll: async (id: string, data: Partial<Payroll>) => {
    return apiClient.put<ApiResponse<Payroll>>(`/hrms/payrolls/${id}`, data);
  },
  deletePayroll: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/hrms/payrolls/${id}`);
  },
  processPayroll: async (id: string) => {
    return apiClient.post<ApiResponse<Payroll>>(`/hrms/payrolls/${id}/process`);
  },
  markPayrollAsPaid: async (id: string) => {
    return apiClient.post<ApiResponse<Payroll>>(`/hrms/payrolls/${id}/mark-paid`);
  },

  // Payroll Transaction Linking
  linkTransactionToPayroll: async (payrollId: string, transactionType: string, transactionId: string, amount?: number, notes?: string) => {
    return apiClient.post<ApiResponse<PayrollTransaction>>(`/hrms/payrolls/${payrollId}/link-transaction`, {
      transactionType,
      transactionId,
      amount,
      notes,
    });
  },
  unlinkTransactionFromPayroll: async (payrollId: string, transactionType: string, transactionId: string) => {
    return apiClient.post<ApiResponse>(`/hrms/payrolls/${payrollId}/unlink-transaction`, {
      transactionType,
      transactionId,
    });
  },
  getPayrollTransactions: async (payrollId: string) => {
    return apiClient.get<ApiResponse<PayrollTransaction[]>>(`/hrms/payrolls/${payrollId}/transactions`);
  },

  // Employee-User Linking
  linkEmployeeToUser: async (employeeId: string, userId: string) => {
    return apiClient.post<ApiResponse<Employee>>(`/hrms/employees/${employeeId}/link-user`, { userId });
  },
  unlinkEmployeeFromUser: async (employeeId: string) => {
    return apiClient.post<ApiResponse<Employee>>(`/hrms/employees/${employeeId}/unlink-user`);
  },

  // Scheduled Payroll
  schedulePayroll: async (payrollId: string, scheduledAt: string) => {
    return apiClient.post<ApiResponse<Payroll>>(`/hrms/payrolls/${payrollId}/schedule`, { scheduledAt });
  },
  cancelScheduledPayroll: async (payrollId: string) => {
    return apiClient.post<ApiResponse<Payroll>>(`/hrms/payrolls/${payrollId}/cancel-schedule`);
  },
  getScheduledPayrolls: async (params?: PaginationParams) => {
    return apiClient.get<ApiResponse<Payroll[]>>('/hrms/payrolls/scheduled', { params });
  },
  schedulePayment: async (payrollId: string, paymentScheduledAt: string) => {
    return apiClient.post<ApiResponse<Payroll>>(`/hrms/payrolls/${payrollId}/schedule-payment`, { paymentScheduledAt });
  },
  cancelScheduledPayment: async (payrollId: string) => {
    return apiClient.post<ApiResponse<Payroll>>(`/hrms/payrolls/${payrollId}/cancel-schedule-payment`);
  },
};

