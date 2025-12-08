'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, DollarSign, Users } from 'lucide-react';
import { compensationApi, CompensationPlan, CompensationAllocation } from '@/lib/api/compensation';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';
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
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CompensationPlanForm } from '@/components/hrms/compensation-plan-form';
import { CompensationAllocationForm } from '@/components/hrms/compensation-allocation-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function CompensationPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'plans' | 'allocations'>('plans');
  
  const [plans, setPlans] = useState<CompensationPlan[]>([]);
  const [allocations, setAllocations] = useState<CompensationAllocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<CompensationPlan | null>(null);
  const [selectedAllocation, setSelectedAllocation] = useState<CompensationAllocation | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'plan' | 'allocation'; id: string; name: string } | null>(null);

  const fetchPlans = useCallback(async () => {
    if (!hasAnyPermission(['hrms:compensation:view', 'hrms:compensation:read'])) {
      setPlans([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await compensationApi.getCompensationPlans({
        page,
        limit: 10,
        search: search || undefined,
      });
      setPlans(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch compensation plans');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchAllocations = useCallback(async () => {
    if (!hasAnyPermission(['hrms:compensation:view', 'hrms:compensation:read'])) {
      setAllocations([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await compensationApi.getCompensationAllocations({
        page,
        limit: 10,
      });
      setAllocations(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch compensation allocations');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'plans') {
      fetchPlans();
    } else {
      fetchAllocations();
    }
  }, [activeTab, fetchPlans, fetchAllocations]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribePlanCreated = subscribe('compensation_plan.created', () => {
      if (activeTab === 'plans') fetchPlans();
    });
    const unsubscribePlanUpdated = subscribe('compensation_plan.updated', () => {
      if (activeTab === 'plans') fetchPlans();
    });
    const unsubscribePlanDeleted = subscribe('compensation_plan.deleted', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribeAllocationCreated = subscribe('compensation_allocation.created', () => {
      if (activeTab === 'allocations') fetchAllocations();
    });
    const unsubscribeAllocationUpdated = subscribe('compensation_allocation.updated', () => {
      if (activeTab === 'allocations') fetchAllocations();
    });
    const unsubscribeAllocationDeleted = subscribe('compensation_allocation.deleted', () => {
      if (activeTab === 'allocations') fetchAllocations();
    });

    return () => {
      unsubscribePlanCreated();
      unsubscribePlanUpdated();
      unsubscribePlanDeleted();
      unsubscribeAllocationCreated();
      unsubscribeAllocationUpdated();
      unsubscribeAllocationDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchPlans, fetchAllocations]);

  const handleCreate = () => {
    if (activeTab === 'plans') {
      setSelectedPlan(null);
      setIsDialogOpen(true);
    } else {
      setSelectedAllocation(null);
      setIsDialogOpen(true);
    }
  };

  const handleEdit = (item: CompensationPlan | CompensationAllocation) => {
    if (activeTab === 'plans') {
      setSelectedPlan(item as CompensationPlan);
      setIsDialogOpen(true);
    } else {
      setSelectedAllocation(item as CompensationAllocation);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (item: CompensationPlan | CompensationAllocation) => {
    if (activeTab === 'plans') {
      setItemToDelete({ type: 'plan', id: item.id, name: (item as CompensationPlan).name });
    } else {
      setItemToDelete({ type: 'allocation', id: item.id, name: `${(item as CompensationAllocation).plan?.name} - ${(item as CompensationAllocation).employee?.firstName} ${(item as CompensationAllocation).employee?.lastName}` });
    }
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'plan') {
        await compensationApi.deleteCompensationPlan(itemToDelete.id);
        toast.success('Compensation plan deleted successfully');
        fetchPlans();
      } else {
        await compensationApi.deleteCompensationAllocation(itemToDelete.id);
        toast.success('Compensation allocation deleted successfully');
        fetchAllocations();
      }
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      draft: 'secondary',
      active: 'default',
      completed: 'default',
      cancelled: 'destructive',
      pending: 'secondary',
      approved: 'default',
      paid: 'default',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.replace('_', ' ')}</Badge>;
  };

  const plansColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: CompensationPlan) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground truncate max-w-md">
              {row.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      accessor: 'type',
      render: (row: CompensationPlan) => (
        <Badge variant="outline">{row.type?.replace('_', ' ') || 'variable_pay'}</Badge>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
      accessor: 'startDate',
      render: (row: CompensationPlan) => row.startDate ? formatDateToLocalString(new Date(row.startDate)) : '-',
    },
    {
      key: 'endDate',
      header: 'End Date',
      accessor: 'endDate',
      render: (row: CompensationPlan) => row.endDate ? formatDateToLocalString(new Date(row.endDate)) : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: CompensationPlan) => getStatusBadge(row.status),
    },
    {
      key: 'allocations',
      header: 'Allocations',
      accessor: '_count',
      render: (row: CompensationPlan) => row._count?.allocations || 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: CompensationPlan) => (
        <PermissionGuard requiredPermissions={['hrms:compensation:update', 'hrms:compensation:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:compensation:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:compensation:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(row)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </PermissionGuard>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionGuard>
      ),
    },
  ];

  const allocationsColumns = [
    {
      key: 'plan',
      header: 'Plan',
      accessor: 'plan',
      render: (row: CompensationAllocation) => (
        <div className="font-medium">{row.plan?.name || '-'}</div>
      ),
    },
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: CompensationAllocation) => (
        <div>
          <div className="font-medium">
            {row.employee?.firstName} {row.employee?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">{row.employee?.email}</div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      accessor: 'amount',
      render: (row: CompensationAllocation) => (
        <div>
          {row.amount.toLocaleString()} {row.currency || 'AED'}
          {row.percentage && (
            <div className="text-sm text-muted-foreground">({row.percentage}%)</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: CompensationAllocation) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: CompensationAllocation) => (
        <PermissionGuard requiredPermissions={['hrms:compensation:update', 'hrms:compensation:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:compensation:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:compensation:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(row)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </PermissionGuard>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionGuard>
      ),
    },
  ];

  const canAccess = hasAnyPermission([
    'hrms:compensation:view',
    'hrms:compensation:read',
  ]);

  if (!canAccess) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Compensation Management</h1>
            <p className="text-muted-foreground">Manage compensation plans and employee allocations</p>
          </div>
          <PermissionGuard
            requiredPermissions={
              activeTab === 'plans'
                ? ['hrms:compensation:create']
                : ['hrms:compensation:create']
            }
          >
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              {activeTab === 'plans' ? 'Create Plan' : 'Create Allocation'}
            </Button>
          </PermissionGuard>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'plans' | 'allocations')}>
          <TabsList>
            <TabsTrigger value="plans">
              <DollarSign className="mr-2 h-4 w-4" />
              Compensation Plans
            </TabsTrigger>
            <TabsTrigger value="allocations">
              <Users className="mr-2 h-4 w-4" />
              Allocations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search compensation plans..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="max-w-sm"
              />
            </div>
            <PermissionGuard requiredPermissions={['hrms:compensation:view']}>
              <DataTable
                data={plans}
                columns={plansColumns}
                loading={loading}
                pagination={{
                  page,
                  limit: 10,
                  total,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </PermissionGuard>
          </TabsContent>

          <TabsContent value="allocations" className="space-y-4">
            <PermissionGuard requiredPermissions={['hrms:compensation:view']}>
              <DataTable
                data={allocations}
                columns={allocationsColumns}
                loading={loading}
                pagination={{
                  page,
                  limit: 10,
                  total,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </PermissionGuard>
          </TabsContent>
        </Tabs>

        {activeTab === 'plans' && (
          <CompensationPlanForm
            plan={selectedPlan}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedPlan(null);
            }}
            onSuccess={() => {
              fetchPlans();
              setIsDialogOpen(false);
              setSelectedPlan(null);
            }}
          />
        )}

        {activeTab === 'allocations' && (
          <CompensationAllocationForm
            allocation={selectedAllocation}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedAllocation(null);
            }}
            onSuccess={() => {
              fetchAllocations();
              setIsDialogOpen(false);
              setSelectedAllocation(null);
            }}
          />
        )}

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the {itemToDelete?.type === 'plan' ? 'compensation plan' : 'compensation allocation'} "{itemToDelete?.name}".
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

