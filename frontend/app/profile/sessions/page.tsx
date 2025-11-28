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
import { Monitor, Smartphone, Tablet, Globe, MapPin, Calendar, Trash2, LogOut, AlertCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useRealtime } from '@/lib/contexts/realtime-context';

export default function SessionsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();
    // Get current session ID from token in cookies
    if (typeof window !== 'undefined') {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth_token='))
        ?.split('=')[1] || '';
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          setCurrentSessionId(payload.sessionId || null);
        } catch {
          // Ignore parsing errors
        }
      }
    }
  }, [user]);

  // Subscribe to real-time session updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('session.created', (event) => {
      if (!event.data) return;
      
      // Add new session to the list if it doesn't already exist
      setSessions((prev) => {
        if (prev.find((s) => s.id === event.entityId)) return prev;
        // Add new session at the beginning of the list
        return [event.data, ...prev];
      });
      toast.success('New session created');
    });

    const unsubscribeRevoked = subscribe('session.revoked', (event) => {
      // Update sessions list to reflect revoked session
      setSessions((prev) =>
        prev.map((s) =>
          s.id === event.entityId
            ? { ...s, isActive: false, expiresAt: new Date().toISOString() }
            : s
        )
      );
      // If current session was revoked, it will be handled by the global listener
    });

    const unsubscribeRevokedAll = subscribe('session.revoked_all', (event) => {
      // Mark all sessions as inactive
      setSessions((prev) =>
        prev.map((s) => ({
          ...s,
          isActive: false,
          expiresAt: new Date().toISOString(),
        }))
      );
      // If all sessions were revoked, it will be handled by the global listener
    });

    return () => {
      unsubscribeCreated();
      unsubscribeRevoked();
      unsubscribeRevokedAll();
    };
  }, [isConnected, subscribe]);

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
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/profile">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Profile
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Globe className="h-8 w-8" />
              Active Sessions
            </h1>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs text-muted-foreground">
                {isConnected ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>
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

