'use client';

import { AppSidebar } from './app-sidebar';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { useAuthStore } from '@/lib/store/auth-store';
import { useEffect, useState } from 'react';
import { NotificationBanner } from '@/components/notifications/notification-banner';
import { useIsMobile } from '@/hooks/use-mobile';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { checkAuth, isAuthenticated, isLoading } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [licenseExpired, setLicenseExpired] = useState(false);
  const isMobile = useIsMobile();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check authentication status on mount
    checkAuth();
    
    // Check for license expiry
    const checkLicenseExpiry = () => {
      if (typeof window !== 'undefined') {
        const licenseExpiryMessage = localStorage.getItem('license_expiry_message');
        if (licenseExpiryMessage) {
          setLicenseExpired(true);
          // Redirect to license expired page
          if (window.location.pathname !== '/license-expired') {
            window.location.href = '/license-expired';
          }
        } else {
          setLicenseExpired(false);
        }
      }
    };
    
    checkLicenseExpiry();
    
    // Listen for license expiry events
    const handleLicenseExpiry = () => {
      setLicenseExpired(true);
      if (window.location.pathname !== '/license-expired') {
        window.location.href = '/license-expired';
      }
    };
    
    // Listen for login event to refresh auth state
    const handleLogin = () => {
      console.log('Login event detected: refreshing auth state');
      checkAuth();
      // Re-check license expiry after login
      checkLicenseExpiry();
    };
    
    window.addEventListener('login', handleLogin);
    window.addEventListener('license-expiry', handleLicenseExpiry as EventListener);
    
    return () => {
      window.removeEventListener('login', handleLogin);
      window.removeEventListener('license-expiry', handleLicenseExpiry as EventListener);
    };
  }, [checkAuth]);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, middleware will redirect to login
  if (!isAuthenticated) {
    return null;
  }

  // If license is expired, redirect to license expired page
  if (licenseExpired && typeof window !== 'undefined' && window.location.pathname !== '/license-expired') {
    window.location.href = '/license-expired';
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          {isMobile && (
            <span className="ml-2 text-lg font-semibold">HRMS & CRM</span>
          )}
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-0">
            <div className="container mx-auto p-6">
              <NotificationBanner />
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

