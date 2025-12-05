import { apiClient } from '../api-client';
import { ApiResponse } from '../types';

export interface SystemSettings {
  apiBaseUrl: string;
  frontendUrl: string;
  superAdminFrontendUrl: string;
  sessionTimeout: number;
  maxLoginAttempts: number;
  passwordMinLength: number;
  requireTwoFactor: boolean;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpFrom?: string;
  enableGoogleOAuth: boolean;
  enableEmailVerification: boolean;
  enableApiKeys: boolean;
  maintenanceMode: boolean;
  maintenanceMessage?: string;
  databaseType: string;
  databaseUrl?: string;
  nodeEnv: string;
  version?: string;
}

export interface SystemHealth {
  database: {
    status: string;
    connected: boolean;
  };
  system: {
    totalCompanies: number;
    totalUsers: number;
    activeSessions: number;
    uptime: number;
    memoryUsage: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      external: number;
    };
  };
}

export interface DatabaseStats {
  companies: number;
  users: number;
  employees: number;
  leads: number;
  contacts: number;
  deals: number;
  apiKeys: number;
  notifications: number;
}

export interface SystemLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  changes: any;
  userId: string;
  createdAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    company?: {
      id: string;
      name: string;
    };
  };
}

export const settingsApi = {
  getSystemSettings: async () => {
    return apiClient.get<ApiResponse<SystemSettings>>('/super-admin/settings');
  },
  getSystemHealth: async () => {
    return apiClient.get<ApiResponse<SystemHealth>>('/super-admin/settings/health');
  },
  getSystemLogsSummary: async (limit?: number) => {
    return apiClient.get<ApiResponse<SystemLog[]>>('/super-admin/settings/logs', { limit });
  },
  getDatabaseStats: async () => {
    return apiClient.get<ApiResponse<DatabaseStats>>('/super-admin/settings/database-stats');
  },
};

