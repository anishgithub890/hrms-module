'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Building2 } from 'lucide-react';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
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

export default function CompaniesPage() {
  const { isSuperAdmin, isCompanyAdmin } = useAuth();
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
  const [editLogEnabled, setEditLogEnabled] = useState(false);
  const [editLogLoading, setEditLogLoading] = useState(false);

  // Check if user is super admin or company admin
  const isSuper = isSuperAdmin();
  const isCompany = isCompanyAdmin();

  useEffect(() => {
    if (isSuper) {
      fetchCompanies();
    } else if (isCompany) {
      fetchMyCompany();
      fetchEditLogStatus();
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
      if (response.data) {
        setEditLogEnabled(response.data.editLogEnabled || false);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch company details');
    } finally {
      setLoading(false);
    }
  };

  const fetchEditLogStatus = async () => {
    try {
      const response = await companyApi.getEditLogStatus();
      setEditLogEnabled(response.data?.editLogEnabled || false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch edit log status');
    }
  };

  const handleEditLogToggle = async (enabled: boolean) => {
    setEditLogLoading(true);
    try {
      if (enabled) {
        await companyApi.enableEditLog();
        toast.success('Edit logging enabled successfully');
      } else {
        await companyApi.disableEditLog();
        toast.success('Edit logging disabled successfully');
      }
      setEditLogEnabled(enabled);
      await fetchMyCompany(); // Refresh company data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update edit log settings');
      // Revert on error
      await fetchEditLogStatus();
    } finally {
      setEditLogLoading(false);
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
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
    },
    {
      key: 'subscriptionPlan',
      header: 'Plan',
      render: (row: Company) => (
        <Badge variant={row.subscriptionPlan === 'enterprise' ? 'default' : 'secondary'}>
          {row.subscriptionPlan}
        </Badge>
      ),
    },
    {
      key: 'maxUsers',
      header: 'User Limit',
      render: (row: Company) => `${row.currentUserCount} / ${row.maxUsers}`,
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row: Company) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'licenseExpiryDate',
      header: 'License Expiry',
      render: (row: Company) =>
        row.licenseExpiryDate ? format(new Date(row.licenseExpiryDate), 'MMM dd, yyyy') : '-',
    },
  ];

  // Company Admin: Show own company management
  if (isCompany && !isSuper) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Company Settings</h1>
              <p className="text-muted-foreground">Manage your company information</p>
            </div>
            {myCompany && (
              <Button onClick={() => {
                setSelectedCompany(myCompany);
                setIsDialogOpen(true);
              }}>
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
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Company Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Company Name</p>
                      <p className="font-medium">{myCompany.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{myCompany.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{myCompany.phone || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Website</p>
                      <p className="font-medium">{myCompany.website || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Tax ID</p>
                      <p className="font-medium">{myCompany.taxId || 'Not set'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Address</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Address</p>
                      <p className="font-medium">{myCompany.address || 'Not set'}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">City</p>
                        <p className="font-medium">{myCompany.city || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">State</p>
                        <p className="font-medium">{myCompany.state || 'Not set'}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Country</p>
                        <p className="font-medium">{myCompany.country || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Zip Code</p>
                        <p className="font-medium">{myCompany.zipCode || 'Not set'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Subscription & Limits</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Subscription Plan</p>
                      <Badge variant={myCompany.subscriptionPlan === 'enterprise' ? 'default' : 'secondary'}>
                        {myCompany.subscriptionPlan}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">User Limit</p>
                      <p className="font-medium">{myCompany.currentUserCount} / {myCompany.maxUsers} users</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">License Expiry</p>
                      <p className="font-medium">
                        {myCompany.licenseExpiryDate
                          ? format(new Date(myCompany.licenseExpiryDate), 'MMM dd, yyyy')
                          : 'No expiry date'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant={myCompany.isActive ? 'default' : 'secondary'}>
                        {myCompany.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div>
                        <Label htmlFor="editLog" className="text-sm font-medium">
                          Edit Logging
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Track all changes made to company data
                        </p>
                      </div>
                      <Switch
                        id="editLog"
                        checked={editLogEnabled}
                        onCheckedChange={handleEditLogToggle}
                        disabled={editLogLoading}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Company Statistics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Users</p>
                      <p className="text-2xl font-bold">{myCompany._count?.users || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Employees</p>
                      <p className="text-2xl font-bold">{myCompany._count?.employees || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Leads</p>
                      <p className="text-2xl font-bold">{myCompany._count?.leads || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Contacts</p>
                      <p className="text-2xl font-bold">{myCompany._count?.contacts || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Deals</p>
                      <p className="text-2xl font-bold">{myCompany._count?.deals || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Accounts</p>
                      <p className="text-2xl font-bold">{myCompany._count?.accounts || 0}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <p className="text-muted-foreground">Company information not available</p>
              </div>
            </div>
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
            <h1 className="text-3xl font-bold">Companies</h1>
            <p className="text-muted-foreground">Manage license holders and their user limits</p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Company
          </Button>
        </div>

        <DataTable
          data={companies}
          columns={columns}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          onSearch={setSearch}
          searchPlaceholder="Search companies..."
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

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

