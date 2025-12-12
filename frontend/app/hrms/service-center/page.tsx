'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, HelpCircle } from 'lucide-react';
import { serviceCenterApi } from '@/lib/api/service-center';
import { ServiceRequest } from '@/lib/types';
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
import { ServiceRequestForm } from '@/components/hrms/service-request-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function ServiceCenterPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; name: string } | null>(null);

  const fetchRequests = useCallback(async () => {
    if (!hasAnyPermission(['hrms:service_center:view', 'hrms:service_center:read'])) {
      setRequests([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await serviceCenterApi.getRequests({
        page,
        limit: 10,
        search: search || undefined,
      });
      setRequests(response.requests || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch service requests');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('service_request.created', () => {
      fetchRequests();
    });
    const unsubscribeUpdated = subscribe('service_request.updated', () => {
      fetchRequests();
    });
    const unsubscribeDeleted = subscribe('service_request.deleted', () => {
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

  const handleEdit = (request: ServiceRequest) => {
    setSelectedRequest(request);
    setIsDialogOpen(true);
  };

  const handleDelete = (request: ServiceRequest) => {
    setItemToDelete({
      id: request.id,
      name: request.ticketNumber,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      // Note: Delete endpoint might not exist, using update to set status to cancelled
      await serviceCenterApi.updateRequest(itemToDelete.id, { status: 'cancelled' });
      toast.success('Service request cancelled successfully');
      fetchRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete service request');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
      open: 'outline',
      assigned: 'default',
      in_progress: 'default',
      resolved: 'secondary',
      closed: 'secondary',
      cancelled: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
      low: 'outline',
      medium: 'default',
      high: 'default',
      urgent: 'destructive',
    };
    return <Badge variant={variants[priority] || 'outline'}>{priority}</Badge>;
  };

  const columns = [
    {
      key: 'ticketNumber',
      header: 'Ticket',
      accessor: 'ticketNumber',
      render: (row: ServiceRequest) => (
        <div>
          <div className="font-medium">{row.ticketNumber}</div>
          <div className="text-sm text-muted-foreground truncate max-w-md">
            {row.title}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      accessor: 'category',
      render: (row: ServiceRequest) => (
        <Badge variant="outline">{row.category.toUpperCase()}</Badge>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      accessor: 'priority',
      render: (row: ServiceRequest) => getPriorityBadge(row.priority),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: ServiceRequest) => getStatusBadge(row.status),
    },
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: ServiceRequest) => 
        row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      accessor: 'assignedTo',
      render: (row: ServiceRequest) => 
        row.assignedTo ? `${row.assignedTo.firstName} ${row.assignedTo.lastName}` : '-',
    },
    {
      key: 'createdAt',
      header: 'Created',
      accessor: 'createdAt',
      render: (row: ServiceRequest) => formatDateToLocalString(new Date(row.createdAt)),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: ServiceRequest) => (
        <PermissionGuard requiredPermissions={['hrms:service_center:update', 'hrms:service_center:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:service_center:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:service_center:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDelete(row)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Cancel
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
            <h1 className="text-3xl font-bold">Service Center</h1>
            <p className="text-muted-foreground">Manage service requests and tickets</p>
          </div>
          <PermissionGuard requiredPermissions={['hrms:service_center:create']}>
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

        <PermissionGuard requiredPermissions={['hrms:service_center:view', 'hrms:service_center:read']}>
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

        <ServiceRequestForm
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
              <AlertDialogTitle>Cancel Service Request</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel service request <strong>{itemToDelete?.name}</strong>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Cancel Request
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

