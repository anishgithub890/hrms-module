'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Users, Target } from 'lucide-react';
import { successionDevelopmentApi, SuccessionPlan, DevelopmentPlan } from '@/lib/api/succession-development';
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
import { SuccessionPlanForm } from '@/components/hrms/succession-plan-form';
import { DevelopmentPlanForm } from '@/components/hrms/development-plan-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function SuccessionDevelopmentPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'succession' | 'development'>('succession');
  
  const [successionPlans, setSuccessionPlans] = useState<SuccessionPlan[]>([]);
  const [developmentPlans, setDevelopmentPlans] = useState<DevelopmentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSuccessionPlan, setSelectedSuccessionPlan] = useState<SuccessionPlan | null>(null);
  const [selectedDevelopmentPlan, setSelectedDevelopmentPlan] = useState<DevelopmentPlan | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'succession' | 'development'; id: string; name: string } | null>(null);

  const fetchSuccessionPlans = useCallback(async () => {
    if (!hasAnyPermission(['hrms:succession:view', 'hrms:succession:read'])) {
      setSuccessionPlans([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await successionDevelopmentApi.getSuccessionPlans({
        page,
        limit: 10,
        search: search || undefined,
      });
      setSuccessionPlans(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch succession plans');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchDevelopmentPlans = useCallback(async () => {
    if (!hasAnyPermission(['hrms:development:view', 'hrms:development:read'])) {
      setDevelopmentPlans([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await successionDevelopmentApi.getDevelopmentPlans({
        page,
        limit: 10,
      });
      setDevelopmentPlans(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch development plans');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'succession') {
      fetchSuccessionPlans();
    } else {
      fetchDevelopmentPlans();
    }
  }, [activeTab, fetchSuccessionPlans, fetchDevelopmentPlans]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeSuccessionCreated = subscribe('succession_plan.created', () => {
      if (activeTab === 'succession') fetchSuccessionPlans();
    });
    const unsubscribeSuccessionUpdated = subscribe('succession_plan.updated', () => {
      if (activeTab === 'succession') fetchSuccessionPlans();
    });
    const unsubscribeSuccessionDeleted = subscribe('succession_plan.deleted', () => {
      if (activeTab === 'succession') fetchSuccessionPlans();
    });

    const unsubscribeDevelopmentCreated = subscribe('development_plan.created', () => {
      if (activeTab === 'development') fetchDevelopmentPlans();
    });
    const unsubscribeDevelopmentUpdated = subscribe('development_plan.updated', () => {
      if (activeTab === 'development') fetchDevelopmentPlans();
    });
    const unsubscribeDevelopmentDeleted = subscribe('development_plan.deleted', () => {
      if (activeTab === 'development') fetchDevelopmentPlans();
    });

    return () => {
      unsubscribeSuccessionCreated();
      unsubscribeSuccessionUpdated();
      unsubscribeSuccessionDeleted();
      unsubscribeDevelopmentCreated();
      unsubscribeDevelopmentUpdated();
      unsubscribeDevelopmentDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchSuccessionPlans, fetchDevelopmentPlans]);

  const handleCreate = () => {
    if (activeTab === 'succession') {
      setSelectedSuccessionPlan(null);
      setIsDialogOpen(true);
    } else {
      setSelectedDevelopmentPlan(null);
      setIsDialogOpen(true);
    }
  };

  const handleEdit = (item: SuccessionPlan | DevelopmentPlan) => {
    if (activeTab === 'succession') {
      setSelectedSuccessionPlan(item as SuccessionPlan);
      setIsDialogOpen(true);
    } else {
      setSelectedDevelopmentPlan(item as DevelopmentPlan);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (item: SuccessionPlan | DevelopmentPlan) => {
    if (activeTab === 'succession') {
      setItemToDelete({ type: 'succession', id: item.id, name: (item as SuccessionPlan).name });
    } else {
      setItemToDelete({ type: 'development', id: item.id, name: (item as DevelopmentPlan).title });
    }
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'succession') {
        await successionDevelopmentApi.deleteSuccessionPlan(itemToDelete.id);
        toast.success('Succession plan deleted successfully');
        fetchSuccessionPlans();
      } else {
        await successionDevelopmentApi.deleteDevelopmentPlan(itemToDelete.id);
        toast.success('Development plan deleted successfully');
        fetchDevelopmentPlans();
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
    };
    return <Badge variant={variants[status] || 'outline'}>{status.replace('_', ' ')}</Badge>;
  };

  const successionColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: SuccessionPlan) => (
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
      key: 'position',
      header: 'Position',
      accessor: 'position',
      render: (row: SuccessionPlan) => row.position?.title || '-',
    },
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: SuccessionPlan) => row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: SuccessionPlan) => getStatusBadge(row.status),
    },
    {
      key: 'priority',
      header: 'Priority',
      accessor: 'priority',
      render: (row: SuccessionPlan) => (
        <Badge variant={row.priority === 'high' ? 'destructive' : row.priority === 'medium' ? 'default' : 'secondary'}>
          {row.priority || 'medium'}
        </Badge>
      ),
    },
    {
      key: 'candidates',
      header: 'Candidates',
      accessor: '_count',
      render: (row: SuccessionPlan) => row._count?.candidates || 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: SuccessionPlan) => (
        <PermissionGuard requiredPermissions={['hrms:succession:update', 'hrms:succession:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:succession:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:succession:delete']}>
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

  const developmentColumns = [
    {
      key: 'title',
      header: 'Title',
      accessor: 'title',
      render: (row: DevelopmentPlan) => (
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
      render: (row: DevelopmentPlan) => (
        <div>
          <div className="font-medium">
            {row.employee?.firstName} {row.employee?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">{row.employee?.email}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      accessor: 'type',
      render: (row: DevelopmentPlan) => <Badge variant="outline">{row.type || 'career'}</Badge>,
    },
    {
      key: 'startDate',
      header: 'Start Date',
      accessor: 'startDate',
      render: (row: DevelopmentPlan) => row.startDate ? formatDateToLocalString(new Date(row.startDate)) : '-',
    },
    {
      key: 'endDate',
      header: 'End Date',
      accessor: 'endDate',
      render: (row: DevelopmentPlan) => row.endDate ? formatDateToLocalString(new Date(row.endDate)) : '-',
    },
    {
      key: 'progress',
      header: 'Progress',
      accessor: 'progress',
      render: (row: DevelopmentPlan) => (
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
      render: (row: DevelopmentPlan) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: DevelopmentPlan) => (
        <PermissionGuard requiredPermissions={['hrms:development:update', 'hrms:development:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:development:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:development:delete']}>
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
    'hrms:succession:view',
    'hrms:succession:read',
    'hrms:development:view',
    'hrms:development:read',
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
            <h1 className="text-3xl font-bold">Succession & Development</h1>
            <p className="text-muted-foreground">Manage succession plans and employee development</p>
          </div>
          <PermissionGuard
            requiredPermissions={
              activeTab === 'succession'
                ? ['hrms:succession:create']
                : ['hrms:development:create']
            }
          >
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              {activeTab === 'succession' ? 'Create Succession Plan' : 'Create Development Plan'}
            </Button>
          </PermissionGuard>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'succession' | 'development')}>
          <TabsList>
            <TabsTrigger value="succession">
              <Users className="mr-2 h-4 w-4" />
              Succession Plans
            </TabsTrigger>
            <TabsTrigger value="development">
              <Target className="mr-2 h-4 w-4" />
              Development Plans
            </TabsTrigger>
          </TabsList>

          <TabsContent value="succession" className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search succession plans..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="max-w-sm"
              />
            </div>
            <PermissionGuard requiredPermissions={['hrms:succession:view']}>
              <DataTable
                data={successionPlans}
                columns={successionColumns}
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

          <TabsContent value="development" className="space-y-4">
            <PermissionGuard requiredPermissions={['hrms:development:view']}>
              <DataTable
                data={developmentPlans}
                columns={developmentColumns}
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

        {activeTab === 'succession' && (
          <SuccessionPlanForm
            plan={selectedSuccessionPlan}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedSuccessionPlan(null);
            }}
            onSuccess={() => {
              fetchSuccessionPlans();
              setIsDialogOpen(false);
              setSelectedSuccessionPlan(null);
            }}
          />
        )}

        {activeTab === 'development' && (
          <DevelopmentPlanForm
            plan={selectedDevelopmentPlan}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedDevelopmentPlan(null);
            }}
            onSuccess={() => {
              fetchDevelopmentPlans();
              setIsDialogOpen(false);
              setSelectedDevelopmentPlan(null);
            }}
          />
        )}

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the {itemToDelete?.type === 'succession' ? 'succession plan' : 'development plan'} "{itemToDelete?.name}".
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

