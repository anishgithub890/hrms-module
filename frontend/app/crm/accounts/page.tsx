'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Building2, Mail, Phone, Globe, Users, DollarSign } from 'lucide-react';
import { crmApi } from '@/lib/api/crm';
import { Account } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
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
import { AccountForm } from '@/components/crm/account-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrency } from '@/lib/contexts/currency-context';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function AccountsPage() {
  const { formatCurrency, currency: defaultCurrency } = useCurrency();
  const { user } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const response = await crmApi.getAccounts({
        page,
        limit: 10,
        search,
      });
      setAccounts(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, [page, search]);

  // Subscribe to real-time account updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('account.created', (event) => {
      if (event.companyId === user?.companyId) {
        setAccounts((prev) => {
          if (prev.find((a) => a.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New account created');
      }
    });

    const unsubscribeUpdated = subscribe('account.updated', (event) => {
      if (event.companyId === user?.companyId) {
        setAccounts((prev) =>
          prev.map((a) => (a.id === event.entityId ? event.data : a))
        );
        if (selectedAccount?.id === event.entityId) {
          setSelectedAccount(event.data);
        }
      }
    });

    const unsubscribeDeleted = subscribe('account.deleted', (event) => {
      if (event.companyId === user?.companyId) {
        setAccounts((prev) => prev.filter((a) => a.id !== event.entityId));
        if (selectedAccount?.id === event.entityId) {
          setSelectedAccount(null);
          setIsDialogOpen(false);
        }
        toast.success('Account deleted');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, user?.companyId, selectedAccount]);

  const handleDeleteClick = (account: Account) => {
    setAccountToDelete(account);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!accountToDelete) return;

    try {
      await crmApi.deleteAccount(accountToDelete.id);
      toast.success('Account deleted successfully');
      setDeleteDialogOpen(false);
      setAccountToDelete(null);
      fetchAccounts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    }
  };

  const handleEdit = (account: Account) => {
    setSelectedAccount(account);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedAccount(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedAccount(null);
    fetchAccounts();
  };

  const columns = [
    {
      key: 'name',
      header: 'Account',
      render: (row: Account) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="font-medium">{row.name}</div>
            {row.industry && (
              <div className="text-sm text-muted-foreground">{row.industry}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: Account) => (
        row.type ? (
          <Badge variant={row.type === 'Customer' ? 'default' : 'secondary'}>
            {row.type}
          </Badge>
        ) : '-'
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (row: Account) => (
        <div className="space-y-1">
          {row.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-3 w-3 text-muted-foreground" />
              <a href={`mailto:${row.email}`} className="text-primary hover:underline">
                {row.email}
              </a>
            </div>
          )}
          {row.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-3 w-3 text-muted-foreground" />
              <span>{row.phone}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'revenue',
      header: 'Revenue',
      render: (row: Account) => (
        row.annualRevenue ? formatCurrency(row.annualRevenue, defaultCurrency) : '-'
      ),
    },
    {
      key: 'employees',
      header: 'Employees',
      render: (row: Account) => (
        row.employeeCount ? (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>{row.employeeCount.toLocaleString()}</span>
          </div>
        ) : '-'
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row: Account) => (
        (row.city || row.country) ? (
          <span className="text-sm">
            {[row.city, row.country].filter(Boolean).join(', ')}
          </span>
        ) : '-'
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Account) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
  ];

  const totalRevenue = accounts.reduce((sum, acc) => sum + (acc.annualRevenue || 0), 0);
  const totalEmployees = accounts.reduce((sum, acc) => sum + (acc.employeeCount || 0), 0);

  return (
    <PermissionGuard requiredPermissions={['crm:accounts:view', 'crm:accounts:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
            <p className="text-muted-foreground mt-1">
              Manage your customer accounts and organizations
            </p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Add Account
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Accounts</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {total}
              </div>
              <p className="text-xs text-muted-foreground mt-1">All accounts</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {formatCurrency(totalRevenue, defaultCurrency)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Combined annual revenue</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {totalEmployees.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Across all accounts</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {accounts.filter(a => {
                  const created = new Date(a.createdAt);
                  const now = new Date();
                  return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                }).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">New accounts</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>All Accounts</CardTitle>
                <CardDescription>A comprehensive list of all your accounts</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <DataTable
              data={accounts}
              columns={columns}
              loading={loading}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onSearch={setSearch}
              searchPlaceholder="Search accounts by name, industry, or type..."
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
                This action cannot be undone. This will permanently delete the account
                {accountToDelete && ` "${accountToDelete.name}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setAccountToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedAccount ? 'Edit Account' : 'Create New Account'}</DialogTitle>
              <DialogDescription>
                {selectedAccount ? 'Update account information' : 'Add a new account to your CRM'}
              </DialogDescription>
            </DialogHeader>
            <AccountForm account={selectedAccount} onSuccess={handleDialogClose} />
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

