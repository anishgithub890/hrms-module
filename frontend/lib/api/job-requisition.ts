import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';

export interface JobRequisition {
  id: string;
  title: string;
  departmentId?: string;
  designationId?: string;
  jobProfileId?: string;
  positionId?: string;
  description?: string;
  requirements?: string;
  responsibilities?: string;
  location?: string;
  employmentType?: string;
  salaryRangeMin?: number;
  salaryRangeMax?: number;
  currency: string;
  status: string;
  priority: string;
  numberOfOpenings: number;
  filledPositions: number;
  hiringManagerId?: string;
  recruiterId?: string;
  postedDate?: string;
  closedDate?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  department?: {
    id: string;
    name: string;
  };
  designation?: {
    id: string;
    name: string;
  };
  _count?: {
    postings?: number;
    applications?: number;
  };
}

export const jobRequisitionApi = {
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
};

