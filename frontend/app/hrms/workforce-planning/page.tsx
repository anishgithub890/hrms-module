'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Users, Briefcase, DollarSign } from 'lucide-react';
import { workforcePlanningApi } from '@/lib/api/workforce-planning';
import { WorkforcePlan, WorkforcePlanPosition, WorkforceBudget } from '@/lib/types';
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
import { WorkforcePlanForm } from '@/components/hrms/workforce-plan-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function WorkforcePlanningPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'plans' | 'positions' | 'budgets'>('plans');
  
  const [plans, setPlans] = useState<WorkforcePlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<WorkforcePlan | null>(null);
  const [positions, setPositions] = useState<WorkforcePlanPosition[]>([]);
  const [budgets, setBudgets] = useState<WorkforceBudget[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'plan' | 'position' | 'budget'; id: string; name: string } | null>(null);

  const fetchPlans = useCallback(async () => {
    if (!hasAnyPermission(['hrms:workforce_planning:view', 'hrms:workforce_planning:read'])) {
      setPlans([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await workforcePlanningApi.getPlans({
        page,
        limit: 10,
        search: search || undefined,
      });
      setPlans(response.plans || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch workforce plans');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchPositions = useCallback(async () => {
    if (!selectedPlan) {
      setPositions([]);
      return;
    }
    try {
      const data = await workforcePlanningApi.getPositions(selectedPlan.id);
      setPositions(data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch positions');
    }
  }, [selectedPlan]);

  const fetchBudgets = useCallback(async () => {
    if (!selectedPlan) {
      setBudgets([]);
      return;
    }
    try {
      const data = await workforcePlanningApi.getBudgets(selectedPlan.id);
      setBudgets(data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch budgets');
    }
  }, [selectedPlan]);

  useEffect(() => {
    if (activeTab === 'plans') {
      fetchPlans();
    } else if (activeTab === 'positions' && selectedPlan) {
      fetchPositions();
    } else if (activeTab === 'budgets' && selectedPlan) {
      fetchBudgets();
    }
  }, [activeTab, fetchPlans, fetchPositions, fetchBudgets, selectedPlan]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribePlanCreated = subscribe('workforce_plan.created', () => {
      if (activeTab === 'plans') fetchPlans();
    });
    const unsubscribePlanUpdated = subscribe('workforce_plan.updated', () => {
      if (activeTab === 'plans') fetchPlans();
    });
    const unsubscribePlanDeleted = subscribe('workforce_plan.deleted', () => {
      if (activeTab === 'plans') fetchPlans();
    });

    const unsubscribePositionCreated = subscribe('workforce_plan_position.created', () => {
      if (activeTab === 'positions') fetchPositions();
    });
    const unsubscribePositionUpdated = subscribe('workforce_plan_position.updated', () => {
      if (activeTab === 'positions') fetchPositions();
    });
    const unsubscribePositionDeleted = subscribe('workforce_plan_position.deleted', () => {
      if (activeTab === 'positions') fetchPositions();
    });

    const unsubscribeBudgetCreated = subscribe('workforce_budget.created', () => {
      if (activeTab === 'budgets') fetchBudgets();
    });
    const unsubscribeBudgetUpdated = subscribe('workforce_budget.updated', () => {
      if (activeTab === 'budgets') fetchBudgets();
    });
    const unsubscribeBudgetDeleted = subscribe('workforce_budget.deleted', () => {
      if (activeTab === 'budgets') fetchBudgets();
    });

    return () => {
      unsubscribePlanCreated();
      unsubscribePlanUpdated();
      unsubscribePlanDeleted();
      unsubscribePositionCreated();
      unsubscribePositionUpdated();
      unsubscribePositionDeleted();
      unsubscribeBudgetCreated();
      unsubscribeBudgetUpdated();
      unsubscribeBudgetDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchPlans, fetchPositions, fetchBudgets]);

  const handleCreate = () => {
    setSelectedPlan(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (plan: WorkforcePlan) => {
    setSelectedPlan(plan);
    setIsDialogOpen(true);
  };

  const handleDelete = (plan: WorkforcePlan) => {
    setItemToDelete({
      type: 'plan',
      id: plan.id,
      name: plan.name,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'plan') {
        await workforcePlanningApi.deletePlan(itemToDelete.id);
        toast.success('Workforce plan deleted successfully');
        fetchPlans();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      draft: 'outline',
      active: 'default',
      approved: 'default',
      closed: 'secondary',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const plansColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: WorkforcePlan) => (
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
      render: (row: WorkforcePlan) => (
        <Badge variant="outline">{row.type}</Badge>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
      accessor: 'startDate',
      render: (row: WorkforcePlan) => formatDateToLocalString(new Date(row.startDate)),
    },
    {
      key: 'endDate',
      header: 'End Date',
      accessor: 'endDate',
      render: (row: WorkforcePlan) => formatDateToLocalString(new Date(row.endDate)),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: WorkforcePlan) => getStatusBadge(row.status),
    },
    {
      key: 'positions',
      header: 'Positions',
      accessor: '_count',
      render: (row: WorkforcePlan) => row._count?.positions || 0,
    },
    {
      key: 'budgets',
      header: 'Budgets',
      accessor: '_count',
      render: (row: WorkforcePlan) => row._count?.budgets || 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: WorkforcePlan) => (
        <PermissionGuard requiredPermissions={['hrms:workforce_planning:update', 'hrms:workforce_planning:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:workforce_planning:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:workforce_planning:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDelete(row)}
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

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Workforce Planning</h1>
            <p className="text-muted-foreground">Plan and manage workforce requirements</p>
          </div>
          <PermissionGuard requiredPermissions={['hrms:workforce_planning:create']}>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Plan
            </Button>
          </PermissionGuard>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Search plans..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'plans' | 'positions' | 'budgets')}>
          <TabsList>
            <TabsTrigger value="plans">
              <Briefcase className="mr-2 h-4 w-4" />
              Plans
            </TabsTrigger>
            <TabsTrigger value="positions" disabled={!selectedPlan}>
              <Users className="mr-2 h-4 w-4" />
              Positions
            </TabsTrigger>
            <TabsTrigger value="budgets" disabled={!selectedPlan}>
              <DollarSign className="mr-2 h-4 w-4" />
              Budgets
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plans">
            <PermissionGuard requiredPermissions={['hrms:workforce_planning:view', 'hrms:workforce_planning:read']}>
              <DataTable
                columns={plansColumns}
                data={plans}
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

          <TabsContent value="positions">
            {selectedPlan ? (
              <div className="text-center py-8 text-muted-foreground">
                Select a plan to view positions
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Select a plan to view positions
              </div>
            )}
          </TabsContent>

          <TabsContent value="budgets">
            {selectedPlan ? (
              <div className="text-center py-8 text-muted-foreground">
                Select a plan to view budgets
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Select a plan to view budgets
              </div>
            )}
          </TabsContent>
        </Tabs>

        <WorkforcePlanForm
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

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Workforce Plan</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete <strong>{itemToDelete?.name}</strong>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

