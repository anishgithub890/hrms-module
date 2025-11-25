import { apiClient } from '../api-client';
import { ApiResponse } from '../types';
import axios from 'axios';
import { cookieUtils } from '../utils/cookies';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3015/api/v1';

export type EntityType = 'lead' | 'contact' | 'account' | 'deal' | 'employee' | 'attendance' | 'leaveRequest';

export interface ImportResult {
  totalRows: number;
  successRows: number;
  failedRows: number;
  errors: Array<{ row: number; error: string }>;
  importLogId: string;
}

export interface ExportResult {
  fileUrl: string;
  fileName: string;
  format: 'xlsx' | 'csv';
}

export interface ImportLog {
  id: string;
  entityType: EntityType;
  fileName: string;
  totalRows: number;
  successRows: number;
  failedRows: number;
  status: 'processing' | 'completed' | 'failed';
  errors: any[];
  createdAt: string;
}

export const importExportApi = {
  importData: async (file: File, entityType: EntityType): Promise<ImportResult> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('entityType', entityType);

    const response = await apiClient.post<ApiResponse<ImportResult>>(
      '/import-export/import',
      formData
    );
    return response.data!;
  },

  exportData: async (
    entityType: EntityType,
    format: 'xlsx' | 'csv' = 'xlsx',
    filters?: Record<string, any>
  ): Promise<Blob> => {
    const token = cookieUtils.getToken();
    const response = await axios.post(
      `${API_BASE_URL}/import-export/export`,
      { entityType, format, filters },
      {
        responseType: 'blob',
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
        withCredentials: true,
      }
    );
    return response.data as Blob;
  },

  getImportLogs: async (): Promise<ImportLog[]> => {
    const response = await apiClient.get<ApiResponse<ImportLog[]>>('/import-export/import-logs');
    return response.data!;
  },
};

