export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  [key: string]: any;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  isCompanyAdmin: boolean;
  isSuperAdmin: boolean;
  twoFactorEnabled?: boolean;
  companyId: string;
  roleId: string;
  company?: Company;
  role?: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  logo?: string;
  website?: string;
  taxId?: string;
  maxUsers: number;
  currentUserCount: number;
  isActive: boolean;
  subscriptionPlan: string;
  licenseExpiryDate?: string;
  currency?: string;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users?: number;
    employees?: number;
    leads?: number;
    contacts?: number;
    deals?: number;
    accounts?: number;
  };
}

export interface Role {
  id: string;
  name: string;
  slug: string;
  description?: string;
  companyId: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

