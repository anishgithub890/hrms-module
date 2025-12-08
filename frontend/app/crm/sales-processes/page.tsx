'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Settings } from 'lucide-react';
import { salesProcessApi, SalesProcess } from '@/lib/api/sales-process';
import { Badge } from '@/components/ui/badge';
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
import { SalesProcessForm } from '@/components/crm/sales-process-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { SalesProcessStagesDialog } from '@/components/crm/sales-process-stages-dialog';

export default function SalesProcessesPage() {
  const { subscribe, isConnected } = useRealtime();
  const [processes, setProcesses] = useState<SalesProcess[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProcess, setSelectedProcess] = useState<SalesProcess | null>(null);
  const [stagesDialogOpen, setStagesDialogOpen] = useState(false);
  const [processForStages, setProcessForStages] = useState<SalesProcess | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [processToDelete, setProcessToDelete] = useState<SalesProcess | null>(null);

  const fetchProcesses = useCallback(async () => {
    setLoading(true);
    try {
      const response = await salesProcessApi.getSalesProcesses({
        page,
        limit: 10,
        search: search || undefined,
      });
      setProcesses(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch sales processes');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchProcesses();
  }, [fetchProcesses]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('sales_process.created', () => {
      fetchProcesses();
    });
    const unsubscribeUpdated = subscribe('sales_process.updated', () => {
      fetchProcesses();
    });
    const unsubscribeDeleted = subscribe('sales_process.deleted', () => {
      fetchProcesses();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchProcesses]);

  const handleCreate = () => {
    setSelectedProcess(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (process: SalesProcess) => {
    setSelectedProcess(process);
    setIsDialogOpen(true);
  };

  const handleManageStages = (process: SalesProcess) => {
    setProcessForStages(process);
    setStagesDialogOpen(true);
  };

  const handleDelete = (process: SalesProcess) => {
    setProcessToDelete(process);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!processToDelete) return;
    try {
      await salesProcessApi.deleteSalesProcess(processToDelete.id);
      toast.success('Sales process deleted successfully');
      setDeleteDialogOpen(false);
      setProcessToDelete(null);
      fetchProcesses();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete sales process');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: SalesProcess) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground">{row.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'entityType',
      header: 'Entity Type',
      render: (row: SalesProcess) => (
        <Badge variant="outline">{row.entityType || 'deal'}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: SalesProcess) => (
        <div className="flex gap-2">
          {row.isActive ? (
            <Badge className="bg-green-500">Active</Badge>
          ) : (
            <Badge className="bg-gray-500">Inactive</Badge>
          )}
          {row.isDefault && <Badge variant="outline">Default</Badge>}
        </div>
      ),
    },
    {
      key: 'stages',
      header: 'Stages',
      render: (row: SalesProcess) => (
        <span className="text-sm text-muted-foreground">
          {row.stages?.length || 0} stage{row.stages?.length !== 1 ? 's' : ''}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: SalesProcess) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:sales_processes:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:sales_processes:update']}>
              <DropdownMenuItem onClick={() => handleManageStages(row)}>
                <Settings className="h-4 w-4 mr-2" />
                Manage Stages
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:sales_processes:delete']}>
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
      <PermissionGuard requiredPermissions={['crm:sales_processes:view']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Sales Processes</h1>
              <p className="text-muted-foreground">Manage sales processes and stages</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:sales_processes:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Sales Process
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search sales processes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 max-w-sm px-3 py-2 border rounded-md"
            />
          </div>

          <DataTable
            columns={columns}
            data={processes}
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
                  {selectedProcess ? 'Edit Sales Process' : 'Create Sales Process'}
                </DialogTitle>
                <DialogDescription>
                  {selectedProcess ? 'Update the sales process' : 'Create a new sales process'}
                </DialogDescription>
              </DialogHeader>
              <SalesProcessForm
                process={selectedProcess}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedProcess(null);
                  fetchProcesses();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedProcess(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <SalesProcessStagesDialog
            open={stagesDialogOpen}
            onOpenChange={setStagesDialogOpen}
            process={processForStages}
            onSuccess={() => {
              fetchProcesses();
            }}
          />

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Sales Process</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{processToDelete?.name}"? This will also delete all associated stages. This action cannot be undone.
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

