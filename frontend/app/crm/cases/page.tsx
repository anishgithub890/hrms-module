'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, AlertCircle, MessageSquare } from 'lucide-react';
import { caseApi, Case } from '@/lib/api/case';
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
import { CaseForm } from '@/components/crm/case-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

export default function CasesPage() {
  const { subscribe, isConnected } = useRealtime();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [caseToDelete, setCaseToDelete] = useState<Case | null>(null);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const response = await caseApi.getCases({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        priority: priorityFilter !== 'all' ? priorityFilter : undefined,
      });
      setCases(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch cases');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, priorityFilter]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('case.created', () => {
      fetchCases();
    });

    const unsubscribeUpdated = subscribe('case.updated', () => {
      fetchCases();
    });

    const unsubscribeDeleted = subscribe('case.deleted', () => {
      fetchCases();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchCases]);

  const handleCreate = () => {
    setSelectedCase(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (caseItem: Case) => {
    setSelectedCase(caseItem);
    setIsDialogOpen(true);
  };

  const handleDelete = (caseItem: Case) => {
    setCaseToDelete(caseItem);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!caseToDelete) return;
    try {
      await caseApi.deleteCase(caseToDelete.id);
      toast.success('Case deleted successfully');
      setDeleteDialogOpen(false);
      setCaseToDelete(null);
      fetchCases();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete case');
    }
  };

  const columns = [
    {
      key: 'caseNumber',
      header: 'Case Number',
      render: (row: Case) => (
        <div>
          <div className="font-medium">{row.caseNumber}</div>
          <div className="text-sm text-muted-foreground">{row.subject}</div>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row: Case) => {
        const priorityColors: Record<string, string> = {
          low: 'bg-gray-500',
          medium: 'bg-yellow-500',
          high: 'bg-orange-500',
          critical: 'bg-red-500',
        };
        return (
          <Badge className={priorityColors[row.priority] || 'bg-gray-500'}>
            {row.priority}
          </Badge>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Case) => {
        const statusColors: Record<string, string> = {
          new: 'bg-blue-500',
          in_progress: 'bg-yellow-500',
          waiting: 'bg-orange-500',
          resolved: 'bg-green-500',
          closed: 'bg-gray-500',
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
      key: 'account',
      header: 'Account',
      render: (row: Case) => (
        <div className="text-sm">
          {row.account ? row.account.name : '-'}
        </div>
      ),
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      render: (row: Case) => (
        <div className="text-sm">
          {row.assignedTo
            ? `${row.assignedTo.firstName} ${row.assignedTo.lastName}`
            : 'Unassigned'}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Case) => (
        <div className="text-sm">
          {format(new Date(row.createdAt), 'MMM dd, yyyy')}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Case) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:cases:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:cases:delete']}>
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
      <PermissionGuard requiredPermissions={['crm:cases:view', 'crm:cases:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Cases</h1>
              <p className="text-muted-foreground">Manage customer service cases</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:cases:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Case
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search cases..."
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
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="waiting">Waiting</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={cases}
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
                  {selectedCase ? 'Edit Case' : 'Create Case'}
                </DialogTitle>
                <DialogDescription>
                  {selectedCase
                    ? 'Update the case details'
                    : 'Create a new customer service case'}
                </DialogDescription>
              </DialogHeader>
              <CaseForm
                caseItem={selectedCase}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedCase(null);
                  fetchCases();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedCase(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Case</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete case "{caseToDelete?.caseNumber}"? This action cannot be undone.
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

