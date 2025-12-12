'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Clock } from 'lucide-react';
import { timeTrackingApi } from '@/lib/api/time-tracking';
import { TimeTracking } from '@/lib/types';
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
import { TimeTrackingForm } from '@/components/hrms/time-tracking-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';
import { format } from 'date-fns';

export default function TimeTrackingPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  
  const [timeTrackings, setTimeTrackings] = useState<TimeTracking[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTimeTracking, setSelectedTimeTracking] = useState<TimeTracking | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; name: string } | null>(null);
  const [filters, setFilters] = useState({
    employeeId: '',
    approved: '',
    billable: '',
  });

  const fetchTimeTrackings = useCallback(async () => {
    if (!hasAnyPermission(['hrms:time_tracking:view', 'hrms:time_tracking:read'])) {
      setTimeTrackings([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await timeTrackingApi.getAll({
        page,
        limit: 10,
        employeeId: filters.employeeId || undefined,
        approved: filters.approved ? filters.approved === 'true' : undefined,
        billable: filters.billable ? filters.billable === 'true' : undefined,
      });
      setTimeTrackings(response.timeTrackings || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch time tracking records');
    } finally {
      setLoading(false);
    }
  }, [page, filters, hasAnyPermission]);

  useEffect(() => {
    fetchTimeTrackings();
  }, [fetchTimeTrackings]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('time_tracking.created', () => {
      fetchTimeTrackings();
    });
    const unsubscribeUpdated = subscribe('time_tracking.updated', () => {
      fetchTimeTrackings();
    });
    const unsubscribeDeleted = subscribe('time_tracking.deleted', () => {
      fetchTimeTrackings();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchTimeTrackings]);

  const handleCreate = () => {
    setSelectedTimeTracking(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (timeTracking: TimeTracking) => {
    setSelectedTimeTracking(timeTracking);
    setIsDialogOpen(true);
  };

  const handleDelete = (timeTracking: TimeTracking) => {
    setItemToDelete({
      id: timeTracking.id,
      name: `${timeTracking.employee?.firstName} ${timeTracking.employee?.lastName} - ${format(new Date(timeTracking.date), 'MMM dd, yyyy')}`,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await timeTrackingApi.delete(itemToDelete.id);
      toast.success('Time tracking record deleted successfully');
      fetchTimeTrackings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete time tracking record');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const columns = [
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: TimeTracking) => {
        const employee = row.employee;
        return employee ? `${employee.firstName} ${employee.lastName}` : 'N/A';
      },
    },
    {
      key: 'date',
      header: 'Date',
      accessor: 'date',
      render: (row: TimeTracking) => formatDateToLocalString(new Date(row.date)),
    },
    {
      key: 'startTime',
      header: 'Start Time',
      accessor: 'startTime',
      render: (row: TimeTracking) => format(new Date(row.startTime), 'HH:mm'),
    },
    {
      key: 'endTime',
      header: 'End Time',
      accessor: 'endTime',
      render: (row: TimeTracking) => row.endTime ? format(new Date(row.endTime), 'HH:mm') : 'N/A',
    },
    {
      key: 'duration',
      header: 'Duration',
      accessor: 'duration',
      render: (row: TimeTracking) => formatDuration(row.duration),
    },
    {
      key: 'breakDuration',
      header: 'Break',
      accessor: 'breakDuration',
      render: (row: TimeTracking) => `${row.breakDuration || 0}m`,
    },
    {
      key: 'billable',
      header: 'Billable',
      accessor: 'billable',
      render: (row: TimeTracking) => (
        <Badge variant={row.billable ? 'default' : 'secondary'}>
          {row.billable ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'approved',
      header: 'Status',
      accessor: 'approved',
      render: (row: TimeTracking) => (
        <Badge variant={row.approved ? 'default' : 'outline'}>
          {row.approved ? 'Approved' : 'Pending'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: TimeTracking) => (
        <PermissionGuard requiredPermissions={['hrms:time_tracking:update', 'hrms:time_tracking:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:time_tracking:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:time_tracking:delete']}>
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
            <h1 className="text-3xl font-bold">Time Tracking</h1>
            <p className="text-muted-foreground">Track employee work hours and billable time</p>
          </div>
          <PermissionGuard requiredPermissions={['hrms:time_tracking:create']}>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Time Tracking
            </Button>
          </PermissionGuard>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Search by employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <select
            value={filters.approved}
            onChange={(e) => setFilters({ ...filters, approved: e.target.value })}
            className="px-3 py-2 border rounded-md"
          >
            <option value="">All Approval Status</option>
            <option value="true">Approved</option>
            <option value="false">Pending</option>
          </select>
          <select
            value={filters.billable}
            onChange={(e) => setFilters({ ...filters, billable: e.target.value })}
            className="px-3 py-2 border rounded-md"
          >
            <option value="">All Billable Status</option>
            <option value="true">Billable</option>
            <option value="false">Non-Billable</option>
          </select>
        </div>

          <PermissionGuard requiredPermissions={['hrms:time_tracking:view', 'hrms:time_tracking:read']}>
            <DataTable
              columns={columns}
              data={timeTrackings}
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

        <TimeTrackingForm
          timeTracking={selectedTimeTracking}
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSuccess={fetchTimeTrackings}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Time Tracking Record</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete the time tracking record for{' '}
                <strong>{itemToDelete?.name}</strong>? This action cannot be undone.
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

