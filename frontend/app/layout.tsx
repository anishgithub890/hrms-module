import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/lib/utils/auth-provider';
import { CurrencyProvider } from '@/lib/contexts/currency-context';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'HRMS & CRM System',
  description: 'Complete HRMS and CRM solution',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CurrencyProvider>
            {children}
            <Toaster position="top-right" />
          </CurrencyProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
