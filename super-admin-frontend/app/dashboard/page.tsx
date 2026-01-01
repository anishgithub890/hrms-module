'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Key, Users, TrendingUp, CheckCircle2, XCircle, Shield, FileText, DollarSign, Activity, AlertTriangle } from 'lucide-react';
import { superAdminApi, SystemStats } from '@/lib/api/super-admin';
import { settingsApi } from '@/lib/api/settings';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsResponse, healthResponse] = await Promise.all([
        superAdminApi.getSystemStats(),
        settingsApi.getSystemHealth().catch(() => null),
      ]);
      setStats(statsResponse.data!);
      setHealth(healthResponse?.data || null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const companyGrowthRate = stats && stats.totalCompanies > 0
    ? ((stats.companiesThisMonth / stats.totalCompanies) * 100).toFixed(1)
    : '0';

  const userGrowthRate = stats && stats.totalUsers > 0
    ? ((stats.usersThisMonth / stats.totalUsers) * 100).toFixed(1)
    : '0';

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              System overview and key metrics
            </p>
          </div>
          <Button onClick={fetchData} variant="outline" size="sm">
            <Activity className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? '-' : stats?.totalCompanies || 0}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={stats && stats.activeCompanies > 0 ? 'default' : 'secondary'}>
                  {stats?.activeCompanies || 0} active
                </Badge>
                {stats && stats.companiesThisMonth > 0 && (
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    +{stats.companiesThisMonth} ({companyGrowthRate}%)
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? '-' : stats?.totalUsers || 0}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={stats && stats.activeUsers > 0 ? 'default' : 'secondary'}>
                  {stats?.activeUsers || 0} active
                </Badge>
                {stats && stats.usersThisMonth > 0 && (
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    +{stats.usersThisMonth} ({userGrowthRate}%)
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">API Keys</CardTitle>
              <Key className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? '-' : stats?.totalApiKeys || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.activeApiKeys || 0} active API keys
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              {health?.database?.connected ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {health?.database?.connected ? 'Healthy' : 'Unhealthy'}
              </div>
              {health?.system?.uptime && (
                <p className="text-xs text-muted-foreground mt-1">
                  Uptime: {formatUptime(health.system.uptime)}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/companies">
            <Card className="cursor-pointer hover:bg-accent transition-colors h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Manage Companies</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  View and manage all companies
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/licenses">
            <Card className="cursor-pointer hover:bg-accent transition-colors h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">License Management</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Monitor licenses and subscriptions
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/audit-logs">
            <Card className="cursor-pointer hover:bg-accent transition-colors h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Audit Logs</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  View system activity logs
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/currency-exchange-rates">
            <Card className="cursor-pointer hover:bg-accent transition-colors h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Exchange Rates</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Manage currency exchange rates
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* System Overview */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>System Overview</CardTitle>
              <CardDescription>Quick system health check</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Active Companies</span>
                <div className="flex items-center gap-2">
                  {stats && stats.activeCompanies > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-medium">{stats?.activeCompanies || 0}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Active Users</span>
                <div className="flex items-center gap-2">
                  {stats && stats.activeUsers > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-medium">{stats?.activeUsers || 0}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Active API Keys</span>
                <div className="flex items-center gap-2">
                  {stats && stats.activeApiKeys > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-medium">{stats?.activeApiKeys || 0}</span>
                </div>
              </div>
              {health?.database && (
                <div className="flex items-center justify-between">
                  <span className="text-sm">Database Status</span>
                  <div className="flex items-center gap-2">
                    {health.database.connected ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <Badge variant={health.database.connected ? 'default' : 'destructive'}>
                      {health.database.status}
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Growth</CardTitle>
              <CardDescription>New registrations this month</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">New Companies</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">{stats?.companiesThisMonth || 0}</span>
                  {stats && stats.companiesThisMonth > 0 && (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      +{companyGrowthRate}%
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">New Users</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">{stats?.usersThisMonth || 0}</span>
                  {stats && stats.usersThisMonth > 0 && (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      +{userGrowthRate}%
                    </Badge>
                  )}
                </div>
              </div>
              {health?.system && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">System Uptime</span>
                    <span className="text-sm font-medium">
                      {formatUptime(health.system.uptime)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Memory Usage</span>
                    <span className="text-sm font-medium">
                      {formatBytes(health.system.memoryUsage?.heapUsed || 0)}
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

