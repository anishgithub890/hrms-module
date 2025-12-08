'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Calendar, DollarSign, TrendingUp } from 'lucide-react';
import { opportunityApi } from '@/lib/api/opportunity';
import { Opportunity } from '@/lib/types';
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
import { OpportunityForm } from '@/components/crm/opportunity-form';

export default function OpportunitiesPage() {
  const { subscribe, isConnected } = useRealtime();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [opportunityToDelete, setOpportunityToDelete] = useState<Opportunity | null>(null);

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const response = await opportunityApi.getOpportunities({
        page,
        limit: 10,
        search: search || undefined,
      });
      setOpportunities(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch opportunities');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  // Real-time updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('opportunity.created', () => {
      fetchOpportunities();
    });

    const unsubscribeUpdated = subscribe('opportunity.updated', () => {
      fetchOpportunities();
    });

    const unsubscribeDeleted = subscribe('opportunity.deleted', () => {
      fetchOpportunities();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchOpportunities]);

  const handleCreate = () => {
    setSelectedOpportunity(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setIsDialogOpen(true);
  };

  const handleDelete = (opportunity: Opportunity) => {
    setOpportunityToDelete(opportunity);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!opportunityToDelete) return;
    try {
      await opportunityApi.deleteOpportunity(opportunityToDelete.id);
      toast.success('Opportunity deleted successfully');
      setDeleteDialogOpen(false);
      setOpportunityToDelete(null);
      fetchOpportunities();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete opportunity');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: Opportunity) => (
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
      key: 'stage',
      header: 'Stage',
      render: (row: Opportunity) => {
        const stageColors: Record<string, string> = {
          prospecting: 'bg-blue-500',
          qualification: 'bg-cyan-500',
          needs_analysis: 'bg-yellow-500',
          proposal: 'bg-orange-500',
          negotiation: 'bg-purple-500',
          closed_won: 'bg-green-500',
          closed_lost: 'bg-red-500',
        };
        return (
          <Badge className={stageColors[row.stage] || 'bg-gray-500'}>
            {row.stage.replace('_', ' ')}
          </Badge>
        );
      },
    },
    {
      key: 'probability',
      header: 'Probability',
      render: (row: Opportunity) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full"
              style={{ width: `${row.probability}%` }}
            />
          </div>
          <span className="text-sm">{row.probability}%</span>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row: Opportunity) => (
        <div className="flex items-center gap-1 font-medium">
          <DollarSign className="h-3 w-3" />
          {row.currency} {row.amount.toLocaleString()}
        </div>
      ),
    },
    {
      key: 'expectedCloseDate',
      header: 'Expected Close',
      render: (row: Opportunity) => (
        row.expectedCloseDate ? (
          <div className="flex items-center gap-1 text-sm">
            <Calendar className="h-3 w-3" />
            {format(new Date(row.expectedCloseDate), 'MMM dd, yyyy')}
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Opportunity) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(row)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(row)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Opportunities</h1>
            <p className="text-muted-foreground">Manage your sales opportunities</p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Create Opportunity
          </Button>
        </div>

        <DataTable
          data={opportunities}
          columns={columns}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedOpportunity ? 'Edit Opportunity' : 'Create Opportunity'}</DialogTitle>
              <DialogDescription>
                {selectedOpportunity ? 'Update opportunity details' : 'Create a new sales opportunity'}
              </DialogDescription>
            </DialogHeader>
            <OpportunityForm
              opportunity={selectedOpportunity}
              onSuccess={() => {
                setIsDialogOpen(false);
                setSelectedOpportunity(null);
                fetchOpportunities();
              }}
              onCancel={() => {
                setIsDialogOpen(false);
                setSelectedOpportunity(null);
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Opportunity</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{opportunityToDelete?.name}"? This action cannot be undone.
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
    </MainLayout>
  );
}

