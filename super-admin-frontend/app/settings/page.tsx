'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, Database, Server, Shield, Mail, Settings as SettingsIcon, Activity, FileText, CheckCircle2, XCircle, AlertCircle, Key, Globe, Lock } from 'lucide-react';
import Link from 'next/link';
import { settingsApi, SystemSettings, SystemHealth, DatabaseStats, SystemLog } from '@/lib/api/settings';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function SettingsPage() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [dbStats, setDbStats] = useState<DatabaseStats | null>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [settingsResponse, healthResponse, dbStatsResponse] = await Promise.all([
        settingsApi.getSystemSettings(),
        settingsApi.getSystemHealth(),
        settingsApi.getDatabaseStats(),
      ]);

      setSettings(settingsResponse.data);
      setHealth(healthResponse.data);
      setDbStats(dbStatsResponse.data);

      if (activeTab === 'logs') {
        const logsResponse = await settingsApi.getSystemLogsSummary(50);
        setLogs(logsResponse.data || []);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  if (loading && !settings) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">System Settings</h1>
            <p className="text-muted-foreground mt-1">
              Manage system-wide configurations and monitor system health
            </p>
          </div>
          <Button onClick={fetchData} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="configuration">Configuration</TabsTrigger>
            <TabsTrigger value="health">System Health</TabsTrigger>
            <TabsTrigger value="database">Database</TabsTrigger>
            <TabsTrigger value="logs">Activity Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Security Settings Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Link href="/profile/change-password">
                <Card className="cursor-pointer hover:bg-accent transition-colors">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Change Password</CardTitle>
                    <Key className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Update your account password
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/profile/sessions">
                <Card className="cursor-pointer hover:bg-accent transition-colors">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
                    <Globe className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Manage your active sessions
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/profile/two-factor">
                <Card className="cursor-pointer hover:bg-accent transition-colors">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Two-Factor Auth</CardTitle>
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Enable 2FA for extra security
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">System Status</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    {health?.database.connected ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <Badge variant={health?.database.connected ? 'default' : 'destructive'}>
                      {health?.database.status || 'Unknown'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Database: {health?.database.connected ? 'Connected' : 'Disconnected'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Environment</CardTitle>
                  <Server className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <Badge variant={settings?.nodeEnv === 'production' ? 'default' : 'secondary'}>
                    {settings?.nodeEnv?.toUpperCase() || 'UNKNOWN'}
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">
                    Version: {settings?.version || 'N/A'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Uptime</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {health?.system.uptime ? formatUptime(health.system.uptime) : 'N/A'}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    System uptime
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                  <Database className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {health?.system.memoryUsage ? formatBytes(health.system.memoryUsage.heapUsed) : 'N/A'}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Heap: {health?.system.memoryUsage ? formatBytes(health.system.memoryUsage.heapTotal) : 'N/A'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{health?.system.activeSessions || 0}</div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Currently active user sessions
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Maintenance Mode</CardTitle>
                  <SettingsIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <Badge variant={settings?.maintenanceMode ? 'destructive' : 'default'}>
                    {settings?.maintenanceMode ? 'Enabled' : 'Disabled'}
                  </Badge>
                  {settings?.maintenanceMessage && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {settings.maintenanceMessage}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="configuration" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>API Configuration</CardTitle>
                <CardDescription>API endpoints and URLs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">API Base URL</label>
                    <p className="text-sm mt-1">{settings?.apiBaseUrl || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Frontend URL</label>
                    <p className="text-sm mt-1">{settings?.frontendUrl || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Super Admin Frontend URL</label>
                    <p className="text-sm mt-1">{settings?.superAdminFrontendUrl || 'N/A'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Authentication and security configurations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Session Timeout</label>
                    <p className="text-sm mt-1">{settings?.sessionTimeout || 0} minutes</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Max Login Attempts</label>
                    <p className="text-sm mt-1">{settings?.maxLoginAttempts || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Password Min Length</label>
                    <p className="text-sm mt-1">{settings?.passwordMinLength || 0} characters</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Require Two-Factor</label>
                    <Badge variant={settings?.requireTwoFactor ? 'default' : 'secondary'} className="mt-1">
                      {settings?.requireTwoFactor ? 'Yes' : 'No'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Email Configuration</CardTitle>
                <CardDescription>SMTP settings for email notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">SMTP Host</label>
                    <p className="text-sm mt-1">{settings?.smtpHost || 'Not configured'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">SMTP Port</label>
                    <p className="text-sm mt-1">{settings?.smtpPort || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">SMTP User</label>
                    <p className="text-sm mt-1">{settings?.smtpUser || 'Not configured'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">From Address</label>
                    <p className="text-sm mt-1">{settings?.smtpFrom || 'N/A'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Feature Flags</CardTitle>
                <CardDescription>Enabled system features</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Google OAuth</label>
                    <Badge variant={settings?.enableGoogleOAuth ? 'default' : 'secondary'}>
                      {settings?.enableGoogleOAuth ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Email Verification</label>
                    <Badge variant={settings?.enableEmailVerification ? 'default' : 'secondary'}>
                      {settings?.enableEmailVerification ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">API Keys</label>
                    <Badge variant={settings?.enableApiKeys ? 'default' : 'secondary'}>
                      {settings?.enableApiKeys ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Database Information</CardTitle>
                <CardDescription>Database connection details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Database Type</label>
                    <p className="text-sm mt-1">{settings?.databaseType || 'Unknown'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Connection String</label>
                    <p className="text-sm mt-1 font-mono text-xs break-all">{settings?.databaseUrl || 'N/A'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="health" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Current system status and metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium">Database Status</h3>
                    {health?.database.connected ? (
                      <Badge variant="default" className="bg-green-500">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Healthy
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <XCircle className="h-3 w-3 mr-1" />
                        Unhealthy
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-4">System Metrics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-muted-foreground">Total Companies</label>
                      <p className="text-2xl font-bold">{health?.system.totalCompanies || 0}</p>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Total Users</label>
                      <p className="text-2xl font-bold">{health?.system.totalUsers || 0}</p>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Active Sessions</label>
                      <p className="text-2xl font-bold">{health?.system.activeSessions || 0}</p>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Uptime</label>
                      <p className="text-2xl font-bold">
                        {health?.system.uptime ? formatUptime(health.system.uptime) : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-4">Memory Usage</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">RSS</span>
                      <span>{health?.system.memoryUsage ? formatBytes(health.system.memoryUsage.rss) : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Heap Total</span>
                      <span>{health?.system.memoryUsage ? formatBytes(health.system.memoryUsage.heapTotal) : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Heap Used</span>
                      <span>{health?.system.memoryUsage ? formatBytes(health.system.memoryUsage.heapUsed) : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">External</span>
                      <span>{health?.system.memoryUsage ? formatBytes(health.system.memoryUsage.external) : 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="database" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Database Statistics</CardTitle>
                <CardDescription>Record counts across all tables</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Companies</label>
                    <p className="text-2xl font-bold">{dbStats?.companies || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Users</label>
                    <p className="text-2xl font-bold">{dbStats?.users || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Employees</label>
                    <p className="text-2xl font-bold">{dbStats?.employees || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Leads</label>
                    <p className="text-2xl font-bold">{dbStats?.leads || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Contacts</label>
                    <p className="text-2xl font-bold">{dbStats?.contacts || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Deals</label>
                    <p className="text-2xl font-bold">{dbStats?.deals || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">API Keys</label>
                    <p className="text-2xl font-bold">{dbStats?.apiKeys || 0}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Notifications</label>
                    <p className="text-2xl font-bold">{dbStats?.notifications || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity Logs</CardTitle>
                <CardDescription>System-wide activity and changes</CardDescription>
              </CardHeader>
              <CardContent>
                {logs.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No activity logs found</p>
                ) : (
                  <div className="space-y-4">
                    {logs.map((log) => (
                      <div key={log.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{log.action}</span>
                              <Badge variant="outline">{log.entityType}</Badge>
                            </div>
                            {log.user && (
                              <p className="text-sm text-muted-foreground">
                                By {log.user.firstName} {log.user.lastName}
                                {log.user.company && ` (${log.user.company.name})`}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground mt-1">
                              {format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm:ss')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
