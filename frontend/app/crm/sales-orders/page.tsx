'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, DollarSign, Package } from 'lucide-react';
import { salesOrderApi, SalesOrder } from '@/lib/api/sales-order';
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
import { SalesOrderForm } from '@/components/crm/sales-order-form';
import { useCurrency } from '@/lib/contexts/currency-context';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

export default function SalesOrdersPage() {
  const { subscribe, isConnected } = useRealtime();
  const { formatCurrency } = useCurrency();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<SalesOrder | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await salesOrderApi.getSalesOrders({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setOrders(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch sales orders');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('sales_order.created', () => {
      fetchOrders();
    });

    const unsubscribeUpdated = subscribe('sales_order.updated', () => {
      fetchOrders();
    });

    const unsubscribeDeleted = subscribe('sales_order.deleted', () => {
      fetchOrders();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchOrders]);

  const handleCreate = () => {
    setSelectedOrder(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (order: SalesOrder) => {
    setSelectedOrder(order);
    setIsDialogOpen(true);
  };

  const handleDelete = (order: SalesOrder) => {
    setOrderToDelete(order);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!orderToDelete) return;
    try {
      await salesOrderApi.deleteSalesOrder(orderToDelete.id);
      toast.success('Sales order deleted successfully');
      setDeleteDialogOpen(false);
      setOrderToDelete(null);
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete sales order');
    }
  };

  const columns = [
    {
      key: 'orderNumber',
      header: 'Order Number',
      render: (row: SalesOrder) => (
        <div>
          <div className="font-medium">{row.orderNumber}</div>
          {row.account && (
            <div className="text-sm text-muted-foreground">{row.account.name}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: SalesOrder) => {
        const statusColors: Record<string, string> = {
          draft: 'bg-gray-500',
          submitted: 'bg-blue-500',
          approved: 'bg-green-500',
          processing: 'bg-yellow-500',
          shipped: 'bg-purple-500',
          delivered: 'bg-green-600',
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
      key: 'amount',
      header: 'Amount',
      render: (row: SalesOrder) => (
        <div className="font-medium">
          {formatCurrency(row.finalAmount, row.currency)}
        </div>
      ),
    },
    {
      key: 'orderDate',
      header: 'Order Date',
      render: (row: SalesOrder) => (
        <div className="text-sm">
          {format(new Date(row.orderDate), 'MMM dd, yyyy')}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: SalesOrder) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:sales_orders:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:sales_orders:delete']}>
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
      <PermissionGuard requiredPermissions={['crm:sales_orders:view', 'crm:sales_orders:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Sales Orders</h1>
              <p className="text-muted-foreground">Manage sales orders and fulfillment</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:sales_orders:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Order
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search orders..."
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
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={orders}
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
                  {selectedOrder ? 'Edit Sales Order' : 'Create Sales Order'}
                </DialogTitle>
                <DialogDescription>
                  {selectedOrder
                    ? 'Update the sales order details'
                    : 'Create a new sales order'}
                </DialogDescription>
              </DialogHeader>
              <SalesOrderForm
                salesOrder={selectedOrder}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedOrder(null);
                  fetchOrders();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedOrder(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Sales Order</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete order "{orderToDelete?.orderNumber}"? This action cannot be undone.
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

