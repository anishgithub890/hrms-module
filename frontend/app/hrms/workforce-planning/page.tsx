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
import { WorkforcePlanPositionForm } from '@/components/hrms/workforce-plan-position-form';
import { WorkforceBudgetForm } from '@/components/hrms/workforce-budget-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function WorkforcePlanningPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'plans' | 'positions' | 'budgets'>('plans');
  
  const [plans, setPlans] = useState<WorkforcePlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<WorkforcePlan | null>(null);
  const [planToEdit, setPlanToEdit] = useState<WorkforcePlan | null>(null);
  const [positions, setPositions] = useState<WorkforcePlanPosition[]>([]);
  const [budgets, setBudgets] = useState<WorkforceBudget[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPositionDialogOpen, setIsPositionDialogOpen] = useState(false);
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<WorkforcePlanPosition | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<WorkforceBudget | null>(null);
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
    } else if (activeTab === 'positions') {
      if (selectedPlan) {
        fetchPositions();
      } else {
        setPositions([]);
      }
    } else if (activeTab === 'budgets') {
      if (selectedPlan) {
        fetchBudgets();
      } else {
        setBudgets([]);
      }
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
    setPlanToEdit(null);
    setIsDialogOpen(true);
  };

  const handlePlanClick = (plan: WorkforcePlan) => {
    setSelectedPlan(plan);
    setActiveTab('positions');
  };

  const handleEdit = (plan: WorkforcePlan) => {
    setPlanToEdit(plan);
    // Don't change selectedPlan - keep it for context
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

  const handleCreatePosition = () => {
    setSelectedPosition(null);
    setIsPositionDialogOpen(true);
  };

  const handleEditPosition = (position: WorkforcePlanPosition) => {
    setSelectedPosition(position);
    setIsPositionDialogOpen(true);
  };

  const handleDeletePosition = (position: WorkforcePlanPosition) => {
    setItemToDelete({
      type: 'position',
      id: position.id,
      name: `Position (${position.position?.title || position.jobProfile?.title || position.department?.name || 'N/A'})`,
    });
    setDeleteDialogOpen(true);
  };

  const handleCreateBudget = () => {
    setSelectedBudget(null);
    setIsBudgetDialogOpen(true);
  };

  const handleEditBudget = (budget: WorkforceBudget) => {
    setSelectedBudget(budget);
    setIsBudgetDialogOpen(true);
  };

  const handleDeleteBudget = (budget: WorkforceBudget) => {
    setItemToDelete({
      type: 'budget',
      id: budget.id,
      name: `${budget.category} - ${budget.currency} ${budget.amount}`,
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
        if (selectedPlan?.id === itemToDelete.id) {
          setSelectedPlan(null);
          setActiveTab('plans');
        }
      } else if (itemToDelete.type === 'position') {
        await workforcePlanningApi.deletePosition(itemToDelete.id);
        toast.success('Position deleted successfully');
        fetchPositions();
      } else if (itemToDelete.type === 'budget') {
        await workforcePlanningApi.deleteBudget(itemToDelete.id);
        toast.success('Budget deleted successfully');
        fetchBudgets();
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

  const positionsColumns = [
    {
      key: 'position',
      header: 'Position/Profile/Dept',
      accessor: 'position',
      render: (row: WorkforcePlanPosition) => (
        <div>
          {row.position?.title && (
            <div className="font-medium">{row.position.title}</div>
          )}
          {row.jobProfile?.title && (
            <div className="text-sm text-muted-foreground">{row.jobProfile.title}</div>
          )}
          {row.department?.name && (
            <div className="text-sm text-muted-foreground">{row.department.name}</div>
          )}
          {!row.position && !row.jobProfile && !row.department && (
            <div className="text-sm text-muted-foreground">N/A</div>
          )}
        </div>
      ),
    },
    {
      key: 'headcount',
      header: 'Headcount',
      accessor: 'headcount',
      render: (row: WorkforcePlanPosition) => (
        <div>
          <div className="text-sm">Current: {row.currentHeadcount}</div>
          <div className="text-sm">Planned: {row.plannedHeadcount}</div>
        </div>
      ),
    },
    {
      key: 'gap',
      header: 'Gap',
      accessor: 'gap',
      render: (row: WorkforcePlanPosition) => (
        <Badge variant={row.gap > 0 ? 'default' : row.gap < 0 ? 'destructive' : 'secondary'}>
          {row.gap > 0 ? '+' : ''}{row.gap}
        </Badge>
      ),
    },
    {
      key: 'period',
      header: 'Period',
      accessor: 'period',
      render: (row: WorkforcePlanPosition) => (
        <div>
          <div className="text-sm">Year: {row.year}</div>
          {row.quarter && (
            <div className="text-sm">Q{row.quarter}</div>
          )}
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      accessor: 'priority',
      render: (row: WorkforcePlanPosition) => (
        <Badge variant={row.priority === 'high' ? 'destructive' : row.priority === 'medium' ? 'default' : 'secondary'}>
          {row.priority}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: WorkforcePlanPosition) => (
        <PermissionGuard requiredPermissions={['hrms:workforce_planning:update', 'hrms:workforce_planning:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:workforce_planning:update']}>
                <DropdownMenuItem onClick={() => handleEditPosition(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:workforce_planning:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeletePosition(row)}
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

  const budgetsColumns = [
    {
      key: 'category',
      header: 'Category',
      accessor: 'category',
      render: (row: WorkforceBudget) => (
        <Badge variant="outline">{row.category}</Badge>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      accessor: 'amount',
      render: (row: WorkforceBudget) => (
        <div className="font-medium">
          {row.currency} {row.amount.toLocaleString()}
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Period',
      accessor: 'period',
      render: (row: WorkforceBudget) => (
        <div>
          <div className="text-sm">Year: {row.year}</div>
          {row.quarter && (
            <div className="text-sm">Q{row.quarter}</div>
          )}
        </div>
      ),
    },
    {
      key: 'notes',
      header: 'Notes',
      accessor: 'notes',
      render: (row: WorkforceBudget) => (
        <div className="text-sm text-muted-foreground truncate max-w-md">
          {row.notes || '-'}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: WorkforceBudget) => (
        <PermissionGuard requiredPermissions={['hrms:workforce_planning:update', 'hrms:workforce_planning:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:workforce_planning:update']}>
                <DropdownMenuItem onClick={() => handleEditBudget(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:workforce_planning:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeleteBudget(row)}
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

  const plansColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: WorkforcePlan) => (
        <div>
          <button
            onClick={() => handlePlanClick(row)}
            className="font-medium text-left hover:underline"
          >
            {row.name}
          </button>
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

        <PermissionGuard requiredPermissions={['hrms:workforce_planning:view', 'hrms:workforce_planning:read']}>
          <Tabs 
            value={activeTab} 
            onValueChange={(v) => {
              const newTab = v as 'plans' | 'positions' | 'budgets';
              // Allow switching to positions/budgets even without selected plan - they'll see empty state
              setActiveTab(newTab);
            }}
          >
            <TabsList>
              <TabsTrigger value="plans">
                <Briefcase className="mr-2 h-4 w-4" />
                Plans
              </TabsTrigger>
              <TabsTrigger 
                value="positions"
                className={!selectedPlan ? 'opacity-60' : ''}
              >
                <Users className="mr-2 h-4 w-4" />
                Positions
                {selectedPlan && <span className="ml-1 text-xs">({selectedPlan._count?.positions || 0})</span>}
              </TabsTrigger>
              <TabsTrigger 
                value="budgets"
                className={!selectedPlan ? 'opacity-60' : ''}
              >
                <DollarSign className="mr-2 h-4 w-4" />
                Budgets
                {selectedPlan && <span className="ml-1 text-xs">({selectedPlan._count?.budgets || 0})</span>}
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

          <TabsContent value="positions" className="mt-4">
            {selectedPlan ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Positions for {selectedPlan.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      Manage workforce positions for this plan
                      {selectedPlan._count?.positions !== undefined && (
                        <span className="ml-2">({selectedPlan._count.positions} total)</span>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setActiveTab('plans');
                        setSelectedPlan(null);
                      }}
                    >
                      Back to Plans
                    </Button>
                    <PermissionGuard requiredPermissions={['hrms:workforce_planning:create']}>
                      <Button onClick={handleCreatePosition}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Position
                      </Button>
                    </PermissionGuard>
                  </div>
                </div>
                <PermissionGuard requiredPermissions={['hrms:workforce_planning:view', 'hrms:workforce_planning:read']}>
                  {positions.length > 0 ? (
                    <DataTable
                      columns={positionsColumns}
                      data={positions}
                      loading={false}
                    />
                  ) : (
                    <div className="text-center py-8 border rounded-lg">
                      <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No positions added yet</p>
                      <PermissionGuard requiredPermissions={['hrms:workforce_planning:create']}>
                        <Button onClick={handleCreatePosition} className="mt-4" variant="outline">
                          <Plus className="mr-2 h-4 w-4" />
                          Add First Position
                        </Button>
                      </PermissionGuard>
                    </div>
                  )}
                </PermissionGuard>
              </div>
            ) : (
              <div className="text-center py-12 border rounded-lg">
                <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">No plan selected</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Click on a plan name in the Plans tab to view and manage its positions
                </p>
                <Button
                  variant="outline"
                  onClick={() => setActiveTab('plans')}
                >
                  Go to Plans
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="budgets" className="mt-4">
            {selectedPlan ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Budgets for {selectedPlan.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      Manage budgets for this plan
                      {selectedPlan._count?.budgets !== undefined && (
                        <span className="ml-2">({selectedPlan._count.budgets} total)</span>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setActiveTab('plans');
                        setSelectedPlan(null);
                      }}
                    >
                      Back to Plans
                    </Button>
                    <PermissionGuard requiredPermissions={['hrms:workforce_planning:create']}>
                      <Button onClick={handleCreateBudget}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Budget
                      </Button>
                    </PermissionGuard>
                  </div>
                </div>
                <PermissionGuard requiredPermissions={['hrms:workforce_planning:view', 'hrms:workforce_planning:read']}>
                  {budgets.length > 0 ? (
                    <DataTable
                      columns={budgetsColumns}
                      data={budgets}
                      loading={false}
                    />
                  ) : (
                    <div className="text-center py-8 border rounded-lg">
                      <DollarSign className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No budgets added yet</p>
                      <PermissionGuard requiredPermissions={['hrms:workforce_planning:create']}>
                        <Button onClick={handleCreateBudget} className="mt-4" variant="outline">
                          <Plus className="mr-2 h-4 w-4" />
                          Add First Budget
                        </Button>
                      </PermissionGuard>
                    </div>
                  )}
                </PermissionGuard>
              </div>
            ) : (
              <div className="text-center py-12 border rounded-lg">
                <DollarSign className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">No plan selected</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Click on a plan name in the Plans tab to view and manage its budgets
                </p>
                <Button
                  variant="outline"
                  onClick={() => setActiveTab('plans')}
                >
                  Go to Plans
                </Button>
              </div>
            )}
          </TabsContent>
          </Tabs>
        </PermissionGuard>

        <WorkforcePlanForm
          plan={planToEdit}
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setPlanToEdit(null);
            }
          }}
          onSuccess={() => {
            fetchPlans();
            setIsDialogOpen(false);
            setPlanToEdit(null);
            // After creating/updating, if we had a selected plan, refresh it
            if (selectedPlan) {
              // Refetch the plan to get updated counts
              workforcePlanningApi.getPlanById(selectedPlan.id)
                .then((updatedPlan) => {
                  setSelectedPlan(updatedPlan);
                })
                .catch(() => {
                  // If plan was deleted or not found, clear selection
                  setSelectedPlan(null);
                  setActiveTab('plans');
                });
            }
          }}
        />

        <WorkforcePlanPositionForm
          position={selectedPosition}
          planId={selectedPlan?.id || ''}
          open={isPositionDialogOpen}
          onOpenChange={(open) => {
            setIsPositionDialogOpen(open);
            if (!open) setSelectedPosition(null);
          }}
          onSuccess={() => {
            fetchPositions();
            setIsPositionDialogOpen(false);
            setSelectedPosition(null);
          }}
        />

        <WorkforceBudgetForm
          budget={selectedBudget}
          planId={selectedPlan?.id || ''}
          open={isBudgetDialogOpen}
          onOpenChange={(open) => {
            setIsBudgetDialogOpen(open);
            if (!open) setSelectedBudget(null);
          }}
          onSuccess={() => {
            fetchBudgets();
            setIsBudgetDialogOpen(false);
            setSelectedBudget(null);
          }}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Delete {itemToDelete?.type === 'plan' ? 'Workforce Plan' : itemToDelete?.type === 'position' ? 'Position' : 'Budget'}
              </AlertDialogTitle>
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

