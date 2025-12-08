'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, ClipboardList, Users } from 'lucide-react';
import { offboardingApi, OffboardingPlan, OffboardingInstance } from '@/lib/api/offboarding';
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
import { OffboardingPlanForm } from '@/components/hrms/offboarding-plan-form';
import { OffboardingInstanceForm } from '@/components/hrms/offboarding-instance-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function OffboardingPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'plans' | 'instances'>('plans');
  
  useEffect(() => {
    if (hasPermission('hrms:offboarding:view')) {
      setActiveTab('plans');
    }
  }, [hasPermission]);

  const [plans, setPlans] = useState<OffboardingPlan[]>([]);
  const [instances, setInstances] = useState<OffboardingInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<OffboardingPlan | null>(null);
  const [selectedInstance, setSelectedInstance] = useState<OffboardingInstance | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'plan' | 'instance'; id: string; name: string } | null>(null);

  const fetchPlans = useCallback(async () => {
    if (!hasAnyPermission(['hrms:offboarding:view', 'hrms:offboarding:read'])) {
      setPlans([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await offboardingApi.getOffboardingPlans({
        page,
        limit: 10,
        search: search || undefined,
      });
      setPlans(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch offboarding plans');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchInstances = useCallback(async () => {
    if (!hasAnyPermission(['hrms:offboarding:view', 'hrms:offboarding:read'])) {
      setInstances([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await offboardingApi.getOffboardingInstances({
        page,
        limit: 10,
      });
      setInstances(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch offboarding instances');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'plans') {
      fetchPlans();
    } else {
      fetchInstances();
    }
  }, [activeTab, fetchPlans, fetchInstances]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribePlanCreated = subscribe('offboarding_plan.created', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribePlanUpdated = subscribe('offboarding_plan.updated', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribePlanDeleted = subscribe('offboarding_plan.deleted', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribeInstanceCreated = subscribe('offboarding_instance.created', () => {
      if (activeTab === 'instances') fetchInstances();
    });

    const unsubscribeInstanceUpdated = subscribe('offboarding_instance.updated', () => {
      if (activeTab === 'instances') fetchInstances();
    });

    const unsubscribeInstanceDeleted = subscribe('offboarding_instance.deleted', () => {
      if (activeTab === 'instances') fetchInstances();
    });

    return () => {
      unsubscribePlanCreated();
      unsubscribePlanUpdated();
      unsubscribePlanDeleted();
      unsubscribeInstanceCreated();
      unsubscribeInstanceUpdated();
      unsubscribeInstanceDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchPlans, fetchInstances]);

  const handleCreate = () => {
    if (activeTab === 'plans') {
      setSelectedPlan(null);
      setIsDialogOpen(true);
    } else {
      setSelectedInstance(null);
      setIsDialogOpen(true);
    }
  };

  const handleEdit = (item: OffboardingPlan | OffboardingInstance) => {
    if (activeTab === 'plans') {
      setSelectedPlan(item as OffboardingPlan);
      setIsDialogOpen(true);
    } else {
      setSelectedInstance(item as OffboardingInstance);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (item: OffboardingPlan | OffboardingInstance) => {
    if (activeTab === 'plans') {
      setItemToDelete({ type: 'plan', id: item.id, name: (item as OffboardingPlan).name });
    } else {
      setItemToDelete({ type: 'instance', id: item.id, name: `${(item as OffboardingInstance).employee?.firstName} ${(item as OffboardingInstance).employee?.lastName}` });
    }
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'plan') {
        await offboardingApi.deleteOffboardingPlan(itemToDelete.id);
        toast.success('Offboarding plan deleted successfully');
        fetchPlans();
      } else {
        await offboardingApi.deleteOffboardingInstance(itemToDelete.id);
        toast.success('Offboarding instance deleted successfully');
        fetchInstances();
      }
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      not_started: 'secondary',
      in_progress: 'default',
      completed: 'default',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.replace('_', ' ')}</Badge>;
  };

  const plansColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: OffboardingPlan) => (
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
      key: 'status',
      header: 'Status',
      accessor: 'isActive',
      render: (row: OffboardingPlan) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'tasks',
      header: 'Tasks',
      accessor: '_count',
      render: (row: OffboardingPlan) => row._count?.tasks || 0,
    },
    {
      key: 'instances',
      header: 'Instances',
      accessor: '_count',
      render: (row: OffboardingPlan) => row._count?.instances || 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: OffboardingPlan) => (
        <PermissionGuard requiredPermissions={['hrms:offboarding:update', 'hrms:offboarding:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:offboarding:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:offboarding:delete']}>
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

  const instancesColumns = [
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: OffboardingInstance) => (
        <div>
          <div className="font-medium">
            {row.employee?.firstName} {row.employee?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">{row.employee?.email}</div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      accessor: 'plan',
      render: (row: OffboardingInstance) => row.plan?.name || '-',
    },
    {
      key: 'lastWorkingDate',
      header: 'Last Working Date',
      accessor: 'lastWorkingDate',
      render: (row: OffboardingInstance) => row.lastWorkingDate ? formatDateToLocalString(new Date(row.lastWorkingDate)) : '-',
    },
    {
      key: 'reason',
      header: 'Reason',
      accessor: 'reason',
      render: (row: OffboardingInstance) => row.reason ? <Badge variant="outline">{row.reason}</Badge> : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: OffboardingInstance) => getStatusBadge(row.status),
    },
    {
      key: 'progress',
      header: 'Progress',
      accessor: 'progress',
      render: (row: OffboardingInstance) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full"
              style={{ width: `${row.progress}%` }}
            />
          </div>
          <span className="text-sm">{row.progress}%</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: OffboardingInstance) => (
        <PermissionGuard requiredPermissions={['hrms:offboarding:update', 'hrms:offboarding:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:offboarding:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:offboarding:delete']}>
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

  const canAccess = hasAnyPermission(['hrms:offboarding:view', 'hrms:offboarding:read']);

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
            <h1 className="text-3xl font-bold">Offboarding</h1>
            <p className="text-muted-foreground">Manage offboarding plans and instances</p>
          </div>
          <PermissionGuard
            requiredPermissions={
              activeTab === 'plans'
                ? ['hrms:offboarding:create']
                : ['hrms:offboarding:create']
            }
          >
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              {activeTab === 'plans' ? 'Create Plan' : 'Create Instance'}
            </Button>
          </PermissionGuard>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'plans' | 'instances')}>
          <TabsList>
            <TabsTrigger value="plans">
              <ClipboardList className="mr-2 h-4 w-4" />
              Plans
            </TabsTrigger>
            <TabsTrigger value="instances">
              <Users className="mr-2 h-4 w-4" />
              Instances
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search plans..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <PermissionGuard requiredPermissions={['hrms:offboarding:view']}>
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

          <TabsContent value="instances" className="space-y-4">
            <PermissionGuard requiredPermissions={['hrms:offboarding:view']}>
              <DataTable
                data={instances}
                columns={instancesColumns}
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
          <OffboardingPlanForm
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

        {activeTab === 'instances' && (
          <OffboardingInstanceForm
            instance={selectedInstance}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedInstance(null);
            }}
            onSuccess={() => {
              fetchInstances();
              setIsDialogOpen(false);
              setSelectedInstance(null);
            }}
          />
        )}

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the {itemToDelete?.type === 'plan' ? 'offboarding plan' : 'offboarding instance'} "{itemToDelete?.name}".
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

