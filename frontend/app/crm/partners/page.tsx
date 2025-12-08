'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Handshake, Users } from 'lucide-react';
import { partnerApi, Partner } from '@/lib/api/partner';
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
import { PartnerForm } from '@/components/crm/partner-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

export default function PartnersPage() {
  const { subscribe, isConnected } = useRealtime();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [partnerToDelete, setPartnerToDelete] = useState<Partner | null>(null);

  const fetchPartners = useCallback(async () => {
    setLoading(true);
    try {
      const response = await partnerApi.getPartners({
        page,
        limit: 10,
        search: search || undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setPartners(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch partners');
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, statusFilter]);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('partner.created', () => {
      fetchPartners();
    });

    const unsubscribeUpdated = subscribe('partner.updated', () => {
      fetchPartners();
    });

    const unsubscribeDeleted = subscribe('partner.deleted', () => {
      fetchPartners();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchPartners]);

  const handleCreate = () => {
    setSelectedPartner(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (partner: Partner) => {
    setSelectedPartner(partner);
    setIsDialogOpen(true);
  };

  const handleDelete = (partner: Partner) => {
    setPartnerToDelete(partner);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!partnerToDelete) return;
    try {
      await partnerApi.deletePartner(partnerToDelete.id);
      toast.success('Partner deleted successfully');
      setDeleteDialogOpen(false);
      setPartnerToDelete(null);
      fetchPartners();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete partner');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: Partner) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.account && (
            <div className="text-sm text-muted-foreground">Account: {row.account.name}</div>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: Partner) => (
        <div className="flex gap-2">
          {row.type && <Badge variant="outline">{row.type}</Badge>}
          {row.tier && <Badge>{row.tier}</Badge>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Partner) => {
        const statusColors: Record<string, string> = {
          active: 'bg-green-500',
          inactive: 'bg-gray-500',
          suspended: 'bg-red-500',
        };
        return (
          <Badge className={statusColors[row.status] || 'bg-gray-500'}>
            {row.status}
          </Badge>
        );
      },
    },
    {
      key: 'commission',
      header: 'Commission',
      render: (row: Partner) => (
        <div className="text-sm">
          {row.commissionRate ? `${row.commissionRate}%` : '-'}
        </div>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
      render: (row: Partner) => (
        <div className="text-sm">
          {format(new Date(row.startDate), 'MMM dd, yyyy')}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Partner) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:partners:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:partners:delete']}>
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
      <PermissionGuard requiredPermissions={['crm:partners:view', 'crm:partners:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Partners</h1>
              <p className="text-muted-foreground">Manage partner relationships and programs</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:partners:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Partner
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search partners..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 max-w-sm px-3 py-2 border rounded-md"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Types</option>
              <option value="reseller">Reseller</option>
              <option value="distributor">Distributor</option>
              <option value="integrator">Integrator</option>
              <option value="consultant">Consultant</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={partners}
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
                  {selectedPartner ? 'Edit Partner' : 'Create Partner'}
                </DialogTitle>
                <DialogDescription>
                  {selectedPartner
                    ? 'Update the partner details'
                    : 'Create a new partner'}
                </DialogDescription>
              </DialogHeader>
              <PartnerForm
                partner={selectedPartner}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedPartner(null);
                  fetchPartners();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedPartner(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Partner</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete partner "{partnerToDelete?.name}"? This action cannot be undone.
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

