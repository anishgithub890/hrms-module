'use client';

import { useState, Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { useAuthStore } from '@/lib/store/auth-store';
import { authApi } from '@/lib/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { PasswordInput } from '@/components/ui/password-input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Building2, Shield } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { setAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [twoFactorUserId, setTwoFactorUserId] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  // Check for error query parameter (e.g., from license expiry redirect)
  useEffect(() => {
    const errorParam = searchParams?.get('error');
    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      toast.error(decodeURIComponent(errorParam));
      // Clean up URL
      router.replace('/login', { scroll: false });
    }
  }, [searchParams, router]);

  // Note: Middleware handles redirecting authenticated users to /dashboard
  // We don't need client-side redirect here to avoid loops
  // If middleware doesn't catch it, the user can still use the login form

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authApi.login({
        ...data,
        ...(twoFactorCode ? { twoFactorCode } : {}),
      });

      // Check if 2FA is required
      if ('requiresTwoFactor' in response && response.requiresTwoFactor) {
        setRequiresTwoFactor(true);
        setTwoFactorUserId(response.userId);
        toast('Please enter your 2FA code', { icon: '🔐' });
        return;
      }

      // Normal login response
      if ('user' in response && 'token' in response) {
        setAuth(response.user, response.token, response.refreshToken, data.rememberMe);
        toast.success('Login successful!');
        
        // Get redirect URL from query params or default to dashboard
        const redirectUrl = typeof window !== 'undefined' 
          ? new URLSearchParams(window.location.search).get('redirect') || '/dashboard'
          : '/dashboard';
        
        // Trigger login event immediately to notify contexts (before navigation)
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('login'));
        }
        
        // Use window.location.href for instant full page reload with fresh data
        // This ensures all contexts, router cache, and data are completely refreshed
        window.location.href = redirectUrl;
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTwoFactorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorCode || (twoFactorCode.length !== 6 && twoFactorCode.length !== 8)) {
      setError('Please enter a valid 6-digit code or 8-character backup code');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await authApi.login({
        email: watch('email'),
        password: watch('password'),
        twoFactorCode,
      });

      if ('user' in response && 'token' in response) {
        setAuth(response.user, response.token, response.refreshToken, watch('rememberMe'));
        toast.success('Login successful!');
        
        // Trigger login event immediately to notify contexts (before navigation)
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('login'));
        }
        
        // Use window.location.href for instant full page reload with fresh data
        // This ensures all contexts, router cache, and data are completely refreshed
        window.location.href = '/dashboard';
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Invalid 2FA code. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      setTwoFactorCode('');
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading if checking auth
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If authenticated, middleware should have redirected, but show a message just in case
  if (isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">You are already logged in. Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-primary/10 via-background to-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <Building2 className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription>Sign in to your HRMS & CRM account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                {...register('email')}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                placeholder="••••••••"
                {...register('password')}
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="rememberMe"
                {...register('rememberMe')}
                onCheckedChange={(checked) => setValue('rememberMe', checked as boolean)}
              />
              <Label
                htmlFor="rememberMe"
                className="text-sm font-normal cursor-pointer"
              >
                Remember me
              </Label>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/register" className="text-primary hover:underline">
                Sign up
              </Link>
            </div>
          </form>

          {/* 2FA Verification Dialog */}
          <Dialog 
            open={requiresTwoFactor} 
            onOpenChange={(open) => {
              if (!open && !isLoading) {
                // Allow closing only if not loading
                setRequiresTwoFactor(false);
                setTwoFactorCode('');
                setTwoFactorUserId(null);
                setError(null);
              }
            }}
          >
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <DialogTitle>Two-Factor Authentication</DialogTitle>
                </div>
                <DialogDescription>
                  Please enter the 6-digit code from your authenticator app to complete login.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleTwoFactorSubmit} className="space-y-4 mt-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Label htmlFor="twoFactorCode">Verification Code</Label>
                  <Input
                    id="twoFactorCode"
                    type="text"
                    inputMode="text"
                    maxLength={8}
                    value={twoFactorCode}
                    onChange={(e) => {
                      // Allow alphanumeric (for backup codes) or just digits (for TOTP)
                      const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
                      setTwoFactorCode(value);
                      setError(null);
                    }}
                    placeholder="000000 or BACKUP"
                    className="text-center text-2xl tracking-widest font-mono"
                    autoFocus
                    disabled={isLoading}
                  />
                  <p className="text-xs text-muted-foreground text-center">
                    Enter the 6-digit code from your authenticator app or an 8-character backup code
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setRequiresTwoFactor(false);
                      setTwoFactorCode('');
                      setTwoFactorUserId(null);
                      setError(null);
                    }}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={isLoading || (twoFactorCode.length !== 6 && twoFactorCode.length !== 8)}
                  >
                    {isLoading ? 'Verifying...' : 'Verify & Login'}
                  </Button>
                </div>
                <div className="text-center text-xs text-muted-foreground">
                  <p>Lost access to your authenticator?</p>
                  <p className="mt-1">Use a backup code if you have one saved.</p>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}

