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

        // Handle 403 errors (license expiry, company inactive, etc.)
        if (error.response?.status === 403) {
          const errorMessage = (error.response?.data as any)?.message || '';
          
          // Check if it's a license expiry or company inactive error
          if (
            errorMessage.includes('license has expired') ||
            errorMessage.includes('Company is inactive') ||
            errorMessage.includes('Company license has expired')
          ) {
            if (typeof window !== 'undefined') {
              // Determine the message and type based on error
              const isLicenseExpired = errorMessage.includes('license has expired') || errorMessage.includes('Company license has expired');
              const expiryType = isLicenseExpired ? 'expired' : 'inactive';
              const message = isLicenseExpired
                ? 'Your company license has expired. Please contact your administrator to renew your license to continue using the system.'
                : 'Your company account is inactive. Please contact your administrator to restore access.';
              
              // Check if we've already shown the toast for this session
              const hasShownToast = sessionStorage.getItem('license_expiry_toast_shown') === 'true';
              
              // Store in localStorage for persistent blocking
              const existingMessage = localStorage.getItem('license_expiry_message');
              if (!existingMessage) {
                localStorage.setItem('license_expiry_message', message);
                localStorage.setItem('license_expiry_type', expiryType);
                
                // Dispatch custom event to trigger redirect (only once)
                window.dispatchEvent(new CustomEvent('license-expiry', {
                  detail: { message, type: expiryType }
                }));
                
                // Redirect to license expired page immediately
                if (window.location.pathname !== '/license-expired') {
                  window.location.href = '/license-expired';
                }
              } else {
                // If already stored, ensure we're on the license expired page
                if (window.location.pathname !== '/license-expired') {
                  window.location.href = '/license-expired';
                }
              }
              
              // Show error toast only once per session
              if (!hasShownToast && !this.licenseExpiryToastShown) {
                this.licenseExpiryToastShown = true;
                sessionStorage.setItem('license_expiry_toast_shown', 'true');
                
                toast.error(message, {
                  duration: 6000,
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
              
              // Create a custom error that won't be logged as a console error
              // but still allows components to handle it gracefully
              const customError = new Error(message);
              (customError as any).isLicenseExpiry = true;
              (customError as any).response = error.response;
              (customError as any).config = error.config;
              
              // Suppress console error for license expiry (we've already shown toast/banner)
              // Override toString and stack to prevent console logging
              customError.toString = () => '';
              customError.stack = undefined;
              
              // Return a rejected promise with the custom error
              // Components should check for isLicenseExpiry flag and handle silently
              return Promise.reject(customError);
            }
          }
        }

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

