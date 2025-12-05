'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { sessionApi, Session } from '@/lib/api/session';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Monitor, Smartphone, Tablet, Globe, MapPin, Calendar, Trash2, LogOut, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { cookieUtils } from '@/lib/utils/cookies';

export default function SessionsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();
    // Get current session ID from token in cookies
    if (typeof window !== 'undefined') {
      // Use cookieUtils to get the token (handles super_admin_auth_token)
      const token = cookieUtils.getToken();
      
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          // Try both sessionId and session_id
          const sessionId = payload.sessionId || payload.session_id || null;
          setCurrentSessionId(sessionId);
        } catch (error) {
          console.error('Error parsing token:', error);
        }
      }
    }
  }, [user]);

  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      const response = await sessionApi.getSessions();
      if (response.data) {
        setSessions(response.data);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await sessionApi.revokeSession(sessionId);
      toast.success('Session revoked successfully');
      fetchSessions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to revoke session');
    }
  };

  const handleRevokeAllOthers = async () => {
    try {
      await sessionApi.revokeAllOtherSessions();
      toast.success('All other sessions revoked successfully');
      fetchSessions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to revoke sessions');
    }
  };

  const handleRevokeAll = async () => {
    try {
      await sessionApi.revokeAllSessions();
      toast.success('All sessions revoked. You will be logged out.');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to revoke sessions');
    }
  };

  const getDeviceIcon = (deviceType?: string) => {
    switch (deviceType?.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="h-5 w-5" />;
      case 'tablet':
        return <Tablet className="h-5 w-5" />;
      default:
        return <Monitor className="h-5 w-5" />;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date();
  };

  if (authLoading || isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/settings">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Settings
            </Button>
          </Link>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Globe className="h-8 w-8" />
            Active Sessions
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your active sessions across different devices
          </p>
        </div>

        <div className="mb-4 flex gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Revoke All Other Sessions
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Revoke All Other Sessions</AlertDialogTitle>
                <AlertDialogDescription>
                  This will immediately log you out from all other devices. Users on those devices will lose access and need to log in again. You will remain logged in on this device only.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRevokeAllOthers}>
                  Revoke All Others
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Revoke All Sessions
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Revoke All Sessions</AlertDialogTitle>
                <AlertDialogDescription>
                  This will immediately log you out from all devices including this one. You will lose access and need to log in again to access the system.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRevokeAll}>
                  Revoke All Sessions
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="space-y-4">
          {sessions.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No active sessions found
              </CardContent>
            </Card>
          ) : (
            sessions.map((session) => {
              const isCurrent = session.id === currentSessionId;
              const expired = isExpired(session.expiresAt);

              return (
                <Card key={session.id} className={isCurrent ? 'border-primary border-2' : ''}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="mt-1">
                          {getDeviceIcon(session.deviceType)}
                        </div>
                        <div className="flex-1 space-y-1">
                          {isCurrent && user && (
                            <div className="mb-2 p-2 bg-primary/10 rounded-md">
                              <p className="text-sm font-medium text-primary">
                                You are currently logged in on this device
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {user.firstName} {user.lastName} ({user.email})
                              </p>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-lg">
                              {session.deviceType || 'Unknown Device'} - {session.browser || 'Unknown Browser'}
                            </CardTitle>
                            {isCurrent && (
                              <Badge variant="default" className="bg-primary">Current Session</Badge>
                            )}
                            {expired && (
                              <Badge variant="secondary">Expired</Badge>
                            )}
                            {!session.isActive && (
                              <Badge variant="destructive">Inactive</Badge>
                            )}
                          </div>
                          <CardDescription className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              {session.os && (
                                <>
                                  <span>{session.os}</span>
                                  {session.browser && <span>•</span>}
                                </>
                              )}
                              {session.browser && <span>{session.browser}</span>}
                            </div>
                            {session.location && (
                              <div className="flex items-center gap-1 text-sm">
                                <MapPin className="h-3 w-3" />
                                {session.location}
                              </div>
                            )}
                            {session.ipAddress && (
                              <div className="text-sm text-muted-foreground">
                                IP: {session.ipAddress}
                              </div>
                            )}
                          </CardDescription>
                        </div>
                      </div>
                      {!isCurrent && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Revoke Session</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to revoke this session? The user will be immediately logged out from this device and will lose access. They will need to log in again to access the system.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleRevokeSession(session.id)}>
                                Revoke Session
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-muted-foreground">Last Activity</div>
                          <div className="font-medium">{formatDate(session.lastActivityAt)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-muted-foreground">Expires</div>
                          <div className="font-medium">{formatDate(session.expiresAt)}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </MainLayout>
  );
}

