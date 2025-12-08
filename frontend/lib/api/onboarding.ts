import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { OnboardingPlan, OnboardingInstance } from '../types';

export type { OnboardingPlan, OnboardingInstance };

export const onboardingApi = {
  // Onboarding Plans
  getOnboardingPlans: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
    departmentId?: string;
    designationId?: string;
  }) => {
    return apiClient.get<ApiResponse<OnboardingPlan[]>>('/advanced-hrms/onboarding-plans', params);
  },
  getOnboardingPlan: async (id: string) => {
    return apiClient.get<ApiResponse<OnboardingPlan>>(`/advanced-hrms/onboarding-plans/${id}`);
  },
  createOnboardingPlan: async (data: Partial<OnboardingPlan>) => {
    return apiClient.post<ApiResponse<OnboardingPlan>>('/advanced-hrms/onboarding-plans', data);
  },
  updateOnboardingPlan: async (id: string, data: Partial<OnboardingPlan>) => {
    return apiClient.put<ApiResponse<OnboardingPlan>>(`/advanced-hrms/onboarding-plans/${id}`, data);
  },
  deleteOnboardingPlan: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/onboarding-plans/${id}`);
  },
  // Onboarding Instances
  getOnboardingInstances: async (params?: PaginationParams & {
    employeeId?: string;
    planId?: string;
    status?: string;
  }) => {
    return apiClient.get<ApiResponse<OnboardingInstance[]>>('/advanced-hrms/onboarding-instances', params);
  },
  getOnboardingInstance: async (id: string) => {
    return apiClient.get<ApiResponse<OnboardingInstance>>(`/advanced-hrms/onboarding-instances/${id}`);
  },
  createOnboardingInstance: async (data: Partial<OnboardingInstance>) => {
    return apiClient.post<ApiResponse<OnboardingInstance>>('/advanced-hrms/onboarding-instances', data);
  },
  updateOnboardingInstance: async (id: string, data: Partial<OnboardingInstance>) => {
    return apiClient.put<ApiResponse<OnboardingInstance>>(`/advanced-hrms/onboarding-instances/${id}`, data);
  },
  deleteOnboardingInstance: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/onboarding-instances/${id}`);
  },
};

