import { apiClient } from '../api-client';
import { Position, JobProfile, CostCenter, OrganizationalUnit, ApiResponse, PaginationParams } from '../types';

export const organizationalManagementApi = {
  // ==================== POSITIONS ====================
  createPosition: async (data: {
    code: string;
    title: string;
    jobProfileId?: string;
    departmentId?: string;
    costCenterId?: string;
    reportsToId?: string;
    employeeId?: string;
    status?: string;
    isActive?: boolean;
    startDate?: string;
    endDate?: string;
  }): Promise<Position> => {
    const response = await apiClient.post<ApiResponse<Position>>('/extended-hrms/positions', data);
    if (!response.data) throw new Error('Failed to create position');
    return response.data;
  },

  getPositions: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    departmentId?: string;
    costCenterId?: string;
    isActive?: boolean;
  }): Promise<{ positions: Position[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<Position[]>>('/extended-hrms/positions', { params });
    return {
      positions: response.data || [],
      pagination: response.pagination,
    };
  },

  getPositionById: async (id: string): Promise<Position> => {
    const response = await apiClient.get<ApiResponse<Position>>(`/extended-hrms/positions/${id}`);
    if (!response.data) throw new Error('Position not found');
    return response.data;
  },

  updatePosition: async (id: string, data: {
    code?: string;
    title?: string;
    jobProfileId?: string;
    departmentId?: string;
    costCenterId?: string;
    reportsToId?: string;
    employeeId?: string;
    status?: string;
    isActive?: boolean;
    startDate?: string;
    endDate?: string;
  }): Promise<Position> => {
    const response = await apiClient.put<ApiResponse<Position>>(`/extended-hrms/positions/${id}`, data);
    if (!response.data) throw new Error('Failed to update position');
    return response.data;
  },

  deletePosition: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/positions/${id}`);
  },

  // ==================== JOB PROFILES ====================
  createJobProfile: async (data: {
    code: string;
    title: string;
    description?: string;
    requirements?: string;
    responsibilities?: string;
    qualifications?: string;
    experienceLevel?: string;
    salaryRangeMin?: number;
    salaryRangeMax?: number;
    currency?: string;
    isActive?: boolean;
  }): Promise<JobProfile> => {
    const response = await apiClient.post<ApiResponse<JobProfile>>('/extended-hrms/job-profiles', data);
    if (!response.data) throw new Error('Failed to create job profile');
    return response.data;
  },

  getJobProfiles: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
    experienceLevel?: string;
  }): Promise<{ profiles: JobProfile[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<JobProfile[]>>('/extended-hrms/job-profiles', { params });
    return {
      profiles: response.data || [],
      pagination: response.pagination,
    };
  },

  getJobProfileById: async (id: string): Promise<JobProfile> => {
    const response = await apiClient.get<ApiResponse<JobProfile>>(`/extended-hrms/job-profiles/${id}`);
    if (!response.data) throw new Error('Job profile not found');
    return response.data;
  },

  updateJobProfile: async (id: string, data: {
    code?: string;
    title?: string;
    description?: string;
    requirements?: string;
    responsibilities?: string;
    qualifications?: string;
    experienceLevel?: string;
    salaryRangeMin?: number;
    salaryRangeMax?: number;
    currency?: string;
    isActive?: boolean;
  }): Promise<JobProfile> => {
    const response = await apiClient.put<ApiResponse<JobProfile>>(`/extended-hrms/job-profiles/${id}`, data);
    if (!response.data) throw new Error('Failed to update job profile');
    return response.data;
  },

  deleteJobProfile: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/job-profiles/${id}`);
  },

  // ==================== COST CENTERS ====================
  createCostCenter: async (data: {
    code: string;
    name: string;
    description?: string;
    parentId?: string;
    managerId?: string;
    isActive?: boolean;
  }): Promise<CostCenter> => {
    const response = await apiClient.post<ApiResponse<CostCenter>>('/extended-hrms/cost-centers', data);
    if (!response.data) throw new Error('Failed to create cost center');
    return response.data;
  },

  getCostCenters: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
    parentId?: string;
  }): Promise<{ costCenters: CostCenter[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<CostCenter[]>>('/extended-hrms/cost-centers', { params });
    return {
      costCenters: response.data || [],
      pagination: response.pagination,
    };
  },

  getCostCenterById: async (id: string): Promise<CostCenter> => {
    const response = await apiClient.get<ApiResponse<CostCenter>>(`/extended-hrms/cost-centers/${id}`);
    if (!response.data) throw new Error('Cost center not found');
    return response.data;
  },

  updateCostCenter: async (id: string, data: {
    code?: string;
    name?: string;
    description?: string;
    parentId?: string;
    managerId?: string;
    isActive?: boolean;
  }): Promise<CostCenter> => {
    const response = await apiClient.put<ApiResponse<CostCenter>>(`/extended-hrms/cost-centers/${id}`, data);
    if (!response.data) throw new Error('Failed to update cost center');
    return response.data;
  },

  deleteCostCenter: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/cost-centers/${id}`);
  },

  // ==================== ORGANIZATIONAL UNITS ====================
  createOrganizationalUnit: async (data: {
    code: string;
    name: string;
    type?: string;
    parentId?: string;
    managerId?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<OrganizationalUnit> => {
    const response = await apiClient.post<ApiResponse<OrganizationalUnit>>('/extended-hrms/organizational-units', data);
    if (!response.data) throw new Error('Failed to create organizational unit');
    return response.data;
  },

  getOrganizationalUnits: async (params?: PaginationParams & {
    search?: string;
    isActive?: boolean;
    type?: string;
    parentId?: string;
  }): Promise<{ units: OrganizationalUnit[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<OrganizationalUnit[]>>('/extended-hrms/organizational-units', { params });
    return {
      units: response.data || [],
      pagination: response.pagination,
    };
  },

  getOrganizationalUnitById: async (id: string): Promise<OrganizationalUnit> => {
    const response = await apiClient.get<ApiResponse<OrganizationalUnit>>(`/extended-hrms/organizational-units/${id}`);
    if (!response.data) throw new Error('Organizational unit not found');
    return response.data;
  },

  updateOrganizationalUnit: async (id: string, data: {
    code?: string;
    name?: string;
    type?: string;
    parentId?: string;
    managerId?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<OrganizationalUnit> => {
    const response = await apiClient.put<ApiResponse<OrganizationalUnit>>(`/extended-hrms/organizational-units/${id}`, data);
    if (!response.data) throw new Error('Failed to update organizational unit');
    return response.data;
  },

  deleteOrganizationalUnit: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/extended-hrms/organizational-units/${id}`);
  },
};

