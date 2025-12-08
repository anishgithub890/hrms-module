'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Calendar, FileText, Target } from 'lucide-react';
import { performanceGoalsApi, PerformanceCycle, PerformanceReview, Goal } from '@/lib/api/performance-goals';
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
import { PerformanceCycleForm } from '@/components/hrms/performance-cycle-form';
import { PerformanceReviewForm } from '@/components/hrms/performance-review-form';
import { GoalForm } from '@/components/hrms/goal-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function PerformanceGoalsPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'cycles' | 'reviews' | 'goals'>('cycles');
  
  useEffect(() => {
    if (hasPermission('hrms:performance:view')) {
      setActiveTab('cycles');
    }
  }, [hasPermission]);

  const [cycles, setCycles] = useState<PerformanceCycle[]>([]);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState<PerformanceCycle | null>(null);
  const [selectedReview, setSelectedReview] = useState<PerformanceReview | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'cycle' | 'review' | 'goal'; id: string; name: string } | null>(null);

  const fetchCycles = useCallback(async () => {
    if (!hasAnyPermission(['hrms:performance:view', 'hrms:performance:read'])) {
      setCycles([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await performanceGoalsApi.getPerformanceCycles({
        page,
        limit: 10,
      });
      setCycles(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch performance cycles');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  const fetchReviews = useCallback(async () => {
    if (!hasAnyPermission(['hrms:performance:view', 'hrms:performance:read'])) {
      setReviews([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await performanceGoalsApi.getPerformanceReviews({
        page,
        limit: 10,
      });
      setReviews(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch performance reviews');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  const fetchGoals = useCallback(async () => {
    if (!hasAnyPermission(['hrms:goals:view', 'hrms:goals:read'])) {
      setGoals([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await performanceGoalsApi.getGoals({
        page,
        limit: 10,
      });
      setGoals(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'cycles') {
      fetchCycles();
    } else if (activeTab === 'reviews') {
      fetchReviews();
    } else {
      fetchGoals();
    }
  }, [activeTab, fetchCycles, fetchReviews, fetchGoals]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCycleCreated = subscribe('performance_cycle.created', () => {
      if (activeTab === 'cycles') fetchCycles();
    });
    const unsubscribeCycleUpdated = subscribe('performance_cycle.updated', () => {
      if (activeTab === 'cycles') fetchCycles();
    });
    const unsubscribeCycleDeleted = subscribe('performance_cycle.deleted', () => {
      if (activeTab === 'cycles') fetchCycles();
    });

    const unsubscribeReviewCreated = subscribe('performance_review.created', () => {
      if (activeTab === 'reviews') fetchReviews();
    });
    const unsubscribeReviewUpdated = subscribe('performance_review.updated', () => {
      if (activeTab === 'reviews') fetchReviews();
    });
    const unsubscribeReviewDeleted = subscribe('performance_review.deleted', () => {
      if (activeTab === 'reviews') fetchReviews();
    });

    const unsubscribeGoalCreated = subscribe('goal.created', () => {
      if (activeTab === 'goals') fetchGoals();
    });
    const unsubscribeGoalUpdated = subscribe('goal.updated', () => {
      if (activeTab === 'goals') fetchGoals();
    });
    const unsubscribeGoalDeleted = subscribe('goal.deleted', () => {
      if (activeTab === 'goals') fetchGoals();
    });

    return () => {
      unsubscribeCycleCreated();
      unsubscribeCycleUpdated();
      unsubscribeCycleDeleted();
      unsubscribeReviewCreated();
      unsubscribeReviewUpdated();
      unsubscribeReviewDeleted();
      unsubscribeGoalCreated();
      unsubscribeGoalUpdated();
      unsubscribeGoalDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchCycles, fetchReviews, fetchGoals]);

  const handleCreate = () => {
    if (activeTab === 'cycles') {
      setSelectedCycle(null);
      setIsDialogOpen(true);
    } else if (activeTab === 'reviews') {
      setSelectedReview(null);
      setIsDialogOpen(true);
    } else {
      setSelectedGoal(null);
      setIsDialogOpen(true);
    }
  };

  const handleEdit = (item: PerformanceCycle | PerformanceReview | Goal) => {
    if (activeTab === 'cycles') {
      setSelectedCycle(item as PerformanceCycle);
      setIsDialogOpen(true);
    } else if (activeTab === 'reviews') {
      setSelectedReview(item as PerformanceReview);
      setIsDialogOpen(true);
    } else {
      setSelectedGoal(item as Goal);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (item: PerformanceCycle | PerformanceReview | Goal) => {
    if (activeTab === 'cycles') {
      setItemToDelete({ type: 'cycle', id: item.id, name: (item as PerformanceCycle).name });
    } else if (activeTab === 'reviews') {
      setItemToDelete({ type: 'review', id: item.id, name: `${(item as PerformanceReview).employee?.firstName} ${(item as PerformanceReview).employee?.lastName}` });
    } else {
      setItemToDelete({ type: 'goal', id: item.id, name: (item as Goal).title });
    }
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'cycle') {
        await performanceGoalsApi.deletePerformanceCycle(itemToDelete.id);
        toast.success('Performance cycle deleted successfully');
        fetchCycles();
      } else if (itemToDelete.type === 'review') {
        await performanceGoalsApi.deletePerformanceReview(itemToDelete.id);
        toast.success('Performance review deleted successfully');
        fetchReviews();
      } else {
        await performanceGoalsApi.deleteGoal(itemToDelete.id);
        toast.success('Goal deleted successfully');
        fetchGoals();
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
      not_started: 'secondary',
      in_progress: 'default',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.replace('_', ' ')}</Badge>;
  };

  const cyclesColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: PerformanceCycle) => (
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
      render: (row: PerformanceCycle) => <Badge variant="outline">{row.type || 'annual'}</Badge>,
    },
    {
      key: 'startDate',
      header: 'Start Date',
      accessor: 'startDate',
      render: (row: PerformanceCycle) => row.startDate ? formatDateToLocalString(new Date(row.startDate)) : '-',
    },
    {
      key: 'endDate',
      header: 'End Date',
      accessor: 'endDate',
      render: (row: PerformanceCycle) => row.endDate ? formatDateToLocalString(new Date(row.endDate)) : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: PerformanceCycle) => getStatusBadge(row.status),
    },
    {
      key: 'reviews',
      header: 'Reviews',
      accessor: '_count',
      render: (row: PerformanceCycle) => row._count?.reviews || 0,
    },
    {
      key: 'goals',
      header: 'Goals',
      accessor: '_count',
      render: (row: PerformanceCycle) => row._count?.goals || 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: PerformanceCycle) => (
        <PermissionGuard requiredPermissions={['hrms:performance:update', 'hrms:performance:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:performance:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:performance:delete']}>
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

  const reviewsColumns = [
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: PerformanceReview) => (
        <div>
          <div className="font-medium">
            {row.employee?.firstName} {row.employee?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">{row.employee?.email}</div>
        </div>
      ),
    },
    {
      key: 'cycle',
      header: 'Cycle',
      accessor: 'cycle',
      render: (row: PerformanceReview) => row.cycle?.name || '-',
    },
    {
      key: 'reviewer',
      header: 'Reviewer',
      accessor: 'reviewer',
      render: (row: PerformanceReview) => row.reviewer ? `${row.reviewer.firstName} ${row.reviewer.lastName}` : '-',
    },
    {
      key: 'startDate',
      header: 'Start Date',
      accessor: 'startDate',
      render: (row: PerformanceReview) => row.startDate ? formatDateToLocalString(new Date(row.startDate)) : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: PerformanceReview) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: PerformanceReview) => (
        <PermissionGuard requiredPermissions={['hrms:performance:update', 'hrms:performance:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:performance:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:performance:delete']}>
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

  const goalsColumns = [
    {
      key: 'title',
      header: 'Title',
      accessor: 'title',
      render: (row: Goal) => (
        <div>
          <div className="font-medium">{row.title}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground truncate max-w-md">
              {row.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: Goal) => row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
    },
    {
      key: 'target',
      header: 'Target',
      accessor: 'targetValue',
      render: (row: Goal) => (
        <div>
          {row.targetValue !== undefined && row.currentValue !== undefined ? (
            <span>{row.currentValue} / {row.targetValue} {row.unit || ''}</span>
          ) : (
            <span>-</span>
          )}
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'Progress',
      accessor: 'progress',
      render: (row: Goal) => (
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
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: Goal) => getStatusBadge(row.status),
    },
    {
      key: 'priority',
      header: 'Priority',
      accessor: 'priority',
      render: (row: Goal) => (
        <Badge variant={row.priority === 'high' ? 'destructive' : row.priority === 'medium' ? 'default' : 'secondary'}>
          {row.priority || 'medium'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: Goal) => (
        <PermissionGuard requiredPermissions={['hrms:goals:update', 'hrms:goals:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:goals:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:goals:delete']}>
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
    'hrms:performance:view',
    'hrms:performance:read',
    'hrms:goals:view',
    'hrms:goals:read',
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
            <h1 className="text-3xl font-bold">Performance & Goals</h1>
            <p className="text-muted-foreground">Manage performance cycles, reviews, and goals</p>
          </div>
          <PermissionGuard
            requiredPermissions={
              activeTab === 'cycles'
                ? ['hrms:performance:create']
                : activeTab === 'reviews'
                ? ['hrms:performance:create']
                : ['hrms:goals:create']
            }
          >
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              {activeTab === 'cycles'
                ? 'Create Cycle'
                : activeTab === 'reviews'
                ? 'Create Review'
                : 'Create Goal'}
            </Button>
          </PermissionGuard>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'cycles' | 'reviews' | 'goals')}>
          <TabsList>
            <TabsTrigger value="cycles">
              <Calendar className="mr-2 h-4 w-4" />
              Cycles
            </TabsTrigger>
            <TabsTrigger value="reviews">
              <FileText className="mr-2 h-4 w-4" />
              Reviews
            </TabsTrigger>
            <TabsTrigger value="goals">
              <Target className="mr-2 h-4 w-4" />
              Goals
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cycles" className="space-y-4">
            <PermissionGuard requiredPermissions={['hrms:performance:view']}>
              <DataTable
                data={cycles}
                columns={cyclesColumns}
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

          <TabsContent value="reviews" className="space-y-4">
            <PermissionGuard requiredPermissions={['hrms:performance:view']}>
              <DataTable
                data={reviews}
                columns={reviewsColumns}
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

          <TabsContent value="goals" className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search goals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <PermissionGuard requiredPermissions={['hrms:goals:view']}>
              <DataTable
                data={goals}
                columns={goalsColumns}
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

        {activeTab === 'cycles' && (
          <PerformanceCycleForm
            cycle={selectedCycle}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedCycle(null);
            }}
            onSuccess={() => {
              fetchCycles();
              setIsDialogOpen(false);
              setSelectedCycle(null);
            }}
          />
        )}

        {activeTab === 'reviews' && (
          <PerformanceReviewForm
            review={selectedReview}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedReview(null);
            }}
            onSuccess={() => {
              fetchReviews();
              setIsDialogOpen(false);
              setSelectedReview(null);
            }}
          />
        )}

        {activeTab === 'goals' && (
          <GoalForm
            goal={selectedGoal}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedGoal(null);
            }}
            onSuccess={() => {
              fetchGoals();
              setIsDialogOpen(false);
              setSelectedGoal(null);
            }}
          />
        )}

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the {itemToDelete?.type === 'cycle' ? 'performance cycle' : itemToDelete?.type === 'review' ? 'performance review' : 'goal'} "{itemToDelete?.name}".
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

