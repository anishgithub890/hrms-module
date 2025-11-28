'use client';

import { useState, useEffect, useRef } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Settings as SettingsIcon, Save, Bell, Globe, Shield, Database } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { companyApi } from '@/lib/api/company';
import toast from 'react-hot-toast';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrency } from '@/lib/contexts/currency-context';

export default function SettingsPage() {
  const { user, isCompanyAdmin, isSuperAdmin } = useAuth();
  const { currencies, setCurrency } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    editLogEnabled: false,
    employeeUserLinkingEnabled: true,
    currency: 'AED',
    notifications: {
      email: true,
      push: false,
      sms: false,
    },
    language: 'en',
    timezone: 'UTC',
  });

  const canManage = isCompanyAdmin() || isSuperAdmin();
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    // Only fetch once when user is available
    if (user && !hasFetchedRef.current) {
      const userCanManage = isCompanyAdmin() || isSuperAdmin();
      if (userCanManage && user.companyId) {
        fetchSettings();
        hasFetchedRef.current = true;
      } else {
        // If user doesn't have permission, stop loading immediately
        setLoading(false);
        hasFetchedRef.current = true;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Fallback: Stop loading after 10 seconds if still loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Settings page loading timeout - stopping loading state');
        setLoading(false);
      }
    }, 10000);

    return () => clearTimeout(timeout);
  }, [loading]);

  const fetchSettings = async () => {
    if (!user?.companyId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await companyApi.getMyCompany();
      // Response structure: { success: boolean, data: Company }
      if (response && response.data) {
        const company = response.data;
        setSettings(prev => ({
          ...prev,
          editLogEnabled: company.editLogEnabled ?? false,
          employeeUserLinkingEnabled: company.employeeUserLinkingEnabled ?? true,
          currency: company.currency || 'AED',
        }));
      } else {
        // If no company data, use defaults
        setSettings(prev => ({
          ...prev,
          editLogEnabled: false,
          employeeUserLinkingEnabled: true,
          currency: 'AED',
        }));
      }
    } catch (error: any) {
      console.error('Failed to fetch settings:', error);
      // Don't show error toast on initial load if it's a permission issue
      if (error.response?.status !== 403 && error.response?.status !== 401) {
        toast.error(error.response?.data?.message || 'Failed to fetch settings');
      }
      // Use defaults on error
      setSettings(prev => ({
        ...prev,
        editLogEnabled: false,
        currency: 'AED',
      }));
    } finally {
      // Always stop loading, even if there was an error
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canManage || !user?.companyId) {
      toast.error('You do not have permission to update settings');
      return;
    }

    setSaving(true);
    try {
      // Update currency
      if (settings.currency) {
        await companyApi.updateMyCompany({
          currency: settings.currency,
        });
      }

      // Update edit log setting separately
      if (settings.editLogEnabled) {
        await companyApi.enableEditLog();
      } else {
        await companyApi.disableEditLog();
      }

      // Update employee-user linking setting separately
      if (settings.employeeUserLinkingEnabled) {
        await companyApi.enableEmployeeUserLinking();
      } else {
        await companyApi.disableEmployeeUserLinking();
      }

      // Update currency context if currency changed
      if (settings.currency) {
        setCurrency(settings.currency as any);
      }

      toast.success('Settings updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update settings');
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

  if (loading) {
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
          {/* General Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                General Settings
              </CardTitle>
              <CardDescription>
                Configure general application preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Default Currency</Label>
                <Select
                  value={settings.currency}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, currency: value }))}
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
                  Default currency for financial transactions and reports
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select
                  value={settings.language}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, language: value }))}
                >
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={settings.timezone}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, timezone: value }))}
                >
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UTC">UTC</SelectItem>
                    <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                    <SelectItem value="Europe/London">London (GMT)</SelectItem>
                    <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                    <SelectItem value="Asia/Dubai">Dubai (GST)</SelectItem>
                    <SelectItem value="Asia/Kathmandu">Kathmandu (NPT)</SelectItem>
                    <SelectItem value="Asia/Kolkata">Mumbai (IST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* System Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Settings
              </CardTitle>
              <CardDescription>
                Configure system-level settings and features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex-1">
                  <Label htmlFor="editLogEnabled">Edit Log Tracking</Label>
                  <p className="text-sm text-muted-foreground">
                    Track all changes made to records for audit purposes
                  </p>
                </div>
                <Switch
                  id="editLogEnabled"
                  checked={settings.editLogEnabled}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, editLogEnabled: checked }))}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex-1">
                  <Label htmlFor="employeeUserLinkingEnabled">Employee-User Linking</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable linking employees to company users for transaction tracking (e.g., linking leave requests to payroll)
                  </p>
                </div>
                <Switch
                  id="employeeUserLinkingEnabled"
                  checked={settings.employeeUserLinkingEnabled}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, employeeUserLinkingEnabled: checked }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Settings
              </CardTitle>
              <CardDescription>
                Configure how you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex-1">
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications via email
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={settings.notifications.email}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, email: checked }
                  }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex-1">
                  <Label htmlFor="push-notifications">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive browser push notifications
                  </p>
                </div>
                <Switch
                  id="push-notifications"
                  checked={settings.notifications.push}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, push: checked }
                  }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex-1">
                  <Label htmlFor="sms-notifications">SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications via SMS (requires phone number)
                  </p>
                </div>
                <Switch
                  id="sms-notifications"
                  checked={settings.notifications.sms}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, sms: checked }
                  }))}
                  disabled={!user?.phone}
                />
              </div>
              {!user?.phone && (
                <p className="text-xs text-muted-foreground">
                  Add a phone number in your profile to enable SMS notifications
                </p>
              )}
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Manage security and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Security settings are managed by your system administrator.
                  For password changes, please visit your{' '}
                  <a href="/profile" className="text-primary hover:underline">
                    profile page
                  </a>
                  .
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={saving} size="lg">
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}

