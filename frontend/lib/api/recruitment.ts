import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { JobRequisition, Candidate, Application } from '../types';

export type { JobRequisition, Candidate, Application };

export const recruitmentApi = {
  // Job Requisitions
  getJobRequisitions: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    departmentId?: string;
    designationId?: string;
    hiringManagerId?: string;
  }) => {
    return apiClient.get<ApiResponse<JobRequisition[]>>('/advanced-hrms/job-requisitions', params);
  },
  getJobRequisition: async (id: string) => {
    return apiClient.get<ApiResponse<JobRequisition>>(`/advanced-hrms/job-requisitions/${id}`);
  },
  createJobRequisition: async (data: Partial<JobRequisition>) => {
    return apiClient.post<ApiResponse<JobRequisition>>('/advanced-hrms/job-requisitions', data);
  },
  updateJobRequisition: async (id: string, data: Partial<JobRequisition>) => {
    return apiClient.put<ApiResponse<JobRequisition>>(`/advanced-hrms/job-requisitions/${id}`, data);
  },
  deleteJobRequisition: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/job-requisitions/${id}`);
  },
  // Candidates
  getCandidates: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    source?: string;
  }) => {
    return apiClient.get<ApiResponse<Candidate[]>>('/advanced-hrms/candidates', params);
  },
  getCandidate: async (id: string) => {
    return apiClient.get<ApiResponse<Candidate>>(`/advanced-hrms/candidates/${id}`);
  },
  createCandidate: async (data: Partial<Candidate>) => {
    return apiClient.post<ApiResponse<Candidate>>('/advanced-hrms/candidates', data);
  },
  updateCandidate: async (id: string, data: Partial<Candidate>) => {
    return apiClient.put<ApiResponse<Candidate>>(`/advanced-hrms/candidates/${id}`, data);
  },
  deleteCandidate: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/candidates/${id}`);
  },
  // Applications
  getApplications: async (params?: PaginationParams & {
    requisitionId?: string;
    candidateId?: string;
    status?: string;
  }) => {
    return apiClient.get<ApiResponse<Application[]>>('/advanced-hrms/applications', params);
  },
  getApplication: async (id: string) => {
    return apiClient.get<ApiResponse<Application>>(`/advanced-hrms/applications/${id}`);
  },
  createApplication: async (data: Partial<Application>) => {
    return apiClient.post<ApiResponse<Application>>('/advanced-hrms/applications', data);
  },
  updateApplication: async (id: string, data: Partial<Application>) => {
    return apiClient.put<ApiResponse<Application>>(`/advanced-hrms/applications/${id}`, data);
  },
  deleteApplication: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/applications/${id}`);
  },
};

