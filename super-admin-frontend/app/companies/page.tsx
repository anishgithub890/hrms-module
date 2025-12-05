'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Building2, Users, CheckCircle2, XCircle, Calendar, Edit, Trash2, Power, PowerOff, MoreHorizontal, RotateCcw, Trash } from 'lucide-react';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CompanyForm } from '@/components/company/company-form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [activateDialogOpen, setActivateDialogOpen] = useState(false);
  const [companyToActivate, setCompanyToActivate] = useState<Company | null>(null);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [showTrash, setShowTrash] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [companyToRestore, setCompanyToRestore] = useState<Company | null>(null);
  const [permanentDeleteDialogOpen, setPermanentDeleteDialogOpen] = useState(false);
  const [permanentDeleteConfirmationText, setPermanentDeleteConfirmationText] = useState('');
  const [companyToPermanentDelete, setCompanyToPermanentDelete] = useState<Company | null>(null);

  useEffect(() => {
    fetchCompanies();
  }, [page, search, statusFilter, planFilter, showTrash]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };
      
      if (showTrash) {
        params.deleted = true;
        params.isActive = false; // Show only inactive companies in trash
      }
      
      if (search) {
        params.search = search;
      }
      
      if (statusFilter !== 'all' && !showTrash) {
        params.isActive = statusFilter === 'active';
      }
      
      if (planFilter !== 'all') {
        params.subscriptionPlan = planFilter;
      }

      const response = showTrash 
        ? await companyApi.getDeletedCompanies(params)
        : await companyApi.getAllCompanies(params);
      setCompanies(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedCompany(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (company: Company) => {
    setSelectedCompany(company);
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (company: Company) => {
    setCompanyToDelete(company);
    setDeleteConfirmationText('');
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!companyToDelete) return;
    
    // Double verification - must type "delete"
    if (deleteConfirmationText.toLowerCase() !== 'delete') {
      toast.error('Please type "delete" to confirm');
      return;
    }

    try {
      await companyApi.deleteCompany(companyToDelete.id);
      toast.success('Company moved to trash successfully');
      setDeleteDialogOpen(false);
      setCompanyToDelete(null);
      setDeleteConfirmationText('');
      fetchCompanies();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete company');
    }
  };

  const handleRestoreClick = (company: Company) => {
    setCompanyToRestore(company);
    setRestoreDialogOpen(true);
  };

  const handleRestoreConfirm = async () => {
    if (!companyToRestore) return;

    try {
      await companyApi.restoreCompany(companyToRestore.id);
      toast.success('Company restored successfully');
      setRestoreDialogOpen(false);
      setCompanyToRestore(null);
      fetchCompanies();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to restore company');
    }
  };

  const handlePermanentDeleteClick = (company: Company) => {
    setCompanyToPermanentDelete(company);
    setPermanentDeleteConfirmationText('');
    setPermanentDeleteDialogOpen(true);
  };

  const handlePermanentDeleteConfirm = async () => {
    if (!companyToPermanentDelete) return;
    
    // Double verification - must type company name
    if (permanentDeleteConfirmationText !== companyToPermanentDelete.name) {
      toast.error(`Please type "${companyToPermanentDelete.name}" to confirm permanent deletion`);
      return;
    }

    try {
      await companyApi.permanentlyDeleteCompany(companyToPermanentDelete.id);
      toast.success('Company permanently deleted');
      setPermanentDeleteDialogOpen(false);
      setCompanyToPermanentDelete(null);
      setPermanentDeleteConfirmationText('');
      fetchCompanies();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to permanently delete company');
    }
  };

  const handleActivateClick = (company: Company) => {
    setCompanyToActivate(company);
    setActivateDialogOpen(true);
  };

  const handleActivateConfirm = async () => {
    if (!companyToActivate) return;

    try {
      if (companyToActivate.isActive) {
        await companyApi.deactivateCompany(companyToActivate.id);
        toast.success('Company deactivated successfully');
      } else {
        await companyApi.activateCompany(companyToActivate.id);
        toast.success('Company activated successfully');
      }
      setActivateDialogOpen(false);
      setCompanyToActivate(null);
      fetchCompanies();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update company status');
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge variant="default" className="bg-green-500">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Active
      </Badge>
    ) : (
      <Badge variant="destructive">
        <XCircle className="h-3 w-3 mr-1" />
        Inactive
      </Badge>
    );
  };

  const getPlanBadge = (plan: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      basic: 'outline',
      premium: 'secondary',
      enterprise: 'default',
    };
    return (
      <Badge variant={variants[plan] || 'outline'}>
        {plan.charAt(0).toUpperCase() + plan.slice(1)}
      </Badge>
    );
  };

  const columns = [
    {
      key: 'name',
      header: 'Company',
      render: (row: Company) => (
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <div>
            <div className="font-medium">{row.name}</div>
            <div className="text-sm text-muted-foreground">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'slug',
      header: 'Slug',
      render: (row: Company) => (
        <code className="text-xs bg-muted px-2 py-1 rounded">{row.slug}</code>
      ),
    },
    {
      key: 'users',
      header: 'Users',
      render: (row: Company) => (
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span>
            {row._count?.users || row.currentUserCount || 0} / {row.maxUsers}
          </span>
        </div>
      ),
    },
    {
      key: 'subscriptionPlan',
      header: 'Plan',
      render: (row: Company) => getPlanBadge(row.subscriptionPlan),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Company) => getStatusBadge(row.isActive),
    },
    {
      key: 'licenseExpiryDate',
      header: 'License Expiry',
      render: (row: Company) => {
        if (row.licenseExpiryDate) {
          const expiryDate = new Date(row.licenseExpiryDate);
          const isExpired = expiryDate < new Date();
          return (
            <div className="flex items-center gap-2">
              <Calendar className={`h-4 w-4 ${isExpired ? 'text-destructive' : 'text-muted-foreground'}`} />
              <span className={isExpired ? 'text-destructive' : ''}>
                {format(expiryDate, 'MMM dd, yyyy')}
              </span>
            </div>
          );
        }
        return <span className="text-muted-foreground">No expiry</span>;
      },
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Company) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
    ...(showTrash ? [{
      key: 'deletedAt',
      header: 'Deleted',
      render: (row: Company) => row.deletedAt 
        ? format(new Date(row.deletedAt), 'MMM dd, yyyy HH:mm')
        : '-',
    }] : []),
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Company) => {
        if (showTrash) {
          // Actions for deleted companies (in trash)
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleRestoreClick(row)}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Restore Company
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handlePermanentDeleteClick(row)}
                  className="text-destructive"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Permanently Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        }
        
        // Actions for active companies
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Company
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleActivateClick(row)}
                className={row.isActive ? 'text-destructive' : ''}
              >
                {row.isActive ? (
                  <>
                    <PowerOff className="mr-2 h-4 w-4" />
                    Deactivate
                  </>
                ) : (
                  <>
                    <Power className="mr-2 h-4 w-4" />
                    Activate
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteClick(row)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Move to Trash
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{showTrash ? 'Trash' : 'Companies Management'}</h1>
            <p className="text-muted-foreground mt-1">
              {showTrash 
                ? 'Restore or permanently delete companies'
                : 'Manage all companies in the system'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={showTrash ? 'outline' : 'ghost'}
              onClick={() => {
                setShowTrash(false);
                setPage(1);
              }}
            >
              Companies
            </Button>
            <Button
              variant={showTrash ? 'default' : 'outline'}
              onClick={() => {
                setShowTrash(true);
                setPage(1);
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Trash
            </Button>
            {!showTrash && (
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Create Company
              </Button>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{showTrash ? 'Deleted Companies' : 'Companies'}</CardTitle>
            <CardDescription>
              {showTrash 
                ? 'Companies moved to trash. You can restore them or permanently delete.'
                : 'All companies registered in the system'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search companies..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              {!showTrash && (
                <>
                  <Select value={statusFilter} onValueChange={(value) => {
                    setStatusFilter(value);
                    setPage(1);
                  }}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={planFilter} onValueChange={(value) => {
                    setPlanFilter(value);
                    setPage(1);
                  }}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Plan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Plans</SelectItem>
                      <SelectItem value="basic">Basic</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </>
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
          </CardContent>
        </Card>

        {/* Create/Edit Company Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedCompany ? 'Edit Company' : 'Create New Company'}
              </DialogTitle>
              <DialogDescription>
                {selectedCompany
                  ? 'Update company information'
                  : 'Create a new company in the system'}
              </DialogDescription>
            </DialogHeader>
            <CompanyForm
              company={selectedCompany}
              onSuccess={() => {
                setIsDialogOpen(false);
                setSelectedCompany(null);
                fetchCompanies();
              }}
              onCancel={() => {
                setIsDialogOpen(false);
                setSelectedCompany(null);
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Company Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={(open) => {
          setDeleteDialogOpen(open);
          if (!open) {
            setDeleteConfirmationText('');
            setCompanyToDelete(null);
          }
        }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Move Company to Trash</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to move <strong>{companyToDelete?.name}</strong> to trash? The company
                will be deactivated and moved to trash. You can restore it later or permanently delete it.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-4">
              <Label htmlFor="delete-confirm" className="text-sm font-medium">
                To confirm, type <span className="font-mono font-bold">delete</span> below:
              </Label>
              <Input
                id="delete-confirm"
                type="text"
                value={deleteConfirmationText}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDeleteConfirmationText(e.target.value)}
                placeholder="Type 'delete' to confirm"
                className="mt-2"
                autoFocus
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => {
                setDeleteConfirmationText('');
                setCompanyToDelete(null);
              }}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteConfirm}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleteConfirmationText.toLowerCase() !== 'delete'}
              >
                Move to Trash
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Activate/Deactivate Company Dialog */}
        <AlertDialog open={activateDialogOpen} onOpenChange={setActivateDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {companyToActivate?.isActive ? 'Deactivate Company' : 'Activate Company'}
              </AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to {companyToActivate?.isActive ? 'deactivate' : 'activate'}{' '}
                <strong>{companyToActivate?.name}</strong>?{' '}
                {companyToActivate?.isActive
                  ? 'Users will not be able to access the system.'
                  : 'Users will be able to access the system.'}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleActivateConfirm}>
                {companyToActivate?.isActive ? 'Deactivate' : 'Activate'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Restore Company Dialog */}
        <AlertDialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Restore Company</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to restore <strong>{companyToRestore?.name}</strong>? The company
                will be reactivated and users will be able to access the system again.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRestoreConfirm}>
                Restore
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Permanently Delete Company Dialog */}
        <AlertDialog open={permanentDeleteDialogOpen} onOpenChange={(open) => {
          setPermanentDeleteDialogOpen(open);
          if (!open) {
            setPermanentDeleteConfirmationText('');
            setCompanyToPermanentDelete(null);
          }
        }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Permanently Delete Company</AlertDialogTitle>
              <AlertDialogDescription>
                <div className="space-y-2">
                  <p>
                    This action <strong>cannot be undone</strong>. This will permanently delete{' '}
                    <strong>{companyToPermanentDelete?.name}</strong> and all associated data including:
                  </p>
                  <ul className="list-disc list-inside text-sm text-muted-foreground">
                    <li>All users and their accounts</li>
                    <li>All employees and HR records</li>
                    <li>All CRM data (leads, contacts, deals, accounts)</li>
                    <li>All financial records and transactions</li>
                    <li>All other company data</li>
                  </ul>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-4">
              <Label htmlFor="permanent-delete-confirm" className="text-sm font-medium">
                To confirm, type the company name <span className="font-mono font-bold">{companyToPermanentDelete?.name}</span> below:
              </Label>
              <Input
                id="permanent-delete-confirm"
                type="text"
                value={permanentDeleteConfirmationText}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPermanentDeleteConfirmationText(e.target.value)}
                placeholder={`Type "${companyToPermanentDelete?.name}" to confirm`}
                className="mt-2"
                autoFocus
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => {
                setPermanentDeleteConfirmationText('');
                setCompanyToPermanentDelete(null);
              }}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handlePermanentDeleteConfirm}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={permanentDeleteConfirmationText !== companyToPermanentDelete?.name}
              >
                Permanently Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
