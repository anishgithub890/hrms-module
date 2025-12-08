'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, ClipboardList, Users } from 'lucide-react';
import { onboardingApi, OnboardingPlan, OnboardingInstance } from '@/lib/api/onboarding';
import { Badge } from '@/components/ui/badge';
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
import { OnboardingPlanForm } from '@/components/hrms/onboarding-plan-form';
import { OnboardingInstanceForm } from '@/components/hrms/onboarding-instance-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function OnboardingPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'plans' | 'instances'>('plans');
  
  // Determine initial tab based on permissions
  useEffect(() => {
    if (hasPermission('hrms:onboarding:view')) {
      setActiveTab('plans');
    } else if (hasPermission('hrms:onboarding:view')) {
      setActiveTab('instances');
    }
  }, [hasPermission]);

  const [plans, setPlans] = useState<OnboardingPlan[]>([]);
  const [instances, setInstances] = useState<OnboardingInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<OnboardingPlan | null>(null);
  const [selectedInstance, setSelectedInstance] = useState<OnboardingInstance | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'plan' | 'instance'; id: string; name: string } | null>(null);

  const fetchPlans = useCallback(async () => {
    if (!hasAnyPermission(['hrms:onboarding:view', 'hrms:onboarding:read'])) {
      setPlans([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await onboardingApi.getOnboardingPlans({
        page,
        limit: 10,
        search: search || undefined,
      });
      setPlans(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch onboarding plans');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchInstances = useCallback(async () => {
    if (!hasAnyPermission(['hrms:onboarding:view', 'hrms:onboarding:read'])) {
      setInstances([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await onboardingApi.getOnboardingInstances({
        page,
        limit: 10,
      });
      setInstances(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch onboarding instances');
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

  // Subscribe to real-time updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribePlanCreated = subscribe('onboarding_plan.created', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribePlanUpdated = subscribe('onboarding_plan.updated', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribePlanDeleted = subscribe('onboarding_plan.deleted', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribeInstanceCreated = subscribe('onboarding_instance.created', () => {
      if (activeTab === 'instances') fetchInstances();
    });

    const unsubscribeInstanceUpdated = subscribe('onboarding_instance.updated', () => {
      if (activeTab === 'instances') fetchInstances();
    });

    const unsubscribeInstanceDeleted = subscribe('onboarding_instance.deleted', () => {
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

  const handleEdit = (item: OnboardingPlan | OnboardingInstance) => {
    if (activeTab === 'plans') {
      setSelectedPlan(item as OnboardingPlan);
      setIsDialogOpen(true);
    } else {
      setSelectedInstance(item as OnboardingInstance);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (item: OnboardingPlan | OnboardingInstance) => {
    if (activeTab === 'plans') {
      setItemToDelete({ type: 'plan', id: item.id, name: (item as OnboardingPlan).name });
    } else {
      setItemToDelete({ type: 'instance', id: item.id, name: `${(item as OnboardingInstance).employee?.firstName} ${(item as OnboardingInstance).employee?.lastName}` });
    }
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'plan') {
        await onboardingApi.deleteOnboardingPlan(itemToDelete.id);
        toast.success('Onboarding plan deleted successfully');
        fetchPlans();
      } else {
        await onboardingApi.deleteOnboardingInstance(itemToDelete.id);
        toast.success('Onboarding instance deleted successfully');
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
      pending: 'secondary',
      in_progress: 'default',
      completed: 'default',
      cancelled: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.replace('_', ' ')}</Badge>;
  };

  const plansColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: OnboardingPlan) => (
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
      key: 'department',
      header: 'Department',
      accessor: 'department',
      render: (row: OnboardingPlan) => row.department?.name || '-',
    },
    {
      key: 'designation',
      header: 'Designation',
      accessor: 'designation',
      render: (row: OnboardingPlan) => row.designation?.name || '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'isActive',
      render: (row: OnboardingPlan) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'tasks',
      header: 'Tasks',
      accessor: '_count',
      render: (row: OnboardingPlan) => row._count?.tasks || 0,
    },
    {
      key: 'instances',
      header: 'Instances',
      accessor: '_count',
      render: (row: OnboardingPlan) => row._count?.instances || 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: OnboardingPlan) => (
        <PermissionGuard requiredPermissions={['hrms:onboarding:update', 'hrms:onboarding:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:onboarding:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:onboarding:delete']}>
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
      render: (row: OnboardingInstance) => (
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
      render: (row: OnboardingInstance) => row.plan?.name || '-',
    },
    {
      key: 'startDate',
      header: 'Start Date',
      accessor: 'startDate',
      render: (row: OnboardingInstance) => row.startDate ? formatDateToLocalString(new Date(row.startDate)) : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: OnboardingInstance) => getStatusBadge(row.status),
    },
    {
      key: 'progress',
      header: 'Progress',
      accessor: 'progress',
      render: (row: OnboardingInstance) => (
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
      render: (row: OnboardingInstance) => (
        <PermissionGuard requiredPermissions={['hrms:onboarding:update', 'hrms:onboarding:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:onboarding:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:onboarding:delete']}>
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

  const canAccess = hasAnyPermission(['hrms:onboarding:view', 'hrms:onboarding:read']);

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
            <h1 className="text-3xl font-bold">Onboarding</h1>
            <p className="text-muted-foreground">Manage onboarding plans and instances</p>
          </div>
          <PermissionGuard
            requiredPermissions={
              activeTab === 'plans'
                ? ['hrms:onboarding:create']
                : ['hrms:onboarding:create']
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
            <PermissionGuard requiredPermissions={['hrms:onboarding:view']}>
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
            <PermissionGuard requiredPermissions={['hrms:onboarding:view']}>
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
          <OnboardingPlanForm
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
          <OnboardingInstanceForm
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
                This will permanently delete the {itemToDelete?.type === 'plan' ? 'onboarding plan' : 'onboarding instance'} "{itemToDelete?.name}".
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

