'use client';

import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { X, AlertTriangle, Mail, Phone } from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth-store';

const LICENSE_EXPIRY_KEY = 'license_expiry_message';
const LICENSE_EXPIRY_TYPE_KEY = 'license_expiry_type';

export function LicenseExpiryBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [message, setMessage] = useState<string>('');
  const [expiryType, setExpiryType] = useState<'expired' | 'inactive' | null>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    // Check localStorage for license expiry message
    const storedMessage = localStorage.getItem(LICENSE_EXPIRY_KEY);
    const storedType = localStorage.getItem(LICENSE_EXPIRY_TYPE_KEY) as 'expired' | 'inactive' | null;
    
    if (storedMessage && storedType) {
      setMessage(storedMessage);
      setExpiryType(storedType);
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.removeItem(LICENSE_EXPIRY_KEY);
    localStorage.removeItem(LICENSE_EXPIRY_TYPE_KEY);
  };

  // Listen for license expiry events
  useEffect(() => {
    const handleLicenseExpiry = (event: CustomEvent) => {
      const { message: expiryMessage, type } = event.detail;
      setMessage(expiryMessage);
      setExpiryType(type);
      setIsVisible(true);
      localStorage.setItem(LICENSE_EXPIRY_KEY, expiryMessage);
      localStorage.setItem(LICENSE_EXPIRY_TYPE_KEY, type);
    };

    window.addEventListener('license-expiry' as any, handleLicenseExpiry as EventListener);
    
    return () => {
      window.removeEventListener('license-expiry' as any, handleLicenseExpiry as EventListener);
    };
  }, []);

  if (!isVisible || !message) {
    return null;
  }

  const getAdminContactInfo = () => {
    // Try to get admin contact from user data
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

  return (
    <Alert 
      variant="destructive" 
      className="mb-4 border-2 border-red-500 bg-red-50 dark:bg-red-950/20"
    >
      <AlertTriangle className="h-5 w-5 text-red-600" />
      <div className="flex-1">
        <AlertTitle className="text-red-900 dark:text-red-100 font-semibold mb-2">
          {expiryType === 'expired' 
            ? '⚠️ Company License Has Expired' 
            : '⚠️ Company Account Inactive'}
        </AlertTitle>
        <AlertDescription className="text-red-800 dark:text-red-200 space-y-3">
          <p className="font-medium">{message}</p>
          
          <div className="mt-3 p-3 bg-white/50 dark:bg-black/20 rounded-md border border-red-200 dark:border-red-800">
            <p className="text-sm font-semibold mb-2">Contact Your Company Administrator:</p>
            {(adminContact.email || adminContact.phone) ? (
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                {adminContact.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4" />
                    <a 
                      href={`mailto:${adminContact.email}?subject=License Renewal Request&body=Hello,%0D%0A%0D%0AOur company license has expired. Please renew it to restore access to the system.%0D%0A%0D%0AThank you.`}
                      className="text-red-700 dark:text-red-300 hover:underline font-medium"
                    >
                      {adminContact.email}
                    </a>
                  </div>
                )}
                {adminContact.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4" />
                    <a 
                      href={`tel:${adminContact.phone}`}
                      className="text-red-700 dark:text-red-300 hover:underline font-medium"
                    >
                      {adminContact.phone}
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-red-700 dark:text-red-300">
                Please contact your company administrator at {adminContact.companyName} to renew the license.
              </p>
            )}
          </div>
        </AlertDescription>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-red-600 hover:text-red-800 hover:bg-red-100"
        onClick={handleDismiss}
      >
        <X className="h-4 w-4" />
      </Button>
    </Alert>
  );
}

