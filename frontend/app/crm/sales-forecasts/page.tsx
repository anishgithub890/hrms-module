'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Calendar, DollarSign, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { salesForecastApi, SalesForecast } from '@/lib/api/sales-forecast';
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
import { SalesForecastForm } from '@/components/crm/sales-forecast-form';
import { useCurrency } from '@/lib/contexts/currency-context';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

export default function SalesForecastsPage() {
  const { subscribe, isConnected } = useRealtime();
  const { formatCurrency } = useCurrency();
  const [forecasts, setForecasts] = useState<SalesForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [periodFilter, setPeriodFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedForecast, setSelectedForecast] = useState<SalesForecast | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [forecastToDelete, setForecastToDelete] = useState<SalesForecast | null>(null);

  const fetchForecasts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await salesForecastApi.getSalesForecasts({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        period: periodFilter !== 'all' ? periodFilter : undefined,
      });
      setForecasts(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch sales forecasts');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, periodFilter]);

  useEffect(() => {
    fetchForecasts();
  }, [fetchForecasts]);

  // Real-time updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('sales_forecast.created', () => {
      fetchForecasts();
    });

    const unsubscribeUpdated = subscribe('sales_forecast.updated', () => {
      fetchForecasts();
    });

    const unsubscribeDeleted = subscribe('sales_forecast.deleted', () => {
      fetchForecasts();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchForecasts]);

  const handleCreate = () => {
    setSelectedForecast(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (forecast: SalesForecast) => {
    setSelectedForecast(forecast);
    setIsDialogOpen(true);
  };

  const handleDelete = (forecast: SalesForecast) => {
    setForecastToDelete(forecast);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!forecastToDelete) return;
    try {
      await salesForecastApi.deleteSalesForecast(forecastToDelete.id);
      toast.success('Sales forecast deleted successfully');
      setDeleteDialogOpen(false);
      setForecastToDelete(null);
      fetchForecasts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete sales forecast');
    }
  };

  const handleSubmit = async (id: string) => {
    try {
      await salesForecastApi.submitSalesForecast(id);
      toast.success('Sales forecast submitted successfully');
      fetchForecasts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit sales forecast');
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await salesForecastApi.approveSalesForecast(id);
      toast.success('Sales forecast approved successfully');
      fetchForecasts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve sales forecast');
    }
  };

  const handleClose = async (id: string) => {
    try {
      await salesForecastApi.closeSalesForecast(id);
      toast.success('Sales forecast closed successfully');
      fetchForecasts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to close sales forecast');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: SalesForecast) => (
        <div>
          <div className="font-medium">{row.name}</div>
          <div className="text-sm text-muted-foreground">
            {row.period} • {row.forecastType}
          </div>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Period',
      render: (row: SalesForecast) => (
        <Badge variant="outline">{row.period}</Badge>
      ),
    },
    {
      key: 'target',
      header: 'Target',
      render: (row: SalesForecast) => (
        <div className="font-medium">
          {formatCurrency(row.target, row.currency)}
        </div>
      ),
    },
    {
      key: 'actual',
      header: 'Actual',
      render: (row: SalesForecast) => (
        <div className="font-medium">
          {row.actual !== undefined ? formatCurrency(row.actual, row.currency) : '-'}
        </div>
      ),
    },
    {
      key: 'variance',
      header: 'Variance',
      render: (row: SalesForecast) => {
        if (row.variance === undefined) return <span>-</span>;
        const isPositive = Number(row.variance) >= 0;
        return (
          <div className={`font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '+' : ''}{formatCurrency(row.variance, row.currency)}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: SalesForecast) => {
        const statusColors: Record<string, string> = {
          draft: 'bg-gray-500',
          submitted: 'bg-blue-500',
          approved: 'bg-green-500',
          closed: 'bg-purple-500',
        };
        return (
          <Badge className={statusColors[row.status] || 'bg-gray-500'}>
            {row.status}
          </Badge>
        );
      },
    },
    {
      key: 'dates',
      header: 'Date Range',
      render: (row: SalesForecast) => (
        <div className="text-sm">
          <div>{format(new Date(row.startDate), 'MMM dd, yyyy')}</div>
          <div className="text-muted-foreground">to {format(new Date(row.endDate), 'MMM dd, yyyy')}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: SalesForecast) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:sales_forecasts:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            {row.status === 'draft' && (
              <PermissionGuard requiredPermissions={['crm:sales_forecasts:update']}>
                <DropdownMenuItem onClick={() => handleSubmit(row.id)}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Submit
                </DropdownMenuItem>
              </PermissionGuard>
            )}
            {row.status === 'submitted' && (
              <PermissionGuard requiredPermissions={['crm:sales_forecasts:approve']}>
                <DropdownMenuItem onClick={() => handleApprove(row.id)}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </DropdownMenuItem>
              </PermissionGuard>
            )}
            {row.status === 'approved' && (
              <PermissionGuard requiredPermissions={['crm:sales_forecasts:update']}>
                <DropdownMenuItem onClick={() => handleClose(row.id)}>
                  <XCircle className="h-4 w-4 mr-2" />
                  Close
                </DropdownMenuItem>
              </PermissionGuard>
            )}
            <PermissionGuard requiredPermissions={['crm:sales_forecasts:delete']}>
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
      <PermissionGuard requiredPermissions={['crm:sales_forecasts:view', 'crm:sales_forecasts:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Sales Forecasts</h1>
              <p className="text-muted-foreground">Manage and track sales forecasts</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:sales_forecasts:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Forecast
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search forecasts..."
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
              <option value="closed">Closed</option>
            </select>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Periods</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={forecasts}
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
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {selectedForecast ? 'Edit Sales Forecast' : 'Create Sales Forecast'}
                </DialogTitle>
                <DialogDescription>
                  {selectedForecast
                    ? 'Update the sales forecast details'
                    : 'Create a new sales forecast to track revenue targets'}
                </DialogDescription>
              </DialogHeader>
              <SalesForecastForm
                salesForecast={selectedForecast}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedForecast(null);
                  fetchForecasts();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedForecast(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Sales Forecast</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{forecastToDelete?.name}"? This action cannot be undone.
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

