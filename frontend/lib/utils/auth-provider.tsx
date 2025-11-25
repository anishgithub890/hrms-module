'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';

/**
 * Auth Provider Component
 * Initializes authentication state from cookies and localStorage
 * Should be used in the root layout
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Initialize auth state on mount (only once)
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  return <>{children}</>;
}

