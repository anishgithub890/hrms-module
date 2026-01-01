'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, X, RefreshCw, Clock, TrendingUp, Monitor, Smartphone, Tablet, Calendar, User, Building2, Activity } from 'lucide-react';
import { superAdminApi, LoginSession, LoginAnalytics } from '@/lib/api/super-admin';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function LoginHistoryPage() {
  const [sessions, setSessions] = useState<LoginSession[]>([]);
  const [analytics, setAnalytics] = useState<LoginAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [deviceFilter, setDeviceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeTab, setActiveTab] = useState('history');

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchSessions();
    } else {
      fetchAnalytics();
    }
  }, [page, companyFilter, deviceFilter, statusFilter, startDate, endDate, activeTab]);

  const fetchCompanies = async () => {
    try {
      const response = await companyApi.getAllCompanies({ limit: 1000 });
      setCompanies(response.data || []);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
    }
  };

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };

      if (companyFilter !== 'all') {
        params.companyId = companyFilter;
      }

      if (deviceFilter !== 'all') {
        params.deviceType = deviceFilter;
      }

      if (statusFilter !== 'all') {
        params.isActive = statusFilter === 'active';
      }

      if (startDate) {
        params.startDate = startDate;
      }

      if (endDate) {
        params.endDate = endDate;
      }

      const response = await superAdminApi.getLoginHistory(params);
      setSessions(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch login history');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    setAnalyticsLoading(true);
    try {
      const params: any = {};

      if (companyFilter !== 'all') {
        params.companyId = companyFilter;
      }

      if (startDate) {
        params.startDate = startDate;
      }

      if (endDate) {
        params.endDate = endDate;
      }

      const response = await superAdminApi.getLoginAnalytics(params);
      setAnalytics(response.data!);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch analytics');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const getDeviceIcon = (deviceType?: string) => {
    switch (deviceType?.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="h-4 w-4" />;
      case 'tablet':
        return <Tablet className="h-4 w-4" />;
      case 'desktop':
        return <Monitor className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  const formatDuration = (createdAt: string, lastActivityAt: string) => {
    const created = new Date(createdAt);
    const lastActivity = new Date(lastActivityAt);
    return formatDistanceToNow(lastActivity, { addSuffix: false });
  };

  const columns = [
    {
      key: 'user',
      header: 'User',
      render: (session: LoginSession) => (
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">
              {session.user?.firstName} {session.user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{session.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Company',
      render: (session: LoginSession) => (
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">{session.user?.company?.name || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'device',
      header: 'Device',
      render: (session: LoginSession) => (
        <div className="flex items-center gap-2">
          {getDeviceIcon(session.deviceType)}
          <div>
            <p className="text-sm font-medium">{session.deviceType || 'Unknown'}</p>
            {session.browser && (
              <p className="text-xs text-muted-foreground">{session.browser}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      render: (session: LoginSession) => (
        <span className="text-sm font-mono text-muted-foreground">
          {session.ipAddress || 'N/A'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (session: LoginSession) => (
        <Badge variant={session.isActive ? 'default' : 'secondary'}>
          {session.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'loginTime',
      header: 'Login Time',
      render: (session: LoginSession) => (
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm">{format(new Date(session.createdAt), 'MMM dd, yyyy')}</p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(session.createdAt), 'HH:mm:ss')}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'lastActivity',
      header: 'Last Activity',
      render: (session: LoginSession) => (
        <span className="text-sm text-muted-foreground">
          {formatDistanceToNow(new Date(session.lastActivityAt), { addSuffix: true })}
        </span>
      ),
    },
  ];

  const getHourLabel = (hour: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  };

  const getDayName = (day: number) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[day];
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Login History</h1>
            <p className="text-muted-foreground mt-1">
              Track user login/logout activity and peak usage times
            </p>
          </div>
          <Button onClick={() => activeTab === 'history' ? fetchSessions() : fetchAnalytics()} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-[200px]">
            <Label>Company</Label>
            <Select value={companyFilter} onValueChange={setCompanyFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-[150px]">
            <Label>Device</Label>
            <Select value={deviceFilter} onValueChange={setDeviceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="desktop">Desktop</SelectItem>
                <SelectItem value="mobile">Mobile</SelectItem>
                <SelectItem value="tablet">Tablet</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[150px]">
            <Label>Status</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[180px]">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="w-[180px]">
            <Label>End Date</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {(companyFilter !== 'all' || deviceFilter !== 'all' || statusFilter !== 'all' || startDate || endDate) && (
            <Button
              variant="outline"
              onClick={() => {
                setCompanyFilter('all');
                setDeviceFilter('all');
                setStatusFilter('all');
                setStartDate('');
                setEndDate('');
              }}
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="history">Login History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="space-y-6">
            <DataTable
              columns={columns}
              data={sessions}
              loading={loading}
              pagination={{
                page,
                total,
                limit: 10,
                totalPages: Math.ceil(total / 10),
                onPageChange: setPage,
              }}
            />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {analyticsLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : analytics ? (
              <>
                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Logins</CardTitle>
                      <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics.totalLogins}</div>
                      <p className="text-xs text-muted-foreground">
                        {analytics.averageLoginsPerDay.toFixed(1)} avg per day
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-green-600">{analytics.activeSessions}</div>
                      <p className="text-xs text-muted-foreground">
                        Currently active
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Peak Hour</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{getHourLabel(analytics.peakHour)}</div>
                      <p className="text-xs text-muted-foreground">
                        {analytics.hourlyDistribution[analytics.peakHour]} logins
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Peak Day</CardTitle>
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics.peakDayName}</div>
                      <p className="text-xs text-muted-foreground">
                        {analytics.dayOfWeekDistribution[analytics.peakDay]} logins
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Hourly Distribution Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Login Activity by Hour</CardTitle>
                    <CardDescription>Peak login times throughout the day</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(analytics.hourlyDistribution)
                        .sort(([a], [b]) => parseInt(a) - parseInt(b))
                        .map(([hour, count]) => {
                          const maxCount = Math.max(...Object.values(analytics.hourlyDistribution));
                          const percentage = (count / maxCount) * 100;
                          return (
                            <div key={hour} className="flex items-center gap-4">
                              <div className="w-20 text-sm text-muted-foreground">
                                {getHourLabel(parseInt(hour))}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-muted rounded-full h-6 relative overflow-hidden">
                                    <div
                                      className="bg-primary h-full rounded-full transition-all"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium w-12 text-right">{count}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>

                {/* Day of Week Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle>Login Activity by Day of Week</CardTitle>
                    <CardDescription>Weekly login patterns</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(analytics.dayOfWeekDistribution)
                        .sort(([a], [b]) => parseInt(a) - parseInt(b))
                        .map(([day, count]) => {
                          const maxCount = Math.max(...Object.values(analytics.dayOfWeekDistribution));
                          const percentage = (count / maxCount) * 100;
                          return (
                            <div key={day} className="flex items-center gap-4">
                              <div className="w-20 text-sm text-muted-foreground">
                                {getDayName(parseInt(day))}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-muted rounded-full h-6 relative overflow-hidden">
                                    <div
                                      className="bg-secondary h-full rounded-full transition-all"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium w-12 text-right">{count}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>

                {/* Device Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle>Device Type Distribution</CardTitle>
                    <CardDescription>Login devices breakdown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      {Object.entries(analytics.deviceDistribution).map(([device, count]) => {
                        const total = Object.values(analytics.deviceDistribution).reduce((a, b) => a + b, 0);
                        const percentage = (count / total) * 100;
                        return (
                          <div key={device} className="text-center">
                            <div className="flex justify-center mb-2">
                              {getDeviceIcon(device)}
                            </div>
                            <p className="text-sm font-medium capitalize">{device || 'Unknown'}</p>
                            <p className="text-2xl font-bold">{count}</p>
                            <p className="text-xs text-muted-foreground">{percentage.toFixed(1)}%</p>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Daily Trend (Last 30 days) */}
                <Card>
                  <CardHeader>
                    <CardTitle>Daily Login Trend</CardTitle>
                    <CardDescription>Last 30 days login activity</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(analytics.dailyDistribution)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([date, count]) => {
                          const maxCount = Math.max(...Object.values(analytics.dailyDistribution));
                          const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
                          return (
                            <div key={date} className="flex items-center gap-4">
                              <div className="w-24 text-sm text-muted-foreground">
                                {format(new Date(date), 'MMM dd')}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-muted rounded-full h-6 relative overflow-hidden">
                                    <div
                                      className="bg-primary h-full rounded-full transition-all"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium w-12 text-right">{count}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <p className="text-muted-foreground text-center py-8">No analytics data available</p>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}

