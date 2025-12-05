'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';

/**
 * Hook to initialize and check authentication status
 * Should be used in client components that need auth
 */
export function useAuth() {
  const {
    checkAuth,
    isAuthenticated,
    user,
    isLoading,
    isSuperAdmin,
  } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return {
    isAuthenticated,
    user,
    isLoading,
    checkAuth,
    isSuperAdmin,
  };
}

