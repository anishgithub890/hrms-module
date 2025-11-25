'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { DEFAULT_CURRENCY, CurrencyCode, formatCurrency, getCurrencyInfo, SUPPORTED_CURRENCIES } from '@/lib/utils/currency';
import { companyApi } from '@/lib/api/company';
import { currencyApi, Currency } from '@/lib/api/currency';

interface CurrencyContextType {
  currency: CurrencyCode;
  currencies: Currency[];
  setCurrency: (currency: CurrencyCode, convertAmounts?: (amount: number) => Promise<number>) => void;
  formatCurrency: (amount: number, currencyOverride?: string) => string;
  getCurrencySymbol: () => string;
  convertCurrency: (amount: number, fromCurrency: string, toCurrency: string) => Promise<number>;
  getExchangeRate: (fromCurrency: string, toCurrency: string) => Promise<number>;
  isLoading: boolean;
  previousCurrency: CurrencyCode | null;
  refreshCurrencies: () => Promise<void>;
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
    } catch (error) {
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
  useEffect(() => {
    // Skip if we're on login/register pages (user not authenticated yet)
    if (typeof window !== 'undefined' && (window.location.pathname === '/login' || window.location.pathname === '/register')) {
      setCurrencyState(DEFAULT_CURRENCY);
      setIsLoading(false);
      return;
    }

    const loadCurrency = async () => {
      setIsLoading(true);
      
      // Load available currencies first
      await loadCurrencies();

      if (!user?.companyId) {
        setCurrencyState(DEFAULT_CURRENCY);
        setIsLoading(false);
        return;
      }

      try {
        const response = await companyApi.getMyCompany();
        if (response.success && response.data?.currency) {
          setCurrencyState(response.data.currency as CurrencyCode);
        } else {
          setCurrencyState(DEFAULT_CURRENCY);
        }
      } catch (error) {
        console.error('Failed to load company currency:', error);
        setCurrencyState(DEFAULT_CURRENCY);
      } finally {
        setIsLoading(false);
      }
    };

    loadCurrency();
  }, [user?.companyId]);

  const setCurrency = async (
    newCurrency: CurrencyCode,
    convertAmounts?: (amount: number) => Promise<number>
  ) => {
    const oldCurrency = currency;
    
    if (!user?.companyId) {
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
      setPreviousCurrency(oldCurrency);
      setCurrencyState(newCurrency);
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
    } catch (error) {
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
      return 1;
    } catch (error) {
      console.error('Failed to get exchange rate:', error);
      return 1;
    }
  };

  return (
    <CurrencyContext.Provider
      value={{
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
      }}
    >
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

