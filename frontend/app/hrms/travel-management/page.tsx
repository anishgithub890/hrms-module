'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Plane } from 'lucide-react';
import { travelManagementApi } from '@/lib/api/travel-management';
import { TravelRequest } from '@/lib/types';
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
import { TravelRequestForm } from '@/components/hrms/travel-request-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function TravelManagementPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  
  const [requests, setRequests] = useState<TravelRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<TravelRequest | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; name: string } | null>(null);

  const fetchRequests = useCallback(async () => {
    if (!hasAnyPermission(['hrms:travel_management:view', 'hrms:travel_management:read'])) {
      setRequests([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await travelManagementApi.getRequests({
        page,
        limit: 10,
      });
      setRequests(response.requests || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch travel requests');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('travel_request.created', () => {
      fetchRequests();
    });
    const unsubscribeUpdated = subscribe('travel_request.updated', () => {
      fetchRequests();
    });
    const unsubscribeDeleted = subscribe('travel_request.deleted', () => {
      fetchRequests();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchRequests]);

  const handleCreate = () => {
    setSelectedRequest(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (request: TravelRequest) => {
    setSelectedRequest(request);
    setIsDialogOpen(true);
  };

  const handleDelete = (request: TravelRequest) => {
    setItemToDelete({
      id: request.id,
      name: `${request.purpose} - ${request.destination}`,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await travelManagementApi.deleteRequest(itemToDelete.id);
      toast.success('Travel request deleted successfully');
      fetchRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete travel request');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
      pending: 'outline',
      approved: 'default',
      rejected: 'destructive',
      cancelled: 'destructive',
      completed: 'secondary',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const columns = [
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: TravelRequest) => 
        row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
    },
    {
      key: 'purpose',
      header: 'Purpose',
      accessor: 'purpose',
      render: (row: TravelRequest) => (
        <div>
          <div className="font-medium">{row.purpose}</div>
          <div className="text-sm text-muted-foreground">{row.destination}</div>
        </div>
      ),
    },
    {
      key: 'travelType',
      header: 'Type',
      accessor: 'travelType',
      render: (row: TravelRequest) => (
        <Badge variant="outline">{row.travelType}</Badge>
      ),
    },
    {
      key: 'dates',
      header: 'Dates',
      accessor: 'dates',
      render: (row: TravelRequest) => (
        <div className="text-sm">
          <div>{formatDateToLocalString(new Date(row.startDate))}</div>
          <div className="text-muted-foreground">to {formatDateToLocalString(new Date(row.endDate))}</div>
        </div>
      ),
    },
    {
      key: 'estimatedCost',
      header: 'Estimated Cost',
      accessor: 'estimatedCost',
      render: (row: TravelRequest) => 
        row.estimatedCost ? `${row.estimatedCost} ${row.currency}` : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: TravelRequest) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: TravelRequest) => (
        <PermissionGuard requiredPermissions={['hrms:travel_management:update', 'hrms:travel_management:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:travel_management:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:travel_management:delete']}>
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
            <h1 className="text-3xl font-bold">Travel Management</h1>
            <p className="text-muted-foreground">Manage employee travel requests</p>
          </div>
          <PermissionGuard requiredPermissions={['hrms:travel_management:create']}>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Request
            </Button>
          </PermissionGuard>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Search requests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <PermissionGuard requiredPermissions={['hrms:travel_management:view', 'hrms:travel_management:read']}>
          <DataTable
            columns={columns}
            data={requests}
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

        <TravelRequestForm
          request={selectedRequest}
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setSelectedRequest(null);
          }}
          onSuccess={() => {
            fetchRequests();
            setIsDialogOpen(false);
            setSelectedRequest(null);
          }}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Travel Request</AlertDialogTitle>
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

