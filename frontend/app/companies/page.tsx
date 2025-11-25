'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Building2, Users, CheckCircle2, XCircle, Calendar, TrendingUp } from 'lucide-react';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CompanyForm } from '@/components/company/company-form';
import { useCurrency } from '@/lib/contexts/currency-context';

export default function CompaniesPage() {
  const { isSuperAdmin, isCompanyAdmin } = useAuth();
  const { currency: currentCurrency } = useCurrency();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [myCompany, setMyCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  // Check if user is super admin or company admin
  const isSuper = isSuperAdmin();
  const isCompany = isCompanyAdmin();

  useEffect(() => {
    if (isSuper) {
      fetchCompanies();
    } else if (isCompany) {
      fetchMyCompany();
    }
  }, [page, search, isSuper, isCompany]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const response = await companyApi.getCompanies({
        page,
        limit: 10,
        search,
      });
      setCompanies(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyCompany = async () => {
    setLoading(true);
    try {
      const response = await companyApi.getMyCompany();
      setMyCompany(response.data || null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch company details');
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteClick = (company: Company) => {
    setCompanyToDelete(company);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!companyToDelete) return;

    try {
      await companyApi.deleteCompany(companyToDelete.id);
      toast.success('Company deleted successfully');
      setDeleteDialogOpen(false);
      setCompanyToDelete(null);
      fetchCompanies();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete company');
    }
  };

  const handleEdit = (company: Company) => {
    setSelectedCompany(company);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedCompany(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedCompany(null);
    if (isSuper) {
      fetchCompanies();
    } else if (isCompany) {
      fetchMyCompany();
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Company Name',
      render: (row: Company) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="font-medium">{row.name}</div>
            {row.email && (
              <div className="text-sm text-muted-foreground">{row.email}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'subscriptionPlan',
      header: 'Plan',
      render: (row: Company) => (
        <Badge variant={row.subscriptionPlan === 'enterprise' ? 'default' : row.subscriptionPlan === 'premium' ? 'secondary' : 'outline'}>
          {row.subscriptionPlan.charAt(0).toUpperCase() + row.subscriptionPlan.slice(1)}
        </Badge>
      ),
    },
    {
      key: 'maxUsers',
      header: 'Users',
      render: (row: Company) => (
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            <span className="font-medium">{row.currentUserCount}</span>
            <span className="text-muted-foreground"> / {row.maxUsers}</span>
          </span>
        </div>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row: Company) => (
        <div className="flex items-center gap-2">
          {row.isActive ? (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          ) : (
            <XCircle className="h-4 w-4 text-red-600" />
          )}
          <Badge variant={row.isActive ? 'default' : 'secondary'}>
            {row.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'licenseExpiryDate',
      header: 'License Expiry',
      render: (row: Company) => (
        row.licenseExpiryDate ? (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{format(new Date(row.licenseExpiryDate), 'MMM dd, yyyy')}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      ),
    },
  ];

  // Company Admin: Show own company management
  if (isCompany && !isSuper) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                Company Settings
              </h1>
              <p className="text-muted-foreground mt-1">Manage your company information and settings</p>
            </div>
            {myCompany && (
              <Button onClick={() => {
                setSelectedCompany(myCompany);
                setIsDialogOpen(true);
              }} size="lg">
                <Building2 className="mr-2 h-4 w-4" />
                Edit Company
              </Button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Loading...</p>
              </div>
            </div>
          ) : myCompany ? (
            <>
              {/* Stats Cards */}
              <div className="grid gap-4 md:grid-cols-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Users</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="overflow-hidden">
                    <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                      {myCompany._count?.users || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {myCompany.currentUserCount} / {myCompany.maxUsers} limit
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Employees</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="overflow-hidden">
                    <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                      {myCompany._count?.employees || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Total employees</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Leads</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="overflow-hidden">
                    <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                      {myCompany._count?.leads || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Sales leads</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Contacts</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="overflow-hidden">
                    <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                      {myCompany._count?.contacts || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Customer contacts</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Deals</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="overflow-hidden">
                    <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                      {myCompany._count?.deals || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Active deals</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Accounts</CardTitle>
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="overflow-hidden">
                      <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                      {myCompany._count?.accounts || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Customer accounts</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Company Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Company Information</CardTitle>
                    <CardDescription>Basic company details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Company Name</p>
                      <p className="font-medium text-lg">{myCompany.name}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{myCompany.email}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{myCompany.phone || 'Not set'}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Website</p>
                        <p className="font-medium">{myCompany.website ? (
                          <a href={myCompany.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            {myCompany.website}
                          </a>
                        ) : 'Not set'}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Tax ID</p>
                        <p className="font-medium">{myCompany.taxId || 'Not set'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Address Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Address Information</CardTitle>
                    <CardDescription>Company location details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Street Address</p>
                      <p className="font-medium">{myCompany.address || 'Not set'}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">City</p>
                        <p className="font-medium">{myCompany.city || 'Not set'}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">State</p>
                        <p className="font-medium">{myCompany.state || 'Not set'}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Country</p>
                        <p className="font-medium">{myCompany.country || 'Not set'}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Zip Code</p>
                        <p className="font-medium">{myCompany.zipCode || 'Not set'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Subscription & Limits */}
                <Card>
                  <CardHeader>
                    <CardTitle>Subscription & Limits</CardTitle>
                    <CardDescription>Plan details and user limits</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Subscription Plan</p>
                      <Badge variant={myCompany.subscriptionPlan === 'enterprise' ? 'default' : 'secondary'} className="text-sm">
                        {myCompany.subscriptionPlan.charAt(0).toUpperCase() + myCompany.subscriptionPlan.slice(1)}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">User Limit</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${(myCompany.currentUserCount / myCompany.maxUsers) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">
                          {myCompany.currentUserCount} / {myCompany.maxUsers}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">License Expiry</p>
                      <p className="font-medium">
                        {myCompany.licenseExpiryDate
                          ? format(new Date(myCompany.licenseExpiryDate), 'MMM dd, yyyy')
                          : 'No expiry date'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant={myCompany.isActive ? 'default' : 'secondary'}>
                        {myCompany.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Currency */}
                <Card>
                  <CardHeader>
                    <CardTitle>Currency Settings</CardTitle>
                    <CardDescription>Default currency configuration</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Default Currency</p>
                      <p className="font-medium text-lg">
                        {currentCurrency || myCompany.currency || 'AED'}
                      </p>
                      {myCompany.currency && myCompany.currency !== currentCurrency && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Company setting: {myCompany.currency}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <p className="text-muted-foreground">Company information not available</p>
                </div>
              </CardContent>
            </Card>
          )}

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Company</DialogTitle>
                <DialogDescription>
                  Update your company information
                </DialogDescription>
              </DialogHeader>
              <CompanyForm company={selectedCompany} onSuccess={handleDialogClose} isCompanyAdmin={true} />
            </DialogContent>
          </Dialog>
        </div>
      </MainLayout>
    );
  }

  // Super Admin: Show all companies management
  if (!isSuper) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Access Denied</h2>
            <p className="text-muted-foreground">Only super admin or company admin can access this page.</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              Companies
            </h1>
            <p className="text-muted-foreground mt-1">Manage license holders and their user limits</p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Add Company
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {total}
              </div>
              <p className="text-xs text-muted-foreground mt-1">All companies</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Companies</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {companies.filter(c => c.isActive).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Currently active</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {companies.reduce((sum, c) => sum + c.currentUserCount, 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Across all companies</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">User Capacity</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
                <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {companies.reduce((sum, c) => sum + c.maxUsers, 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total capacity</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Companies</CardTitle>
            <CardDescription>A comprehensive list of all license holders</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={companies}
              columns={columns}
              loading={loading}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onSearch={setSearch}
              searchPlaceholder="Search companies by name, email, or plan..."
              pagination={{
                page,
                limit: 10,
                total,
                totalPages: Math.ceil(total / 10),
                onPageChange: setPage,
              }}
            />
          </CardContent>
        </Card>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the company
                {companyToDelete && ` "${companyToDelete.name}"`} and all associated data including users, employees, and records.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setCompanyToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedCompany ? 'Edit Company' : 'Create New Company'}
              </DialogTitle>
              <DialogDescription>
                {selectedCompany
                  ? 'Update company information and user limits'
                  : 'Add a new company (license holder) and set user limits'}
              </DialogDescription>
            </DialogHeader>
            <CompanyForm company={selectedCompany} onSuccess={handleDialogClose} />
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}

