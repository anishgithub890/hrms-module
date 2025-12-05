'use client';

import { useState, useEffect, useRef } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings as SettingsIcon, Save, Globe, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { companyApi } from '@/lib/api/company';
import toast from 'react-hot-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrency } from '@/lib/contexts/currency-context';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function SettingsPage() {
  const { user, isCompanyAdmin, isSuperAdmin } = useAuth();
  const { currencies, setCurrency, currency: currentCurrency, getExchangeRate, convertCurrency, reloadCurrency, isLoading: currencyLoading } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currency, setCurrencyState] = useState<string>('AED');
  const [showConvertDialog, setShowConvertDialog] = useState(false);
  const [pendingCurrency, setPendingCurrency] = useState<string | null>(null);
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [converting, setConverting] = useState(false);

  const canManage = isCompanyAdmin() || isSuperAdmin();
  const hasInitializedRef = useRef(false);

  // Wait for currency context to load, then sync currency state
  useEffect(() => {
    // Only initialize once when currency context is ready
    if (!currencyLoading && currentCurrency && !hasInitializedRef.current) {
      console.log('Settings: Initializing currency from context:', currentCurrency);
      setCurrencyState(currentCurrency);
      setLoading(false);
      hasInitializedRef.current = true;
    } else if (!currencyLoading && !currentCurrency && !hasInitializedRef.current) {
      // Currency context loaded but no currency found, use default
      console.log('Settings: No currency in context, using default');
      setCurrencyState('AED');
      setLoading(false);
      hasInitializedRef.current = true;
    }
  }, [currencyLoading, currentCurrency]);

  // Always sync with currency context when it changes (after initial load)
  useEffect(() => {
    if (hasInitializedRef.current && currentCurrency && currentCurrency !== currency) {
      console.log('Settings: Syncing currency with context:', currentCurrency);
      setCurrencyState(currentCurrency);
    }
  }, [currentCurrency, currency]);

  // Fallback: Stop loading after 5 seconds if still loading (shouldn't happen, but safety net)
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading && !currencyLoading) {
        console.warn('Settings page loading timeout - stopping loading state');
        // Use currency from context if available, otherwise default
        if (currentCurrency) {
          setCurrencyState(currentCurrency);
        }
        setLoading(false);
        hasInitializedRef.current = true;
      }
    }, 5000);

    return () => clearTimeout(timeout);
  }, [loading, currencyLoading, currentCurrency]);

  // Handle currency selection change
  const handleCurrencyChange = async (newCurrency: string) => {
    if (newCurrency === currency) return;

    // If currency is different from current company currency, show conversion dialog
    if (currentCurrency && currentCurrency !== newCurrency) {
      // Fetch exchange rate
      try {
        const rate = await getExchangeRate(currentCurrency, newCurrency);
        setExchangeRate(rate);
        setPendingCurrency(newCurrency);
        setShowConvertDialog(true);
      } catch (error: any) {
        console.error('Failed to fetch exchange rate:', error);
        // If exchange rate not found, use default rate of 1 and show warning
        if (error.response?.status === 404) {
          toast.error(`Exchange rate not found for ${currentCurrency} to ${newCurrency}. Please add exchange rates in the system.`);
          setExchangeRate(1); // Use default rate
        } else {
          setExchangeRate(null);
        }
        setPendingCurrency(newCurrency);
        setShowConvertDialog(true);
      }
    } else {
      // First time setting currency or same as current, just update
      setCurrencyState(newCurrency);
    }
  };

  // Handle currency conversion confirmation
  const handleConvertConfirm = async (shouldConvert: boolean) => {
    if (!pendingCurrency) return;

    setConverting(true);
    try {
      const userCompanyId = user?.companyId || user?.company?.id;
      
      if (!userCompanyId) {
        toast.error('Company information not available');
        setShowConvertDialog(false);
        setConverting(false);
        return;
      }

      // Update currency
      await companyApi.updateMyCompany({
        currency: pendingCurrency,
      });

      // If user wants to convert amounts and we have an exchange rate
      if (shouldConvert && exchangeRate && exchangeRate !== 1) {
        // Note: Actual conversion of database records would require backend API
        // For now, we'll just update the currency and show a message
        toast.success(
          `Currency updated to ${pendingCurrency}. Exchange rate: ${exchangeRate.toFixed(4)}. ` +
          `Note: Existing records will keep their original currency. New records will use ${pendingCurrency}.`
        );
      } else {
        toast.success(`Currency updated to ${pendingCurrency}. Existing records will keep their original currency.`);
      }

      // Update currency context - this will trigger reload and events
      await setCurrency(pendingCurrency as any);
      // State will sync automatically via useEffect when context updates
      
      // Force reload currency from API to ensure all components get the update
      await new Promise(resolve => setTimeout(resolve, 300));
      await reloadCurrency();
      
      // Ensure local state is synced after reload
      const updatedResponse = await companyApi.getMyCompany();
      if (updatedResponse?.success && updatedResponse.data?.currency) {
        setCurrencyState(updatedResponse.data.currency);
      } else {
        setCurrencyState(pendingCurrency);
      }
      
      setShowConvertDialog(false);
      setPendingCurrency(null);
      setExchangeRate(null);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update currency';
      toast.error(errorMessage);
    } finally {
      setConverting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Get companyId from user.companyId or user.company.id
    const userCompanyId = user?.companyId || user?.company?.id;
    
    // Basic validation - let backend handle permission checks
    if (!userCompanyId) {
      toast.error('Company information not available. Please ensure you are associated with a company.');
      return;
    }

    // If currency changed from current, show conversion dialog
    if (currentCurrency && currency !== currentCurrency) {
      await handleCurrencyChange(currency);
      return;
    }

    // If currency hasn't changed or no current currency, just save
    setSaving(true);
    try {
      await companyApi.updateMyCompany({
        currency: currency,
      });

      // Update currency context - this will sync state automatically
      await setCurrency(currency as any);
      
      // Reload to ensure sync
      await reloadCurrency();
      
      // Verify the update
      const updatedResponse = await companyApi.getMyCompany();
      if (updatedResponse?.success && updatedResponse.data?.currency) {
        setCurrencyState(updatedResponse.data.currency);
      }
      
      toast.success('Currency updated successfully');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update currency';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (!canManage) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-muted-foreground">You do not have permission to access this page</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Show loading only if currency context is still loading
  if (currencyLoading || (loading && !hasInitializedRef.current)) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading settings...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <SettingsIcon className="h-6 w-6 text-primary" />
            </div>
            Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Configure application settings and preferences
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Default Currency
              </CardTitle>
              <CardDescription>
                Set the default currency for financial transactions and reports across the system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currency">System Default Currency</Label>
                <Select
                  value={currency}
                  onValueChange={(value) => {
                    setCurrencyState(value);
                    // Trigger conversion dialog if currency is different from current
                    if (currentCurrency && currentCurrency !== value) {
                      handleCurrencyChange(value);
                    }
                  }}
                >
                  <SelectTrigger id="currency">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((curr) => (
                      <SelectItem key={curr.code} value={curr.code}>
                        {curr.code} - {curr.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  This currency will be used as the default for all financial transactions and reports
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={saving} size="lg">
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save Currency'}
            </Button>
          </div>
        </form>

        {/* Currency Conversion Dialog */}
        <Dialog open={showConvertDialog} onOpenChange={setShowConvertDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Change Default Currency
              </DialogTitle>
              <DialogDescription>
                You are changing the default currency from <strong>{currentCurrency}</strong> to <strong>{pendingCurrency}</strong>.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {exchangeRate && exchangeRate !== 1 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Exchange Rate:</strong> 1 {currentCurrency} = {exchangeRate.toFixed(4)} {pendingCurrency}
                    <br />
                    <span className="text-xs text-muted-foreground mt-1 block">
                      Example: 1000 {currentCurrency} = {(1000 * exchangeRate).toFixed(2)} {pendingCurrency}
                    </span>
                  </AlertDescription>
                </Alert>
              )}
              
              <Alert>
                <AlertDescription>
                  <strong>Important:</strong> Changing the default currency will:
                  <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                    <li>Update the default currency for all new transactions</li>
                    <li>Existing records (payroll, deals, leads, etc.) will keep their original currency</li>
                    <li>You can manually convert individual records if needed</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowConvertDialog(false);
                  setPendingCurrency(null);
                  setExchangeRate(null);
                  // Revert currency selection to current
                  setCurrencyState(currentCurrency || 'AED');
                }}
                disabled={converting}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleConvertConfirm(false)}
                disabled={converting}
              >
                {converting ? 'Updating...' : 'Update Currency Only'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}

