import axios, { AxiosError, AxiosInstance } from 'axios';
import { cookieUtils } from './utils/cookies';
import { storageUtils } from './utils/storage';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3015/api/v1';

class ApiClient {
  private client: AxiosInstance;
  private licenseExpiryToastShown: boolean = false;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    // Request interceptor to add auth token from cookies
    this.client.interceptors.request.use(
      (config) => {
        if (typeof window !== 'undefined') {
          const token = cookieUtils.getToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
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

        // Handle 403 errors (license expiry, company inactive, etc.)
        if (error.response?.status === 403) {
          const errorMessage = (error.response?.data as any)?.message || '';
          
          // Check if it's a license expiry or company inactive error
          if (
            errorMessage.includes('license has expired') ||
            errorMessage.includes('Company is inactive') ||
            errorMessage.includes('Company license has expired')
          ) {
            // Log out user with appropriate message
            if (typeof window !== 'undefined') {
              // Determine the message based on error type
              const isLicenseExpired = errorMessage.includes('license has expired') || errorMessage.includes('Company license has expired');
              const message = isLicenseExpired
                ? 'Your company license has expired. You will be logged out. Please contact your administrator to renew your license.'
                : 'Your company account is inactive. You will be logged out. Please contact your administrator.';
              
              // Check if we've already shown the toast for this session
              const hasShownToast = sessionStorage.getItem('license_expiry_toast_shown') === 'true';
              
              // Show error toast only once per session
              if (!hasShownToast && !this.licenseExpiryToastShown) {
                this.licenseExpiryToastShown = true;
                sessionStorage.setItem('license_expiry_toast_shown', 'true');
                
                toast.error(message, {
                  duration: 5000,
                  icon: '⚠️',
                  style: {
                    background: '#fee2e2',
                    color: '#991b1b',
                    border: '1px solid #fca5a5',
                    padding: '16px',
                    fontSize: '14px',
                    maxWidth: '500px',
                  },
                });
              }
              
              // Clear auth data
              cookieUtils.clearAuth();
              storageUtils.clear();
              
              // Wait a bit so user can see the message, then redirect (only if not already redirecting)
              if (!sessionStorage.getItem('license_expiry_redirecting')) {
                sessionStorage.setItem('license_expiry_redirecting', 'true');
                setTimeout(() => {
                  window.location.href = `/login?error=${encodeURIComponent(message)}`;
                }, 2000);
              }
              
              return Promise.reject(error);
            }
          }
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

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

                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return this.client(originalRequest);
              }
            } catch (refreshError) {
              if (typeof window !== 'undefined') {
                cookieUtils.clearAuth();
                storageUtils.clear();
                window.location.href = '/login';
              }
            }
          } else {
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

