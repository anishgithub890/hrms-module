'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { UserCircle, Save, Mail, Phone, Building2, Shield, Key, Globe, Monitor, Smartphone, Tablet, MapPin, Calendar, Trash2, LogOut, AlertCircle, CheckCircle2, Copy, Download, QrCode } from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { twoFactorApi } from '@/lib/api/twoFactor';
import { sessionApi, Session } from '@/lib/api/session';
import { useAuth } from '@/hooks/use-auth';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store/auth-store';
import { PasswordInput } from '@/components/ui/password-input';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';
import { format } from 'date-fns';

export default function ProfilePage() {
  const { user, isLoading: authLoading } = useAuth();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // 2FA State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [verificationCode, setVerificationCode] = useState('');
  const [showSetupDialog, setShowSetupDialog] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [disableCode, setDisableCode] = useState('');
  const [isLoading2FA, setIsLoading2FA] = useState(false);

  // Sessions State
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setUserData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setTwoFactorEnabled(user.twoFactorEnabled || false);
      setLoading(false);
      fetchSessions();
      
      // Get current session ID from token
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
    }
  }, [user]);

  const fetchSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const response = await sessionApi.getSessions();
      if (response.data) {
        setSessions(response.data);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch sessions');
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validate password change
    if (userData.newPassword || userData.confirmPassword || userData.currentPassword) {
      if (!userData.currentPassword) {
        toast.error('Current password is required to change password');
        return;
      }
      if (!userData.newPassword) {
        toast.error('New password is required');
        return;
      }
      if (userData.newPassword !== userData.confirmPassword) {
        toast.error('New passwords do not match');
        return;
      }
      if (userData.newPassword.length < 6) {
        toast.error('Password must be at least 6 characters');
        return;
      }
    }

    setSaving(true);
    try {
      const updateData: any = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phone || undefined,
      };

      if (userData.newPassword) {
        updateData.currentPassword = userData.currentPassword;
        updateData.password = userData.newPassword;
      }

      const updatedUser = await authApi.updateProfile(updateData);
      
      // Update auth store with new user data
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth_token='))
        ?.split('=')[1] || '';
      
      const refreshToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('refresh_token='))
        ?.split('=')[1] || '';

      if (token) {
        setAuth(updatedUser, token, refreshToken);
      }

      toast.success('Profile updated successfully');
      
      // Clear password fields
      setUserData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  // 2FA Handlers
  const handleGenerateSecret = async () => {
    setIsLoading2FA(true);
    try {
      const response = await twoFactorApi.generateSecret();
      if (response.data) {
        setSecret(response.data.secret);
        setQrCode(response.data.qrCode);
        setBackupCodes(response.data.backupCodes);
        setShowSetupDialog(true);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to generate 2FA secret');
    } finally {
      setIsLoading2FA(false);
    }
  };

  const handleEnable2FA = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading2FA(true);
    try {
      await twoFactorApi.enable2FA(verificationCode);
      setTwoFactorEnabled(true);
      setShowSetupDialog(false);
      setVerificationCode('');
      setShowBackupCodes(true);
      toast.success('2FA enabled successfully!');
      // Refresh user data
      const updatedUser = await authApi.getCurrentUser();
      setAuth(updatedUser, 
        document.cookie.split('; ').find(row => row.startsWith('auth_token='))?.split('=')[1] || '',
        document.cookie.split('; ').find(row => row.startsWith('refresh_token='))?.split('=')[1] || ''
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to enable 2FA');
    } finally {
      setIsLoading2FA(false);
    }
  };

  const handleDisable2FA = async () => {
    if (!disableCode || disableCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code or backup code');
      return;
    }

    setIsLoading2FA(true);
    try {
      await twoFactorApi.disable2FA(disableCode);
      setTwoFactorEnabled(false);
      setDisableCode('');
      toast.success('2FA disabled successfully');
      // Refresh user data
      const updatedUser = await authApi.getCurrentUser();
      setAuth(updatedUser,
        document.cookie.split('; ').find(row => row.startsWith('auth_token='))?.split('=')[1] || '',
        document.cookie.split('; ').find(row => row.startsWith('refresh_token='))?.split('=')[1] || ''
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to disable 2FA');
    } finally {
      setIsLoading2FA(false);
    }
  };

  const handleRegenerateBackupCodes = async () => {
    setIsLoading2FA(true);
    try {
      const response = await twoFactorApi.regenerateBackupCodes();
      if (response.data) {
        setBackupCodes(response.data.backupCodes);
        setShowBackupCodes(true);
        toast.success('Backup codes regenerated');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to regenerate backup codes');
    } finally {
      setIsLoading2FA(false);
    }
  };

  // Session Handlers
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

  if (loading || authLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading profile...</p>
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
              <UserCircle className="h-6 w-6 text-primary" />
            </div>
            My Profile
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your personal information and account settings
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        value={userData.firstName}
                        onChange={(e) => setUserData(prev => ({ ...prev, firstName: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        value={userData.lastName}
                        onChange={(e) => setUserData(prev => ({ ...prev, lastName: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        value={userData.email}
                        disabled
                        className="pl-9"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        type="tel"
                        value={userData.phone}
                        onChange={(e) => setUserData(prev => ({ ...prev, phone: e.target.value }))}
                        className="pl-9"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold mb-2">Change Password</h3>
                      <p className="text-xs text-muted-foreground mb-4">
                        Enter your current password and new password to change it
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <PasswordInput
                        id="currentPassword"
                        value={userData.currentPassword}
                        onChange={(e) => setUserData(prev => ({ ...prev, currentPassword: e.target.value }))}
                        placeholder="Enter current password"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <PasswordInput
                        id="newPassword"
                        value={userData.newPassword}
                        onChange={(e) => setUserData(prev => ({ ...prev, newPassword: e.target.value }))}
                        placeholder="Enter new password"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <PasswordInput
                        id="confirmPassword"
                        value={userData.confirmPassword}
                        onChange={(e) => setUserData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="submit" disabled={saving} size="lg">
                      <Save className="mr-2 h-4 w-4" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Two-Factor Authentication */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Two-Factor Authentication
                </CardTitle>
                <CardDescription>
                  Add an extra layer of security to your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Key className="h-5 w-5" />
                      <span className="font-medium">Two-Factor Authentication</span>
                      {twoFactorEnabled && (
                        <Badge variant="default" className="ml-2">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Enabled
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {twoFactorEnabled
                        ? 'Your account is protected with two-factor authentication'
                        : 'Enable two-factor authentication to secure your account'}
                    </p>
                  </div>
                  {!twoFactorEnabled ? (
                    <Button onClick={handleGenerateSecret} disabled={isLoading2FA}>
                      <Key className="h-4 w-4 mr-2" />
                      Enable 2FA
                    </Button>
                  ) : (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="destructive" disabled={isLoading2FA}>
                          Disable 2FA
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
                          <DialogDescription>
                            Enter your 2FA code or a backup code to disable two-factor authentication
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Verification Code</Label>
                            <Input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={disableCode}
                              onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ''))}
                              placeholder="000000"
                              className="text-center text-xl tracking-widest"
                            />
                          </div>
                          <Button
                            onClick={handleDisable2FA}
                            disabled={isLoading2FA || disableCode.length !== 6}
                            className="w-full"
                            variant="destructive"
                          >
                            Disable 2FA
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>

                {twoFactorEnabled && (
                  <div className="space-y-4">
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Keep your backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
                      </AlertDescription>
                    </Alert>
                    <Button
                      variant="outline"
                      onClick={handleRegenerateBackupCodes}
                      disabled={isLoading2FA}
                      className="w-full"
                    >
                      Regenerate Backup Codes
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Active Sessions */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5" />
                      Active Sessions
                    </CardTitle>
                    <CardDescription>
                      Manage your active sessions across different devices
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <LogOut className="h-4 w-4 mr-2" />
                          Revoke Others
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Revoke All Other Sessions</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will log you out from all devices except this one. Are you sure?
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
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingSessions ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No active sessions found
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sessions.map((session) => {
                      const isCurrent = session.id === currentSessionId;
                      const expired = isExpired(session.expiresAt);

                      return (
                        <div key={session.id} className={`p-4 border rounded-lg ${isCurrent ? 'border-primary bg-primary/5' : ''}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3 flex-1">
                              <div className="mt-1">
                                {getDeviceIcon(session.deviceType)}
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    {session.deviceType || 'Unknown Device'} - {session.browser || 'Unknown Browser'}
                                  </span>
                                  {isCurrent && (
                                    <Badge variant="default">Current</Badge>
                                  )}
                                  {expired && (
                                    <Badge variant="secondary">Expired</Badge>
                                  )}
                                  {!session.isActive && (
                                    <Badge variant="destructive">Inactive</Badge>
                                  )}
                                </div>
                                <div className="text-sm text-muted-foreground space-y-1">
                                  {session.os && <div>{session.os}</div>}
                                  {session.location && (
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {session.location}
                                    </div>
                                  )}
                                  {session.ipAddress && (
                                    <div>IP: {session.ipAddress}</div>
                                  )}
                                  <div className="flex items-center gap-4 text-xs">
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      Last: {formatDate(session.lastActivityAt)}
                                    </span>
                                  </div>
                                </div>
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
                                      Are you sure you want to revoke this session? The user will be logged out from this device.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleRevokeSession(session.id)}>
                                      Revoke
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Account Info */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    <span>Company</span>
                  </div>
                  <p className="font-medium">{user?.company?.name}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="h-4 w-4" />
                    <span>Role</span>
                  </div>
                  <p className="font-medium">{user?.role?.name}</p>
                </div>

                {user?.isCompanyAdmin && (
                  <div className="p-3 bg-primary/10 rounded-md">
                    <p className="text-sm font-medium text-primary">Company Administrator</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      You have administrative privileges for your company
                    </p>
                  </div>
                )}

                {user?.isSuperAdmin && (
                  <div className="p-3 bg-purple-500/10 rounded-md">
                    <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Super Administrator</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      You have system-wide administrative privileges
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* 2FA Setup Dialog */}
      <Dialog open={showSetupDialog} onOpenChange={setShowSetupDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Set Up Two-Factor Authentication</DialogTitle>
            <DialogDescription>
              Scan the QR code with your authenticator app, then enter the verification code
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {qrCode && (
              <div className="flex justify-center p-4 bg-white rounded-lg">
                <Image src={qrCode} alt="QR Code" width={200} height={200} />
              </div>
            )}
            {secret && (
              <div className="space-y-2">
                <Label>Secret Key (Manual Entry)</Label>
                <div className="flex gap-2">
                  <Input value={secret} readOnly className="font-mono" />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(secret);
                      toast.success('Secret copied to clipboard');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Verification Code</Label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="text-center text-xl tracking-widest"
              />
            </div>
            <Button
              onClick={handleEnable2FA}
              disabled={isLoading2FA || verificationCode.length !== 6}
              className="w-full"
            >
              Enable 2FA
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Backup Codes Dialog */}
      <Dialog open={showBackupCodes} onOpenChange={setShowBackupCodes}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Backup Codes</DialogTitle>
            <DialogDescription>
              Save these codes in a safe place. You can use them to access your account if you lose your authenticator device.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-4 bg-muted rounded-lg">
              {backupCodes.map((code, index) => (
                <code key={index} className="text-sm font-mono text-center py-2">
                  {code}
                </code>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => {
                const codesText = backupCodes.join('\n');
                navigator.clipboard.writeText(codesText);
                toast.success('Backup codes copied to clipboard');
              }} className="flex-1">
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
              <Button variant="outline" onClick={() => {
                const codesText = backupCodes.join('\n');
                const blob = new Blob([codesText], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = '2fa-backup-codes.txt';
                a.click();
                URL.revokeObjectURL(url);
                toast.success('Backup codes downloaded');
              }} className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
            <Button onClick={() => setShowBackupCodes(false)} className="w-full">
              I've Saved These Codes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
