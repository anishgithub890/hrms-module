'use client';

import { AuthProvider } from '@/lib/utils/auth-provider';
import { CurrencyProvider } from '@/lib/contexts/currency-context';
import { RealtimeProvider } from '@/lib/contexts/realtime-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <RealtimeProvider>
          {children}
        </RealtimeProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}

