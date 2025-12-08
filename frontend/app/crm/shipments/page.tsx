'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Package, Truck } from 'lucide-react';
import { shipmentApi, Shipment } from '@/lib/api/shipment';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { ShipmentForm } from '@/components/crm/shipment-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

export default function ShipmentsPage() {
  const { subscribe, isConnected } = useRealtime();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [shipmentToDelete, setShipmentToDelete] = useState<Shipment | null>(null);

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await shipmentApi.getShipments({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setShipments(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch shipments');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('shipment.created', () => {
      fetchShipments();
    });

    const unsubscribeUpdated = subscribe('shipment.updated', () => {
      fetchShipments();
    });

    const unsubscribeDeleted = subscribe('shipment.deleted', () => {
      fetchShipments();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchShipments]);

  const handleCreate = () => {
    setSelectedShipment(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setIsDialogOpen(true);
  };

  const handleDelete = (shipment: Shipment) => {
    setShipmentToDelete(shipment);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!shipmentToDelete) return;
    try {
      await shipmentApi.deleteShipment(shipmentToDelete.id);
      toast.success('Shipment deleted successfully');
      setDeleteDialogOpen(false);
      setShipmentToDelete(null);
      fetchShipments();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete shipment');
    }
  };

  const columns = [
    {
      key: 'shipmentNumber',
      header: 'Shipment Number',
      render: (row: Shipment) => (
        <div>
          <div className="font-medium">{row.shipmentNumber}</div>
          {row.order && (
            <div className="text-sm text-muted-foreground">Order: {row.order.orderNumber}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Shipment) => {
        const statusColors: Record<string, string> = {
          pending: 'bg-gray-500',
          shipped: 'bg-blue-500',
          in_transit: 'bg-yellow-500',
          delivered: 'bg-green-500',
          cancelled: 'bg-red-500',
        };
        return (
          <Badge className={statusColors[row.status] || 'bg-gray-500'}>
            {row.status}
          </Badge>
        );
      },
    },
    {
      key: 'carrier',
      header: 'Carrier',
      render: (row: Shipment) => (
        <div className="text-sm">
          {row.carrier || '-'}
        </div>
      ),
    },
    {
      key: 'trackingNumber',
      header: 'Tracking Number',
      render: (row: Shipment) => (
        <div className="text-sm font-mono">
          {row.trackingNumber || '-'}
        </div>
      ),
    },
    {
      key: 'shippedDate',
      header: 'Shipped Date',
      render: (row: Shipment) => (
        <div className="text-sm">
          {row.shippedDate ? format(new Date(row.shippedDate), 'MMM dd, yyyy') : '-'}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Shipment) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:shipments:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:shipments:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete(row)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <MainLayout>
      <PermissionGuard requiredPermissions={['crm:shipments:view', 'crm:shipments:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Shipments</h1>
              <p className="text-muted-foreground">Manage shipments and tracking</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:shipments:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Shipment
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search shipments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 max-w-sm px-3 py-2 border rounded-md"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="shipped">Shipped</option>
              <option value="in_transit">In Transit</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={shipments}
            loading={loading}
            pagination={{
              page,
              total,
              limit: 10,
              totalPages: Math.ceil(total / 10),
              onPageChange: setPage,
            }}
          />

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedShipment ? 'Edit Shipment' : 'Create Shipment'}
                </DialogTitle>
                <DialogDescription>
                  {selectedShipment
                    ? 'Update the shipment details'
                    : 'Create a new shipment'}
                </DialogDescription>
              </DialogHeader>
              <ShipmentForm
                shipment={selectedShipment}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedShipment(null);
                  fetchShipments();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedShipment(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Shipment</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete shipment "{shipmentToDelete?.shipmentNumber}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </PermissionGuard>
    </MainLayout>
  );
}

