'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, BarChart3, Eye } from 'lucide-react';
import { peopleAnalyticsApi } from '@/lib/api/people-analytics';
import { PeopleAnalyticsReport } from '@/lib/types';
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
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function PeopleAnalyticsPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  
  const [reports, setReports] = useState<PeopleAnalyticsReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; name: string } | null>(null);

  const fetchReports = useCallback(async () => {
    if (!hasAnyPermission(['hrms:people_analytics:view', 'hrms:people_analytics:read'])) {
      setReports([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await peopleAnalyticsApi.getReports({
        page,
        limit: 10,
        search: search || undefined,
      });
      setReports(response.reports || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('people_analytics_report.created', () => {
      fetchReports();
    });
    const unsubscribeUpdated = subscribe('people_analytics_report.updated', () => {
      fetchReports();
    });
    const unsubscribeDeleted = subscribe('people_analytics_report.deleted', () => {
      fetchReports();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchReports]);

  const handleDelete = (report: PeopleAnalyticsReport) => {
    setItemToDelete({
      id: report.id,
      name: report.name,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await peopleAnalyticsApi.deleteReport(itemToDelete.id);
      toast.success('Report deleted successfully');
      fetchReports();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete report');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
      render: (row: PeopleAnalyticsReport) => (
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
      render: (row: PeopleAnalyticsReport) => (
        <Badge variant="outline">{row.type}</Badge>
      ),
    },
    {
      key: 'isPublic',
      header: 'Visibility',
      accessor: 'isPublic',
      render: (row: PeopleAnalyticsReport) => (
        <Badge variant={row.isPublic ? 'default' : 'secondary'}>
          {row.isPublic ? 'Public' : 'Private'}
        </Badge>
      ),
    },
    {
      key: 'createdBy',
      header: 'Created By',
      accessor: 'createdBy',
      render: (row: PeopleAnalyticsReport) => 
        row.createdBy ? `${row.createdBy.firstName} ${row.createdBy.lastName}` : '-',
    },
    {
      key: 'createdAt',
      header: 'Created',
      accessor: 'createdAt',
      render: (row: PeopleAnalyticsReport) => formatDateToLocalString(new Date(row.createdAt)),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: PeopleAnalyticsReport) => (
        <PermissionGuard requiredPermissions={['hrms:people_analytics:update', 'hrms:people_analytics:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:people_analytics:view']}>
                <DropdownMenuItem onClick={() => {
                  // TODO: Navigate to report view
                  toast.info('Report view coming soon');
                }}>
                  <Eye className="mr-2 h-4 w-4" />
                  View
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:people_analytics:delete']}>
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
            <h1 className="text-3xl font-bold">People Analytics</h1>
            <p className="text-muted-foreground">Analytics and insights for your workforce</p>
          </div>
          <PermissionGuard requiredPermissions={['hrms:people_analytics:create']}>
            <Button onClick={() => toast.info('Report creation coming soon')}>
              <Plus className="mr-2 h-4 w-4" />
              Create Report
            </Button>
          </PermissionGuard>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Search reports..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <PermissionGuard requiredPermissions={['hrms:people_analytics:view', 'hrms:people_analytics:read']}>
          <DataTable
            columns={columns}
            data={reports}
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

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Report</AlertDialogTitle>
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

