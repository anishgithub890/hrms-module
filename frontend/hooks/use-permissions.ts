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
    if (user && permissions.length === 0 && !isLoading) {
      fetchPermissions();
    } else if (!user) {
      clearPermissions();
    }
  }, [user, permissions.length, isLoading, fetchPermissions, clearPermissions]);

  // Listen for login event to refresh permissions after login
  useEffect(() => {
    const handleLogin = () => {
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

