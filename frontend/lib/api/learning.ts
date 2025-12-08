import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { Course, Enrollment } from '../types';

export type { Course, Enrollment };

export const learningApi = {
  // Courses
  getCourses: async (params?: PaginationParams & {
    search?: string;
    category?: string;
    level?: string;
    isPublished?: boolean;
    isMandatory?: boolean;
  }) => {
    return apiClient.get<ApiResponse<Course[]>>('/advanced-hrms/courses', params);
  },
  getCourse: async (id: string) => {
    return apiClient.get<ApiResponse<Course>>(`/advanced-hrms/courses/${id}`);
  },
  createCourse: async (data: Partial<Course>) => {
    return apiClient.post<ApiResponse<Course>>('/advanced-hrms/courses', data);
  },
  updateCourse: async (id: string, data: Partial<Course>) => {
    return apiClient.put<ApiResponse<Course>>(`/advanced-hrms/courses/${id}`, data);
  },
  deleteCourse: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/courses/${id}`);
  },
  // Enrollments
  getEnrollments: async (params?: PaginationParams & {
    courseId?: string;
    employeeId?: string;
    status?: string;
  }) => {
    return apiClient.get<ApiResponse<Enrollment[]>>('/advanced-hrms/enrollments', params);
  },
  getEnrollment: async (id: string) => {
    return apiClient.get<ApiResponse<Enrollment>>(`/advanced-hrms/enrollments/${id}`);
  },
  enrollEmployee: async (data: { courseId: string; employeeId: string }) => {
    return apiClient.post<ApiResponse<Enrollment>>('/advanced-hrms/enrollments', data);
  },
  updateEnrollment: async (id: string, data: Partial<Enrollment>) => {
    return apiClient.put<ApiResponse<Enrollment>>(`/advanced-hrms/enrollments/${id}`, data);
  },
  deleteEnrollment: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-hrms/enrollments/${id}`);
  },
};

