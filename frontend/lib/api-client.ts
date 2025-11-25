import axios, { AxiosError, AxiosInstance } from 'axios';
import { cookieUtils } from './utils/cookies';
import { storageUtils } from './utils/storage';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3015/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // Important for cookies
    });

    // Request interceptor to add auth token from cookies
    this.client.interceptors.request.use(
      (config) => {
        if (typeof window !== 'undefined') {
          const token = cookieUtils.getToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
          // If data is FormData, remove Content-Type header to let browser set it with boundary
          if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
          }
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling and token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          // Try to refresh token
          const refreshToken = cookieUtils.getRefreshToken();
          if (refreshToken) {
            try {
              const response = await axios.post(
                `${API_BASE_URL}/auth/refresh`,
                { refreshToken },
                { withCredentials: true }
              );

              const { token: newToken, refreshToken: newRefreshToken } = response.data.data || {};

              if (newToken) {
                cookieUtils.setToken(newToken);
                if (newRefreshToken) {
                  cookieUtils.setRefreshToken(newRefreshToken);
                }

                // Retry original request with new token
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return this.client(originalRequest);
              }
            } catch (refreshError) {
              // Refresh failed - logout user
              if (typeof window !== 'undefined') {
                cookieUtils.clearAuth();
                storageUtils.clear();
                window.location.href = '/login';
              }
            }
          } else {
            // No refresh token - logout user
            if (typeof window !== 'undefined') {
              cookieUtils.clearAuth();
              storageUtils.clear();
              window.location.href = '/login';
            }
          }
        }

        return Promise.reject(error);
      }
    );
  }

  async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    // If responseType is blob, return the blob directly
    if (config?.responseType === 'blob') {
      return response.data as T;
    }
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  async patch<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.patch<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<T>(url);
    return response.data;
  }
}

export const apiClient = new ApiClient();

