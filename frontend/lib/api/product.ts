import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  price: number;
  currency: string;
  cost?: number;
  category?: string;
  isActive: boolean;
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
}

export const productApi = {
  getProducts: async (params?: PaginationParams & {
    search?: string;
    category?: string;
    isActive?: boolean;
  }) => {
    return apiClient.get<ApiResponse<Product[]>>('/products', params);
  },
  getProduct: async (id: string) => {
    return apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  },
  createProduct: async (data: Partial<Product>) => {
    return apiClient.post<ApiResponse<Product>>('/products', data);
  },
  updateProduct: async (id: string, data: Partial<Product>) => {
    return apiClient.put<ApiResponse<Product>>(`/products/${id}`, data);
  },
  deleteProduct: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/products/${id}`);
  },
};

