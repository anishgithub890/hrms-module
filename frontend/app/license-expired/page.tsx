'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Mail, Phone, LogOut } from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth-store';
import { cookieUtils } from '@/lib/utils/cookies';
import { storageUtils } from '@/lib/utils/storage';
import Link from 'next/link';

export default function LicenseExpiredPage() {
  const { user, logout } = useAuthStore();
  const [message, setMessage] = useState<string>('');
  const [expiryType, setExpiryType] = useState<'expired' | 'inactive' | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Get license expiry message from localStorage
    const storedMessage = localStorage.getItem('license_expiry_message');
    const storedType = localStorage.getItem('license_expiry_type') as 'expired' | 'inactive' | null;
    
    if (storedMessage && storedType) {
      setMessage(storedMessage);
      setExpiryType(storedType);
    } else {
      // Default message if not found
      setMessage('Your company license has expired. Please contact your administrator to renew your license.');
      setExpiryType('expired');
    }
  }, []);

  const handleLogout = () => {
    // Clear all auth data
    cookieUtils.clearAuth();
    storageUtils.clear();
    localStorage.removeItem('license_expiry_message');
    localStorage.removeItem('license_expiry_type');
    sessionStorage.removeItem('license_expiry_toast_shown');
    logout();
    
    // Redirect to login
    window.location.href = '/login';
  };

  const getAdminContactInfo = () => {
    if (!mounted) {
      // During SSR, return default values to prevent hydration mismatch
      return {
        email: null,
        phone: null,
        companyName: 'your company',
      };
    }
    
    if (user?.company) {
      return {
        email: user.company.email || null,
        phone: user.company.phone || null,
        companyName: user.company.name || 'your company',
      };
    }
    return {
      email: null,
      phone: null,
      companyName: 'your company',
    };
  };

  const adminContact = getAdminContactInfo();

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-2xl border-2 border-red-500">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-4 bg-red-100 dark:bg-red-900/20 rounded-full">
              <AlertTriangle className="h-12 w-12 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-red-900 dark:text-red-100">
            {expiryType === 'expired' 
              ? '⚠️ Company License Has Expired' 
              : '⚠️ Company Account Inactive'}
          </CardTitle>
          <CardDescription className="text-lg text-red-800 dark:text-red-200">
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert variant="destructive" className="border-2">
            <AlertTriangle className="h-5 w-5" />
            <AlertTitle className="font-semibold">Access Restricted</AlertTitle>
            <AlertDescription>
              You cannot access the application until your company license is renewed. 
              Please contact your company administrator to resolve this issue.
            </AlertDescription>
          </Alert>

          {(adminContact.email || adminContact.phone) && (
            <div className="p-4 bg-muted rounded-lg border">
              <h3 className="font-semibold mb-3">Contact Your Company Administrator:</h3>
              <div className="space-y-3">
                {adminContact.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Email</p>
                      <a 
                        href={`mailto:${adminContact.email}?subject=License Renewal Request&body=Hello,%0D%0A%0D%0AOur company license has expired. Please renew it to restore access to the system.%0D%0A%0D%0AThank you.`}
                        className="text-primary hover:underline font-medium"
                      >
                        {adminContact.email}
                      </a>
                    </div>
                  </div>
                )}
                {adminContact.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <a 
                        href={`tel:${adminContact.phone}`}
                        className="text-primary hover:underline font-medium"
                      >
                        {adminContact.phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full sm:w-auto"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Log Out
            </Button>
            <Button
              variant="default"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto"
            >
              Refresh Page
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            If your license has been renewed, please log out and log back in to restore access.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

