'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Users, Clock } from 'lucide-react';
import { contingentWorkforceApi } from '@/lib/api/contingent-workforce';
import { ContingentWorker, ContingentTimesheet } from '@/lib/types';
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
import { ContingentWorkerForm } from '@/components/hrms/contingent-worker-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function ContingentWorkforcePage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'workers' | 'timesheets'>('workers');
  
  const [workers, setWorkers] = useState<ContingentWorker[]>([]);
  const [timesheets, setTimesheets] = useState<ContingentTimesheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<ContingentWorker | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'worker' | 'timesheet'; id: string; name: string } | null>(null);

  const fetchWorkers = useCallback(async () => {
    if (!hasAnyPermission(['hrms:contingent_workforce:view', 'hrms:contingent_workforce:read'])) {
      setWorkers([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await contingentWorkforceApi.getWorkers({
        page,
        limit: 10,
        search: search || undefined,
      });
      setWorkers(response.workers || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch contingent workers');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchTimesheets = useCallback(async () => {
    if (!hasAnyPermission(['hrms:contingent_workforce:view', 'hrms:contingent_workforce:read'])) {
      setTimesheets([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await contingentWorkforceApi.getTimesheets({
        page,
        limit: 10,
      });
      setTimesheets(response.timesheets || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch timesheets');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'workers') {
      fetchWorkers();
    } else {
      fetchTimesheets();
    }
  }, [activeTab, fetchWorkers, fetchTimesheets]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeWorkerCreated = subscribe('contingent_worker.created', () => {
      if (activeTab === 'workers') fetchWorkers();
    });
    const unsubscribeWorkerUpdated = subscribe('contingent_worker.updated', () => {
      if (activeTab === 'workers') fetchWorkers();
    });
    const unsubscribeWorkerDeleted = subscribe('contingent_worker.deleted', () => {
      if (activeTab === 'workers') fetchWorkers();
    });

    const unsubscribeTimesheetCreated = subscribe('contingent_timesheet.created', () => {
      if (activeTab === 'timesheets') fetchTimesheets();
    });
    const unsubscribeTimesheetUpdated = subscribe('contingent_timesheet.updated', () => {
      if (activeTab === 'timesheets') fetchTimesheets();
    });
    const unsubscribeTimesheetDeleted = subscribe('contingent_timesheet.deleted', () => {
      if (activeTab === 'timesheets') fetchTimesheets();
    });

    return () => {
      unsubscribeWorkerCreated();
      unsubscribeWorkerUpdated();
      unsubscribeWorkerDeleted();
      unsubscribeTimesheetCreated();
      unsubscribeTimesheetUpdated();
      unsubscribeTimesheetDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchWorkers, fetchTimesheets]);

  const handleCreate = () => {
    setSelectedWorker(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (worker: ContingentWorker) => {
    setSelectedWorker(worker);
    setIsDialogOpen(true);
  };

  const handleDelete = (item: ContingentWorker | ContingentTimesheet) => {
    if (activeTab === 'workers') {
      const worker = item as ContingentWorker;
      setItemToDelete({
        type: 'worker',
        id: worker.id,
        name: `${worker.firstName} ${worker.lastName}`,
      });
    } else {
      const timesheet = item as ContingentTimesheet;
      setItemToDelete({
        type: 'timesheet',
        id: timesheet.id,
        name: `Timesheet for ${timesheet.worker?.firstName} ${timesheet.worker?.lastName}`,
      });
    }
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'worker') {
        await contingentWorkforceApi.deleteWorker(itemToDelete.id);
        toast.success('Contingent worker deleted successfully');
        fetchWorkers();
      } else {
        await contingentWorkforceApi.deleteTimesheet(itemToDelete.id);
        toast.success('Timesheet deleted successfully');
        fetchTimesheets();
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
      active: 'default',
      completed: 'secondary',
      terminated: 'destructive',
      draft: 'outline',
      submitted: 'default',
      approved: 'default',
      rejected: 'destructive',
      paid: 'secondary',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const workersColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: ContingentWorker) => (
        <div>
          <div className="font-medium">{row.firstName} {row.lastName}</div>
          <div className="text-sm text-muted-foreground">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'workerType',
      header: 'Type',
      accessor: 'workerType',
      render: (row: ContingentWorker) => (
        <Badge variant="outline">{row.workerType}</Badge>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      accessor: 'department',
      render: (row: ContingentWorker) => row.department?.name || '-',
    },
    {
      key: 'hourlyRate',
      header: 'Hourly Rate',
      accessor: 'hourlyRate',
      render: (row: ContingentWorker) => 
        row.hourlyRate ? `${row.hourlyRate} ${row.currency}` : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: ContingentWorker) => getStatusBadge(row.status),
    },
    {
      key: 'startDate',
      header: 'Start Date',
      accessor: 'startDate',
      render: (row: ContingentWorker) => formatDateToLocalString(new Date(row.startDate)),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: ContingentWorker) => (
        <PermissionGuard requiredPermissions={['hrms:contingent_workforce:update', 'hrms:contingent_workforce:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:contingent_workforce:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:contingent_workforce:delete']}>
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

  const timesheetsColumns = [
    {
      key: 'worker',
      header: 'Worker',
      accessor: 'worker',
      render: (row: ContingentTimesheet) => 
        row.worker ? `${row.worker.firstName} ${row.worker.lastName}` : '-',
    },
    {
      key: 'weekStartDate',
      header: 'Week Start',
      accessor: 'weekStartDate',
      render: (row: ContingentTimesheet) => formatDateToLocalString(new Date(row.weekStartDate)),
    },
    {
      key: 'weekEndDate',
      header: 'Week End',
      accessor: 'weekEndDate',
      render: (row: ContingentTimesheet) => formatDateToLocalString(new Date(row.weekEndDate)),
    },
    {
      key: 'totalHours',
      header: 'Total Hours',
      accessor: 'totalHours',
      render: (row: ContingentTimesheet) => `${row.totalHours}h`,
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: ContingentTimesheet) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: ContingentTimesheet) => (
        <PermissionGuard requiredPermissions={['hrms:contingent_workforce:update', 'hrms:contingent_workforce:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:contingent_workforce:delete']}>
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
            <h1 className="text-3xl font-bold">Contingent Workforce</h1>
            <p className="text-muted-foreground">Manage contractors, consultants, and temporary workers</p>
          </div>
          {activeTab === 'workers' && (
            <PermissionGuard requiredPermissions={['hrms:contingent_workforce:create']}>
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Add Worker
              </Button>
            </PermissionGuard>
          )}
        </div>

        <div className="flex gap-4">
          <Input
            placeholder={activeTab === 'workers' ? 'Search workers...' : 'Search timesheets...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'workers' | 'timesheets')}>
          <TabsList>
            <TabsTrigger value="workers">
              <Users className="mr-2 h-4 w-4" />
              Workers
            </TabsTrigger>
            <TabsTrigger value="timesheets">
              <Clock className="mr-2 h-4 w-4" />
              Timesheets
            </TabsTrigger>
          </TabsList>

          <TabsContent value="workers">
            <PermissionGuard requiredPermissions={['hrms:contingent_workforce:view', 'hrms:contingent_workforce:read']}>
              <DataTable
                columns={workersColumns}
                data={workers}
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

          <TabsContent value="timesheets">
            <PermissionGuard requiredPermissions={['hrms:contingent_workforce:view', 'hrms:contingent_workforce:read']}>
              <DataTable
                columns={timesheetsColumns}
                data={timesheets}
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

        <ContingentWorkerForm
          worker={selectedWorker}
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setSelectedWorker(null);
          }}
          onSuccess={() => {
            fetchWorkers();
            setIsDialogOpen(false);
            setSelectedWorker(null);
          }}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogTitle>Delete {itemToDelete?.type === 'worker' ? 'Contingent Worker' : 'Timesheet'}</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{itemToDelete?.name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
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

