'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Briefcase, Users } from 'lucide-react';
import { jobRequisitionApi, JobRequisition } from '@/lib/api/job-requisition';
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
import { JobRequisitionForm } from '@/components/hrms/job-requisition-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { useCurrency } from '@/lib/contexts/currency-context';

export default function JobRequisitionsPage() {
  const { subscribe, isConnected } = useRealtime();
  const { formatCurrency } = useCurrency();
  const [requisitions, setRequisitions] = useState<JobRequisition[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRequisition, setSelectedRequisition] = useState<JobRequisition | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [requisitionToDelete, setRequisitionToDelete] = useState<JobRequisition | null>(null);

  const fetchRequisitions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await jobRequisitionApi.getJobRequisitions({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setRequisitions(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch job requisitions');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchRequisitions();
  }, [fetchRequisitions]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('job_requisition.created', () => {
      fetchRequisitions();
    });

    const unsubscribeUpdated = subscribe('job_requisition.updated', () => {
      fetchRequisitions();
    });

    const unsubscribeDeleted = subscribe('job_requisition.deleted', () => {
      fetchRequisitions();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchRequisitions]);

  const handleCreate = () => {
    setSelectedRequisition(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (requisition: JobRequisition) => {
    setSelectedRequisition(requisition);
    setIsDialogOpen(true);
  };

  const handleDelete = (requisition: JobRequisition) => {
    setRequisitionToDelete(requisition);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!requisitionToDelete) return;
    try {
      await jobRequisitionApi.deleteJobRequisition(requisitionToDelete.id);
      toast.success('Job requisition deleted successfully');
      setDeleteDialogOpen(false);
      setRequisitionToDelete(null);
      fetchRequisitions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete job requisition');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Job Title',
      render: (row: JobRequisition) => (
        <div>
          <div className="font-medium">{row.title}</div>
          {row.department && (
            <div className="text-sm text-muted-foreground">{row.department.name}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: JobRequisition) => {
        const statusColors: Record<string, string> = {
          draft: 'bg-gray-500',
          open: 'bg-green-500',
          closed: 'bg-gray-600',
          cancelled: 'bg-red-500',
          filled: 'bg-blue-500',
        };
        return (
          <Badge className={statusColors[row.status] || 'bg-gray-500'}>
            {row.status}
          </Badge>
        );
      },
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row: JobRequisition) => {
        const priorityColors: Record<string, string> = {
          low: 'bg-gray-500',
          normal: 'bg-blue-500',
          high: 'bg-orange-500',
          urgent: 'bg-red-500',
        };
        return (
          <Badge className={priorityColors[row.priority] || 'bg-gray-500'}>
            {row.priority}
          </Badge>
        );
      },
    },
    {
      key: 'openings',
      header: 'Openings',
      render: (row: JobRequisition) => (
        <div className="text-sm">
          <div className="font-medium">{row.filledPositions} / {row.numberOfOpenings}</div>
          <div className="text-muted-foreground">
            {row._count?.applications || 0} applications
          </div>
        </div>
      ),
    },
    {
      key: 'salary',
      header: 'Salary Range',
      render: (row: JobRequisition) => {
        if (row.salaryRangeMin && row.salaryRangeMax) {
          return (
            <div className="text-sm">
              {formatCurrency(row.salaryRangeMin, row.currency)} - {formatCurrency(row.salaryRangeMax, row.currency)}
            </div>
          );
        }
        return <span className="text-muted-foreground text-sm">-</span>;
      },
    },
    {
      key: 'location',
      header: 'Location',
      render: (row: JobRequisition) => (
        <div className="text-sm">{row.location || '-'}</div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: JobRequisition) => (
        <div className="text-sm">
          {format(new Date(row.createdAt), 'MMM dd, yyyy')}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: JobRequisition) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['hrms:job_requisitions:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['hrms:job_requisitions:delete']}>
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
      <PermissionGuard requiredPermissions={['hrms:job_requisitions:view', 'hrms:job_requisitions:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Job Requisitions</h1>
              <p className="text-muted-foreground">Manage job openings and recruitment</p>
            </div>
            <PermissionGuard requiredPermissions={['hrms:job_requisitions:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Requisition
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search requisitions..."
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
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
              <option value="filled">Filled</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={requisitions}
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
                  {selectedRequisition ? 'Edit Job Requisition' : 'Create Job Requisition'}
                </DialogTitle>
                <DialogDescription>
                  {selectedRequisition
                    ? 'Update the job requisition details'
                    : 'Create a new job requisition for recruitment'}
                </DialogDescription>
              </DialogHeader>
              <JobRequisitionForm
                jobRequisition={selectedRequisition}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedRequisition(null);
                  fetchRequisitions();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedRequisition(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Job Requisition</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{requisitionToDelete?.title}"? This action cannot be undone.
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

