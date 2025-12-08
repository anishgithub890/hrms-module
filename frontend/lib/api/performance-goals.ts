import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { PerformanceCycle, PerformanceReview, Goal } from '../types';

export type { PerformanceCycle, PerformanceReview, Goal };

export const performanceGoalsApi = {
  // Performance Cycles
  getPerformanceCycles: async (params?: PaginationParams & {
    status?: string;
    type?: string;
  }) => {
    return apiClient.get<ApiResponse<PerformanceCycle[]>>('/advanced-hrms/performance-cycles', params);
  },
  getPerformanceCycle: async (id: string) => {
    return apiClient.get<ApiResponse<PerformanceCycle>>(`/advanced-hrms/performance-cycles/${id}`);
  },
  createPerformanceCycle: async (data: Partial<PerformanceCycle>) => {
    return apiClient.post<ApiResponse<PerformanceCycle>>('/advanced-hrms/performance-cycles', data);
  },
  updatePerformanceCycle: async (id: string, data: Partial<PerformanceCycle>) => {
    return apiClient.put<ApiResponse<PerformanceCycle>>(`/advanced-hrms/performance-cycles/${id}`, data);
  },
  deletePerformanceCycle: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/performance-cycles/${id}`);
  },
  // Performance Reviews
  getPerformanceReviews: async (params?: PaginationParams & {
    employeeId?: string;
    cycleId?: string;
    status?: string;
    reviewerId?: string;
  }) => {
    return apiClient.get<ApiResponse<PerformanceReview[]>>('/advanced-hrms/performance-reviews', params);
  },
  getPerformanceReview: async (id: string) => {
    return apiClient.get<ApiResponse<PerformanceReview>>(`/advanced-hrms/performance-reviews/${id}`);
  },
  createPerformanceReview: async (data: Partial<PerformanceReview>) => {
    return apiClient.post<ApiResponse<PerformanceReview>>('/advanced-hrms/performance-reviews', data);
  },
  updatePerformanceReview: async (id: string, data: Partial<PerformanceReview>) => {
    return apiClient.put<ApiResponse<PerformanceReview>>(`/advanced-hrms/performance-reviews/${id}`, data);
  },
  deletePerformanceReview: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/performance-reviews/${id}`);
  },
  // Goals
  getGoals: async (params?: PaginationParams & {
    employeeId?: string;
    cycleId?: string;
    reviewId?: string;
    status?: string;
    type?: string;
  }) => {
    return apiClient.get<ApiResponse<Goal[]>>('/advanced-hrms/goals', params);
  },
  getGoal: async (id: string) => {
    return apiClient.get<ApiResponse<Goal>>(`/advanced-hrms/goals/${id}`);
  },
  createGoal: async (data: Partial<Goal>) => {
    return apiClient.post<ApiResponse<Goal>>('/advanced-hrms/goals', data);
  },
  updateGoal: async (id: string, data: Partial<Goal>) => {
    return apiClient.put<ApiResponse<Goal>>(`/advanced-hrms/goals/${id}`, data);
  },
  deleteGoal: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/goals/${id}`);
  },
};

