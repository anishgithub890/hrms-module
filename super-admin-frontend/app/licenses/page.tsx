'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Search, X, Shield, Calendar, Users, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { superAdminApi, CompanyWithLicense } from '@/lib/api/super-admin';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LicensesPage() {
  const [companies, setCompanies] = useState<CompanyWithLicense[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expiredFilter, setExpiredFilter] = useState<string>('all');

  useEffect(() => {
    fetchCompanies();
  }, [page, search, planFilter, statusFilter, expiredFilter]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };

      if (search) {
        params.search = search;
      }

      if (planFilter !== 'all') {
        params.subscriptionPlan = planFilter;
      }

      if (statusFilter !== 'all') {
        params.isActive = statusFilter === 'active';
      }

      if (expiredFilter !== 'all') {
        params.licenseExpired = expiredFilter === 'expired';
      }

      const response = await superAdminApi.getCompaniesWithLicenses(params);
      setCompanies(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch licenses');
    } finally {
      setLoading(false);
    }
  };

  const isLicenseExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  const isLicenseExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const daysUntilExpiry = Math.ceil(
      (new Date(expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  };

  const getPlanColor = (plan: string) => {
    switch (plan?.toLowerCase()) {
      case 'enterprise':
        return 'default';
      case 'premium':
        return 'secondary';
      case 'basic':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Company',
      render: (company: CompanyWithLicense) => (
        <div>
          <p className="font-medium">{company.name}</p>
          <p className="text-xs text-muted-foreground">{company.slug}</p>
        </div>
      ),
    },
    {
      key: 'subscriptionPlan',
      header: 'Plan',
      render: (company: CompanyWithLicense) => (
        <Badge variant={getPlanColor(company.subscriptionPlan)}>
          {company.subscriptionPlan || 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'licenseExpiryDate',
      header: 'License Expiry',
      render: (company: CompanyWithLicense) => {
        if (!company.licenseExpiryDate) {
          return <Badge variant="outline">No Expiry</Badge>;
        }

        const expired = isLicenseExpired(company.licenseExpiryDate);
        const expiringSoon = isLicenseExpiringSoon(company.licenseExpiryDate);

        return (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className={`text-sm ${expired ? 'text-destructive font-medium' : expiringSoon ? 'text-orange-600 font-medium' : ''}`}>
                {format(new Date(company.licenseExpiryDate), 'MMM dd, yyyy')}
              </p>
              {expired && (
                <Badge variant="destructive" className="mt-1">
                  Expired
                </Badge>
              )}
              {expiringSoon && !expired && (
                <Badge variant="outline" className="mt-1 border-orange-500 text-orange-600">
                  Expiring Soon
                </Badge>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: 'users',
      header: 'Users',
      render: (company: CompanyWithLicense) => (
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">
              {company.currentUserCount} / {company.maxUsers}
            </p>
            <p className="text-xs text-muted-foreground">
              {((company.currentUserCount / company.maxUsers) * 100).toFixed(0)}% used
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (company: CompanyWithLicense) => (
        <div className="flex items-center gap-2">
          {company.isActive ? (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-red-600" />
          )}
          <Badge variant={company.isActive ? 'default' : 'destructive'}>
            {company.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (company: CompanyWithLicense) => (
        <span className="text-sm text-muted-foreground">
          {format(new Date(company.createdAt), 'MMM dd, yyyy')}
        </span>
      ),
    },
  ];

  const expiredCount = companies.filter(c => c.licenseExpiryDate && isLicenseExpired(c.licenseExpiryDate)).length;
  const expiringSoonCount = companies.filter(c => c.licenseExpiryDate && isLicenseExpiringSoon(c.licenseExpiryDate)).length;
  const activeCount = companies.filter(c => c.isActive).length;

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">License Management</h1>
            <p className="text-muted-foreground">
              Monitor and manage company licenses and subscriptions
            </p>
          </div>
          <Button onClick={fetchCompanies} variant="outline">
            <Shield className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Licenses</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">
                {activeCount} active companies
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expired</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{expiredCount}</div>
              <p className="text-xs text-muted-foreground">
                Licenses expired
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
              <Calendar className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{expiringSoonCount}</div>
              <p className="text-xs text-muted-foreground">
                Within 30 days
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeCount}</div>
              <p className="text-xs text-muted-foreground">
                Active companies
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <Label>Search</Label>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search companies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
          <div className="w-[150px]">
            <Label>Plan</Label>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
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
          <div className="w-[150px]">
            <Label>License Status</Label>
            <Select value={expiredFilter} onValueChange={setExpiredFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="valid">Valid</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {(search || planFilter !== 'all' || statusFilter !== 'all' || expiredFilter !== 'all') && (
            <Button
              variant="outline"
              onClick={() => {
                setSearch('');
                setPlanFilter('all');
                setStatusFilter('all');
                setExpiredFilter('all');
              }}
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>

        <DataTable
          columns={columns}
          data={companies}
          loading={loading}
          pagination={{
            page,
            total,
            limit: 10,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />
      </div>
    </MainLayout>
  );
}

