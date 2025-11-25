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
    isCompanyAdmin,
  } = useAuthStore();

  // Note: AuthProvider in root layout already calls checkAuth() on mount
  // So we don't need to call it here to avoid duplicate calls
  // Only call checkAuth manually when needed (e.g., after login/logout)

  return {
    isAuthenticated,
    user,
    isLoading,
    checkAuth,
    isSuperAdmin,
    isCompanyAdmin,
  };
}

