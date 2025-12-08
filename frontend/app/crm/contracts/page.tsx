'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Calendar, DollarSign, FileText } from 'lucide-react';
import { contractApi } from '@/lib/api/contract';
import { Contract } from '@/lib/types';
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
import { ContractForm } from '@/components/crm/contract-form';

export default function ContractsPage() {
  const { subscribe, isConnected } = useRealtime();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [contractToDelete, setContractToDelete] = useState<Contract | null>(null);

  const fetchContracts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await contractApi.getContracts({
        page,
        limit: 10,
        search: search || undefined,
      });
      setContracts(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch contracts');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  // Real-time updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('contract.created', () => {
      fetchContracts();
    });

    const unsubscribeUpdated = subscribe('contract.updated', () => {
      fetchContracts();
    });

    const unsubscribeDeleted = subscribe('contract.deleted', () => {
      fetchContracts();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchContracts]);

  const handleCreate = () => {
    setSelectedContract(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (contract: Contract) => {
    setSelectedContract(contract);
    setIsDialogOpen(true);
  };

  const handleDelete = (contract: Contract) => {
    setContractToDelete(contract);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!contractToDelete) return;
    try {
      await contractApi.deleteContract(contractToDelete.id);
      toast.success('Contract deleted successfully');
      setDeleteDialogOpen(false);
      setContractToDelete(null);
      fetchContracts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete contract');
    }
  };

  const columns = [
    {
      key: 'contractNumber',
      header: 'Contract #',
      render: (row: Contract) => (
        <div>
          <div className="font-medium">{row.contractNumber}</div>
          <div className="text-sm text-muted-foreground">{row.name}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: Contract) => (
        <Badge variant="outline">{row.type}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Contract) => {
        const statusColors: Record<string, string> = {
          draft: 'bg-gray-500',
          sent: 'bg-blue-500',
          approved: 'bg-green-500',
          active: 'bg-green-600',
          expired: 'bg-red-500',
          cancelled: 'bg-red-600',
          terminated: 'bg-red-700',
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
      header: 'Dates',
      render: (row: Contract) => (
        <div className="text-sm">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {format(new Date(row.startDate), 'MMM dd, yyyy')} - {format(new Date(row.endDate), 'MMM dd, yyyy')}
          </div>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      render: (row: Contract) => (
        <div className="flex items-center gap-1 font-medium">
          <DollarSign className="h-3 w-3" />
          {row.currency} {row.value.toLocaleString()}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Contract) => (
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
            <h1 className="text-3xl font-bold">Contracts</h1>
            <p className="text-muted-foreground">Manage your contracts</p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Create Contract
          </Button>
        </div>

        <DataTable
          data={contracts}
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
              <DialogTitle>{selectedContract ? 'Edit Contract' : 'Create Contract'}</DialogTitle>
              <DialogDescription>
                {selectedContract ? 'Update contract details' : 'Create a new contract'}
              </DialogDescription>
            </DialogHeader>
            <ContractForm
              contract={selectedContract}
              onSuccess={() => {
                setIsDialogOpen(false);
                setSelectedContract(null);
                fetchContracts();
              }}
              onCancel={() => {
                setIsDialogOpen(false);
                setSelectedContract(null);
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Contract</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{contractToDelete?.name}"? This action cannot be undone.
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

