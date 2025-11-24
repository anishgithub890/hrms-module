'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Building2 } from 'lucide-react';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store/auth-store';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CompanyForm } from '@/components/company/company-form';

export default function CompaniesPage() {
  const { isSuperAdmin } = useAuthStore();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  useEffect(() => {
    if (!isSuperAdmin()) {
      toast.error('Access denied. Super admin only.');
      return;
    }
    fetchCompanies();
  }, [page, search, isSuperAdmin]);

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

  const handleDelete = async (company: Company) => {
    if (!confirm('Are you sure you want to delete this company?')) return;

    try {
      await companyApi.deleteCompany(company.id);
      toast.success('Company deleted successfully');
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
    fetchCompanies();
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

  if (!isSuperAdmin()) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Access Denied</h2>
            <p className="text-muted-foreground">Only super admin can access this page.</p>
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
          onDelete={handleDelete}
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

