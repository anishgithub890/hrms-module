'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { DEFAULT_CURRENCY, CurrencyCode, formatCurrency, getCurrencyInfo, SUPPORTED_CURRENCIES } from '@/lib/utils/currency';
import { companyApi } from '@/lib/api/company';
import { currencyApi, Currency } from '@/lib/api/currency';

interface CurrencyContextType {
  currency: CurrencyCode;
  currencies: Currency[];
  setCurrency: (currency: CurrencyCode, convertAmounts?: (amount: number) => Promise<number>) => Promise<void>;
  formatCurrency: (amount: number, currencyOverride?: string) => string;
  getCurrencySymbol: () => string;
  convertCurrency: (amount: number, fromCurrency: string, toCurrency: string) => Promise<number>;
  getExchangeRate: (fromCurrency: string, toCurrency: string) => Promise<number>;
  isLoading: boolean;
  previousCurrency: CurrencyCode | null;
  refreshCurrencies: () => Promise<void>;
  reloadCurrency: () => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthStore();
  const [currency, setCurrencyState] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const [previousCurrency, setPreviousCurrency] = useState<CurrencyCode | null>(null);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load currencies list
  const loadCurrencies = async () => {
    try {
      const response = await currencyApi.getCurrencies();
      if (response.success && response.data) {
        // Sort by displayOrder, then by name
        const sorted = response.data.sort((a, b) => {
          if (a.displayOrder !== b.displayOrder) {
            return a.displayOrder - b.displayOrder;
          }
          return a.name.localeCompare(b.name);
        });
        setCurrencies(sorted);
      } else {
        // Fallback to static list if API fails
        const fallbackCurrencies = SUPPORTED_CURRENCIES.map((c) => ({
          id: c.code,
          code: c.code,
          name: c.name,
          symbol: c.symbol,
          country: c.country,
          countryCode: c.countryCode,
          isActive: true,
          isDefault: c.code === DEFAULT_CURRENCY,
          isEnabled: true,
          displayOrder: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));
        setCurrencies(fallbackCurrencies);
      }
    } catch (error: any) {
      // Don't log or show error for license expiry (already handled by API client)
      if (error.isLicenseExpiry) {
        // License expiry is already handled - just use fallback currencies
        const fallbackCurrencies = SUPPORTED_CURRENCIES.map((c) => ({
          id: c.code,
          code: c.code,
          name: c.name,
          symbol: c.symbol,
          country: c.country,
          countryCode: c.countryCode,
          isActive: true,
          isDefault: c.code === DEFAULT_CURRENCY,
          isEnabled: true,
          displayOrder: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));
        setCurrencies(fallbackCurrencies);
        return;
      }
      
      console.error('Failed to load currencies:', error);
      // Fallback to static list
      const fallbackCurrencies = SUPPORTED_CURRENCIES.map((c) => ({
        id: c.code,
        code: c.code,
        name: c.name,
        symbol: c.symbol,
        country: c.country,
        countryCode: c.countryCode,
        isActive: true,
        isDefault: c.code === DEFAULT_CURRENCY,
        isEnabled: true,
        displayOrder: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      setCurrencies(fallbackCurrencies);
    }
  };

  // Load currency from company settings and available currencies
  const loadCurrency = React.useCallback(async () => {
    // Skip if we're on login/register pages (user not authenticated yet)
    if (typeof window !== 'undefined' && (window.location.pathname === '/login' || window.location.pathname === '/register')) {
      setCurrencyState(DEFAULT_CURRENCY);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    // Load available currencies first
    await loadCurrencies();

    // Get companyId from user.companyId or user.company.id
    const companyId = user?.companyId || user?.company?.id;
    if (!companyId) {
      console.log('No companyId found, using default currency');
      setCurrencyState(DEFAULT_CURRENCY);
      setIsLoading(false);
      return;
    }

    try {
      console.log('Loading currency from API for companyId:', companyId);
      const response = await companyApi.getMyCompany();
      if (response.success && response.data?.currency) {
        const newCurrency = response.data.currency as CurrencyCode;
        console.log('Currency loaded from API:', newCurrency);
        // Always update state to ensure it's in sync, even if value is the same
        setCurrencyState(newCurrency);
      } else {
        console.log('No currency in response, using default');
        setCurrencyState(DEFAULT_CURRENCY);
      }
    } catch (error: any) {
      // Don't log or show error for license expiry (already handled by API client)
      if (error.isLicenseExpiry) {
        // License expiry is already handled - just use default currency
        setCurrencyState(DEFAULT_CURRENCY);
        setIsLoading(false);
        return;
      }
      
      console.error('Failed to load company currency:', error);
      setCurrencyState(DEFAULT_CURRENCY);
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId, user?.company?.id]);

  useEffect(() => {
    loadCurrency();
  }, [loadCurrency]);

  // Reload currency when it changes (e.g., from settings page)
  useEffect(() => {
    // Get companyId from user.companyId or user.company.id
    const companyId = user?.companyId || user?.company?.id;
    
    // Set up a listener for storage events to detect currency changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'currency_updated' && companyId) {
        console.log('Storage event detected: reloading currency');
        // Small delay to ensure API update is complete
        setTimeout(() => {
          loadCurrency();
        }, 300);
      }
    };

    // Also listen for custom events for same-tab updates
    const handleCurrencyUpdate = () => {
      if (companyId) {
        console.log('Currency update event detected: reloading currency');
        // Multiple reload attempts to ensure we get the updated value
        setTimeout(() => {
          console.log('First reload attempt');
          loadCurrency();
        }, 300);
        // Second attempt after longer delay
        setTimeout(() => {
          console.log('Second reload attempt');
          loadCurrency();
        }, 1000);
      }
    };

    // Listen for login event to reload currency after login
    const handleLogin = () => {
      if (companyId) {
        console.log('Login event detected: reloading currency');
        // Reload immediately when login event is detected
        loadCurrency();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('currencyUpdated', handleCurrencyUpdate);
    window.addEventListener('login', handleLogin);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('currencyUpdated', handleCurrencyUpdate);
      window.removeEventListener('login', handleLogin);
    };
  }, [user?.companyId, user?.company?.id, loadCurrency]);

  const setCurrency = async (
    newCurrency: CurrencyCode,
    convertAmounts?: (amount: number) => Promise<number>
  ) => {
    const oldCurrency = currency;
    
    // Get companyId from user.companyId or user.company.id
    const companyId = user?.companyId || user?.company?.id;
    if (!companyId) {
      setPreviousCurrency(oldCurrency);
      setCurrencyState(newCurrency);
      return;
    }

    try {
      // If currency is changing and we have a conversion callback, convert amounts
      if (oldCurrency !== newCurrency && convertAmounts) {
        // The conversion callback will be handled by the component using this context
        // This allows components to convert their own amounts before currency change
      }

      // Update company currency
      await companyApi.updateMyCompany({ currency: newCurrency });
      
      // Immediately reload currency from API to ensure consistency
      // This ensures we get the exact value from the database
      try {
        const response = await companyApi.getMyCompany();
        if (response.success && response.data?.currency) {
          const updatedCurrency = response.data.currency as CurrencyCode;
          console.log('Currency updated and reloaded from API:', updatedCurrency);
          setPreviousCurrency(oldCurrency);
          setCurrencyState(updatedCurrency);
          
          // Trigger events AFTER state is updated with a longer delay to ensure React state update completes
          if (typeof window !== 'undefined') {
            // Use setTimeout to ensure state update happens first and React re-renders
            setTimeout(() => {
              // Storage event for cross-tab communication
              localStorage.setItem('currency_updated', Date.now().toString());
              setTimeout(() => localStorage.removeItem('currency_updated'), 100);
              
              // Custom event for same-tab communication - dispatch multiple times to ensure it's caught
              window.dispatchEvent(new Event('currencyUpdated'));
              // Dispatch again after a short delay to ensure all listeners catch it
              setTimeout(() => {
                window.dispatchEvent(new Event('currencyUpdated'));
                console.log('Currency update events dispatched');
              }, 100);
            }, 200);
          }
        } else {
          // Fallback if API doesn't return currency
          setPreviousCurrency(oldCurrency);
          setCurrencyState(newCurrency);
          
          // Still trigger events
          if (typeof window !== 'undefined') {
            setTimeout(() => {
              localStorage.setItem('currency_updated', Date.now().toString());
              setTimeout(() => localStorage.removeItem('currency_updated'), 100);
              window.dispatchEvent(new Event('currencyUpdated'));
            }, 100);
          }
        }
      } catch (error) {
        console.error('Failed to reload currency after update:', error);
        // Still update state with new currency
        setPreviousCurrency(oldCurrency);
        setCurrencyState(newCurrency);
        
        // Still trigger events
        if (typeof window !== 'undefined') {
          setTimeout(() => {
            localStorage.setItem('currency_updated', Date.now().toString());
            setTimeout(() => localStorage.removeItem('currency_updated'), 100);
            window.dispatchEvent(new Event('currencyUpdated'));
          }, 100);
        }
      }
    } catch (error) {
      console.error('Failed to update company currency:', error);
      // Still update local state even if API call fails
      setPreviousCurrency(oldCurrency);
      setCurrencyState(newCurrency);
    }
  };

  const formatCurrencyAmount = (amount: number, currencyOverride?: string) => {
    return formatCurrency(amount, currencyOverride || currency);
  };

  const getCurrencySymbol = () => {
    return getCurrencyInfo(currency).symbol;
  };

  const convertCurrencyAmount = async (amount: number, fromCurrency: string, toCurrency: string): Promise<number> => {
    if (fromCurrency === toCurrency) {
      return amount;
    }
    try {
      const response = await currencyApi.convertCurrency(amount, fromCurrency, toCurrency);
      if (response.success && response.data) {
        return response.data.convertedAmount;
      }
      return amount;
    } catch (error: any) {
      // If exchange rate not found (404), return original amount
      if (error.response?.status === 404) {
        console.warn(`Exchange rate not found for ${fromCurrency} to ${toCurrency}. Please add exchange rates in the system. Using original amount.`);
        return amount;
      }
      console.error('Failed to convert currency:', error);
      return amount;
    }
  };

  const getExchangeRateValue = async (fromCurrency: string, toCurrency: string): Promise<number> => {
    if (fromCurrency === toCurrency) {
      return 1;
    }
    try {
      const response = await currencyApi.getExchangeRate(fromCurrency, toCurrency);
      if (response.success && response.data) {
        return response.data.rate;
      }
      console.warn(`Exchange rate not found for ${fromCurrency} to ${toCurrency}, using default rate 1`);
      return 1;
    } catch (error: any) {
      // If exchange rate not found (404), return 1 as default
      if (error.response?.status === 404) {
        console.warn(`Exchange rate not found for ${fromCurrency} to ${toCurrency}. Please add exchange rates in the system. Using default rate 1.`);
        return 1;
      }
      console.error('Failed to get exchange rate:', error);
      return 1;
    }
  };

  // Force re-render when currency changes - include all dependencies
  const contextValue = React.useMemo(() => {
    console.log('Currency context value updated, currency:', currency);
    return {
      currency,
      currencies,
      setCurrency,
      formatCurrency: formatCurrencyAmount,
      getCurrencySymbol,
      convertCurrency: convertCurrencyAmount,
      getExchangeRate: getExchangeRateValue,
      isLoading,
      previousCurrency,
      refreshCurrencies: loadCurrencies,
      reloadCurrency: loadCurrency,
    };
  }, [currency, currencies, isLoading, previousCurrency, loadCurrency]);

  return (
    <CurrencyContext.Provider value={contextValue}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}

