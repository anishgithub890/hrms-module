'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Route, Users } from 'lucide-react';
import { employeeJourneyApi } from '@/lib/api/employee-journey';
import { EmployeeJourney, EmployeeJourneyInstance } from '@/lib/types';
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
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';
import { EmployeeJourneyForm } from '@/components/hrms/employee-journey-form';

export default function EmployeeJourneysPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'journeys' | 'instances'>('journeys');
  
  const [journeys, setJourneys] = useState<EmployeeJourney[]>([]);
  const [instances, setInstances] = useState<EmployeeJourneyInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'journey' | 'instance'; id: string; name: string } | null>(null);
  const [journeyFormOpen, setJourneyFormOpen] = useState(false);
  const [journeyToEdit, setJourneyToEdit] = useState<EmployeeJourney | null>(null);

  const fetchJourneys = useCallback(async () => {
    if (!hasAnyPermission(['hrms:employee_journeys:view', 'hrms:employee_journeys:read'])) {
      setJourneys([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await employeeJourneyApi.getJourneys({
        page,
        limit: 10,
        search: search || undefined,
      });
      setJourneys(response.journeys || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch employee journeys');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchInstances = useCallback(async () => {
    if (!hasAnyPermission(['hrms:employee_journeys:view', 'hrms:employee_journeys:read'])) {
      setInstances([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await employeeJourneyApi.getInstances({
        page,
        limit: 10,
      });
      setInstances(response.instances || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch journey instances');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'journeys') {
      fetchJourneys();
    } else {
      fetchInstances();
    }
  }, [activeTab, fetchJourneys, fetchInstances]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeJourneyCreated = subscribe('employee_journey.created', () => {
      if (activeTab === 'journeys') fetchJourneys();
    });
    const unsubscribeJourneyUpdated = subscribe('employee_journey.updated', () => {
      if (activeTab === 'journeys') fetchJourneys();
    });
    const unsubscribeJourneyDeleted = subscribe('employee_journey.deleted', () => {
      if (activeTab === 'journeys') fetchJourneys();
    });

    const unsubscribeInstanceCreated = subscribe('employee_journey_instance.created', () => {
      if (activeTab === 'instances') fetchInstances();
    });
    const unsubscribeInstanceUpdated = subscribe('employee_journey_instance.updated', () => {
      if (activeTab === 'instances') fetchInstances();
    });
    const unsubscribeInstanceDeleted = subscribe('employee_journey_instance.deleted', () => {
      if (activeTab === 'instances') fetchInstances();
    });

    return () => {
      unsubscribeJourneyCreated();
      unsubscribeJourneyUpdated();
      unsubscribeJourneyDeleted();
      unsubscribeInstanceCreated();
      unsubscribeInstanceUpdated();
      unsubscribeInstanceDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchJourneys, fetchInstances]);

  const handleDelete = (item: EmployeeJourney | EmployeeJourneyInstance) => {
    if (activeTab === 'journeys') {
      const journey = item as EmployeeJourney;
      setItemToDelete({
        type: 'journey',
        id: journey.id,
        name: journey.name,
      });
    } else {
      const instance = item as EmployeeJourneyInstance;
      setItemToDelete({
        type: 'instance',
        id: instance.id,
        name: `${instance.journey?.name || 'Journey'} - ${instance.employee?.firstName} ${instance.employee?.lastName}`,
      });
    }
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'journey') {
        await employeeJourneyApi.deleteJourney(itemToDelete.id);
        toast.success('Employee journey deleted successfully');
        fetchJourneys();
      } else {
        await employeeJourneyApi.deleteInstance(itemToDelete.id);
        toast.success('Journey instance deleted successfully');
        fetchInstances();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
      not_started: 'outline',
      in_progress: 'default',
      completed: 'secondary',
      cancelled: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const journeysColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: EmployeeJourney) => (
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
      key: 'trigger',
      header: 'Trigger',
      accessor: 'trigger',
      render: (row: EmployeeJourney) => (
        <Badge variant="outline">{row.trigger}</Badge>
      ),
    },
    {
      key: 'steps',
      header: 'Steps',
      accessor: 'steps',
      render: (row: EmployeeJourney) => row.steps?.length || 0,
    },
    {
      key: 'instances',
      header: 'Instances',
      accessor: '_count',
      render: (row: EmployeeJourney) => row._count?.instances || 0,
    },
    {
      key: 'isActive',
      header: 'Status',
      accessor: 'isActive',
      render: (row: EmployeeJourney) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: EmployeeJourney) => (
        <PermissionGuard requiredPermissions={['hrms:employee_journeys:update', 'hrms:employee_journeys:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:employee_journeys:update']}>
                <DropdownMenuItem
                  onClick={() => {
                    setJourneyToEdit(row);
                    setJourneyFormOpen(true);
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:employee_journeys:delete']}>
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

  const instancesColumns = [
    {
      key: 'journey',
      header: 'Journey',
      accessor: 'journey',
      render: (row: EmployeeJourneyInstance) => row.journey?.name || '-',
    },
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: EmployeeJourneyInstance) => 
        row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: EmployeeJourneyInstance) => getStatusBadge(row.status),
    },
    {
      key: 'progress',
      header: 'Progress',
      accessor: 'progress',
      render: (row: EmployeeJourneyInstance) => `${row.progress}%`,
    },
    {
      key: 'startedAt',
      header: 'Started',
      accessor: 'startedAt',
      render: (row: EmployeeJourneyInstance) => formatDateToLocalString(new Date(row.startedAt)),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: EmployeeJourneyInstance) => (
        <PermissionGuard requiredPermissions={['hrms:employee_journeys:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:employee_journeys:delete']}>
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
            <h1 className="text-3xl font-bold">Employee Journeys</h1>
            <p className="text-muted-foreground">Manage employee journey templates and instances</p>
          </div>
          {activeTab === 'journeys' && (
            <PermissionGuard requiredPermissions={['hrms:employee_journeys:create']}>
              <Button onClick={() => {
                setJourneyToEdit(null);
                setJourneyFormOpen(true);
              }}>
                <Plus className="mr-2 h-4 w-4" />
                Create Journey
              </Button>
            </PermissionGuard>
          )}
        </div>

        <div className="flex gap-4">
          <Input
            placeholder={activeTab === 'journeys' ? 'Search journeys...' : 'Search instances...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'journeys' | 'instances')}>
          <TabsList>
            <TabsTrigger value="journeys">
              <Route className="mr-2 h-4 w-4" />
              Journeys
            </TabsTrigger>
            <TabsTrigger value="instances">
              <Users className="mr-2 h-4 w-4" />
              Instances
            </TabsTrigger>
          </TabsList>

          <TabsContent value="journeys">
            <PermissionGuard requiredPermissions={['hrms:employee_journeys:view', 'hrms:employee_journeys:read']}>
              <DataTable
                columns={journeysColumns}
                data={journeys}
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

          <TabsContent value="instances">
            <PermissionGuard requiredPermissions={['hrms:employee_journeys:view', 'hrms:employee_journeys:read']}>
              <DataTable
                columns={instancesColumns}
                data={instances}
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

        <EmployeeJourneyForm
          open={journeyFormOpen}
          onOpenChange={(open) => {
            setJourneyFormOpen(open);
            if (!open) {
              setJourneyToEdit(null);
            }
          }}
          journey={journeyToEdit}
          onSuccess={() => {
            if (activeTab === 'journeys') {
              fetchJourneys();
            }
          }}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {itemToDelete?.type === 'journey' ? 'Employee Journey' : 'Journey Instance'}</AlertDialogTitle>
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

