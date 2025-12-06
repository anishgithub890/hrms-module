import { useEffect } from 'react';
import { usePermissionStore } from '@/lib/store/permission-store';
import { useAuthStore } from '@/lib/store/auth-store';

/**
 * Hook to check user permissions
 * Automatically fetches permissions when user is authenticated
 */
export function usePermissions() {
  const { user } = useAuthStore();
  const { 
    permissions, 
    isLoading, 
    error, 
    fetchPermissions, 
    hasPermission, 
    hasAnyPermission,
    hasModuleAccess,
    clearPermissions 
  } = usePermissionStore();

  // Fetch permissions when user is authenticated
  useEffect(() => {
    // Check if license is expired to prevent infinite retries
    const licenseExpiryMessage = typeof window !== 'undefined' 
      ? localStorage.getItem('license_expiry_message')
      : null;
    
    // If license is expired, don't try to fetch permissions
    if (licenseExpiryMessage) {
      return;
    }
    
    if (user && permissions.length === 0 && !isLoading && !error) {
      fetchPermissions();
    } else if (!user) {
      clearPermissions();
    }
  }, [user, permissions.length, isLoading, error, fetchPermissions, clearPermissions]);

  // Listen for login event to refresh permissions after login
  useEffect(() => {
    const handleLogin = () => {
      // Check if license is expired before refreshing
      const licenseExpiryMessage = typeof window !== 'undefined' 
        ? localStorage.getItem('license_expiry_message')
        : null;
      
      // If license is expired, don't try to fetch permissions
      if (licenseExpiryMessage) {
        return;
      }
      
      if (user && !isLoading) {
        console.log('Login event detected: refreshing permissions');
        // Clear existing permissions and fetch fresh ones immediately
        clearPermissions();
        fetchPermissions();
      }
    };

    window.addEventListener('login', handleLogin);
    return () => {
      window.removeEventListener('login', handleLogin);
    };
  }, [user, isLoading, fetchPermissions, clearPermissions]);

  return {
    permissions,
    isLoading,
    error,
    hasPermission,
    hasAnyPermission,
    hasModuleAccess,
    refreshPermissions: fetchPermissions,
  };
}

