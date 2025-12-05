'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { usePermissions } from '@/hooks/use-permissions';
import { useAuthStore } from '@/lib/store/auth-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldX, Home, ArrowLeft } from 'lucide-react';

interface PermissionGuardProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  requiredModule?: string;
  fallback?: React.ReactNode;
}

/**
 * Permission Guard Component
 * Protects routes/components by checking user permissions
 * Shows dynamic "Access Denied" message on the current page instead of redirecting
 * This component should be used INSIDE MainLayout to show the message within the page context
 * 
 * IMPORTANT: Only shows permission guard after:
 * 1. Component is mounted (client-side only)
 * 2. User is authenticated
 * 3. Permissions are loaded
 * 4. Permission check is complete
 */
export function PermissionGuard({
  children,
  requiredPermissions = [],
  requiredModule,
  fallback,
}: PermissionGuardProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { hasPermission, hasAnyPermission, hasModuleAccess, isLoading: permissionsLoading, permissions } = usePermissions();
  const { user, isAuthenticated, isLoading: authLoading, isSuperAdmin } = useAuthStore();

  // Ensure component only renders permission checks on client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  // During SSR or before mount, render children to avoid hydration mismatch
  // MainLayout will handle authentication redirects
  if (!mounted) {
    return <>{children}</>;
  }

  // Don't show anything if user is not authenticated or auth is loading
  // Let MainLayout handle authentication redirect
  if (authLoading || !isAuthenticated || !user) {
    return null;
  }

  // Show loading state if:
  // 1. Permissions are currently loading
  // 2. Permissions haven't been fetched yet (empty array means not loaded)
  // We need to wait for permissions to be loaded before checking
  // Only check if we have a user and permissions should exist
  const shouldWaitForPermissions = user && (permissionsLoading || (permissions.length === 0 && !permissionsLoading));
  
  if (shouldWaitForPermissions) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  // Super Admin always has access
  if (isSuperAdmin()) {
    return <>{children}</>;
  }

  // Check module access
  if (requiredModule && !hasModuleAccess(requiredModule)) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-destructive/10">
                <ShieldX className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle className="text-2xl">Access Denied</CardTitle>
            </div>
            <CardDescription className="text-base mt-2">
              You don't have permission to access this module. Please contact your administrator if you believe this is an error.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={() => router.push('/dashboard')} className="w-full" size="lg">
              <Home className="mr-2 h-4 w-4" />
              Go to Dashboard
            </Button>
            <Button 
              onClick={() => router.back()} 
              variant="outline" 
              className="w-full"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check specific permissions
  if (requiredPermissions.length > 0 && !hasAnyPermission(requiredPermissions)) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    // Get the permission names for better error message
    const permissionNames = requiredPermissions.map(perm => {
      // Convert slug to readable format (e.g., "crm:leads:view" -> "View Leads")
      const parts = perm.split(':');
      return parts[parts.length - 1].charAt(0).toUpperCase() + parts[parts.length - 1].slice(1);
    }).join(', ');

    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-destructive/10">
                <ShieldX className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle className="text-2xl">Access Denied</CardTitle>
            </div>
            <CardDescription className="text-base mt-2">
              You don't have the required permissions to access this page.
              {requiredPermissions.length > 0 && (
                <span className="block mt-2 text-sm text-muted-foreground">
                  Required: {permissionNames}
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={() => router.push('/dashboard')} className="w-full" size="lg">
              <Home className="mr-2 h-4 w-4" />
              Go to Dashboard
            </Button>
            <Button 
              onClick={() => router.back()} 
              variant="outline" 
              className="w-full"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // User has required permissions
  return <>{children}</>;
}

