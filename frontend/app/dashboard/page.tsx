'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, Briefcase, DollarSign, Calendar, FileText, Building2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { crmApi } from '@/lib/api/crm';
import { hrmsApi } from '@/lib/api/hrms';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    leads: 0,
    deals: 0,
    accounts: 0,
    employees: 0,
    revenue: 0,
    activities: 0,
    attendance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [leadsRes, dealsRes, accountsRes, employeesRes] = await Promise.all([
          crmApi.getLeads({ page: 1, limit: 1 }),
          crmApi.getDeals({ page: 1, limit: 1 }),
          crmApi.getAccounts({ page: 1, limit: 1 }),
          hrmsApi.getEmployees({ page: 1, limit: 1 }),
        ]);

        setStats({
          leads: leadsRes.pagination?.total || 0,
          deals: dealsRes.pagination?.total || 0,
          accounts: accountsRes.pagination?.total || 0,
          employees: employeesRes.pagination?.total || 0,
          revenue: 0, // Calculate from deals
          activities: 0,
          attendance: 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Leads',
      value: stats.leads,
      icon: TrendingUp,
      description: 'Active leads in pipeline',
      color: 'text-blue-600',
      href: '/crm/leads',
    },
    {
      title: 'Active Deals',
      value: stats.deals,
      icon: Briefcase,
      description: 'Deals in progress',
      color: 'text-green-600',
      href: '/crm/deals',
    },
    {
      title: 'Accounts',
      value: stats.accounts,
      icon: Building2,
      description: 'Total accounts',
      color: 'text-indigo-600',
      href: '/crm/accounts',
    },
    {
      title: 'Employees',
      value: stats.employees,
      icon: Users,
      description: 'Total employees',
      color: 'text-purple-600',
      href: '/hrms/employees',
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.firstName} {user?.lastName}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link key={stat.title} href={stat.href}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                <CardContent className="overflow-hidden">
                  <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                    {stat.value}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href="/crm/leads"
                className="block rounded-lg border p-3 hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  <span>View Leads</span>
                </div>
              </Link>
              <Link
                href="/crm/deals"
                className="block rounded-lg border p-3 hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  <span>View Deals</span>
                </div>
              </Link>
              <Link
                href="/crm/accounts"
                className="block rounded-lg border p-3 hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  <span>View Accounts</span>
                </div>
              </Link>
              <Link
                href="/hrms/employees"
                className="block rounded-lg border p-3 hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>View Employees</span>
                </div>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates and changes</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">No recent activity</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

