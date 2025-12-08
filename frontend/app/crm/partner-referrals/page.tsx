'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Share2, DollarSign } from 'lucide-react';
import { partnerReferralApi, PartnerReferral } from '@/lib/api/partner-referral';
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
import { PartnerReferralForm } from '@/components/crm/partner-referral-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { useCurrency } from '@/lib/contexts/currency-context';

export default function PartnerReferralsPage() {
  const { subscribe, isConnected } = useRealtime();
  const { formatCurrency } = useCurrency();
  const [referrals, setReferrals] = useState<PartnerReferral[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedReferral, setSelectedReferral] = useState<PartnerReferral | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [referralToDelete, setReferralToDelete] = useState<PartnerReferral | null>(null);

  const fetchReferrals = useCallback(async () => {
    setLoading(true);
    try {
      const response = await partnerReferralApi.getPartnerReferrals({
        page,
        limit: 10,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        referralType: typeFilter !== 'all' ? typeFilter : undefined,
      });
      setReferrals(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch partner referrals');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, typeFilter]);

  useEffect(() => {
    fetchReferrals();
  }, [fetchReferrals]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('partner_referral.created', () => {
      fetchReferrals();
    });

    const unsubscribeUpdated = subscribe('partner_referral.updated', () => {
      fetchReferrals();
    });

    const unsubscribeDeleted = subscribe('partner_referral.deleted', () => {
      fetchReferrals();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchReferrals]);

  const handleCreate = () => {
    setSelectedReferral(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (referral: PartnerReferral) => {
    setSelectedReferral(referral);
    setIsDialogOpen(true);
  };

  const handleDelete = (referral: PartnerReferral) => {
    setReferralToDelete(referral);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!referralToDelete) return;
    try {
      await partnerReferralApi.deletePartnerReferral(referralToDelete.id);
      toast.success('Partner referral deleted successfully');
      setDeleteDialogOpen(false);
      setReferralToDelete(null);
      fetchReferrals();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete partner referral');
    }
  };

  const columns = [
    {
      key: 'partner',
      header: 'Partner',
      render: (row: PartnerReferral) => (
        <div>
          <div className="font-medium">{row.partner?.name || 'Unknown Partner'}</div>
          {row.referralType && (
            <div className="text-sm text-muted-foreground">Type: {row.referralType}</div>
          )}
        </div>
      ),
    },
    {
      key: 'referral',
      header: 'Referral',
      render: (row: PartnerReferral) => (
        <div>
          {row.lead && (
            <div className="text-sm">
              Lead: {row.lead.firstName} {row.lead.lastName}
            </div>
          )}
          {row.deal && (
            <div className="text-sm">
              Deal: {row.deal.title}
            </div>
          )}
          {row.contact && (
            <div className="text-sm">
              Contact: {row.contact.firstName} {row.contact.lastName}
            </div>
          )}
          {row.account && (
            <div className="text-sm">
              Account: {row.account.name}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: PartnerReferral) => {
        const statusColors: Record<string, string> = {
          pending: 'bg-yellow-500',
          qualified: 'bg-blue-500',
          converted: 'bg-green-500',
          rejected: 'bg-red-500',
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
      render: (row: PartnerReferral) => (
        <div className="text-sm">
          {row.commissionAmount || row.commission ? formatCurrency(row.commissionAmount || row.commission || 0, row.currency || 'AED') : '-'}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: PartnerReferral) => (
        <div className="text-sm">
          {format(new Date(row.createdAt), 'MMM dd, yyyy')}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: PartnerReferral) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:partner_referrals:update']}>
              <DropdownMenuItem onClick={() => handleEdit(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:partner_referrals:delete']}>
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
      <PermissionGuard requiredPermissions={['crm:partner_referrals:view', 'crm:partner_referrals:read']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Partner Referrals</h1>
              <p className="text-muted-foreground">Manage partner referrals and commissions</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:partner_referrals:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Referral
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search referrals..."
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
              <option value="lead">Lead</option>
              <option value="deal">Deal</option>
              <option value="contact">Contact</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={referrals}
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
                  {selectedReferral ? 'Edit Partner Referral' : 'Create Partner Referral'}
                </DialogTitle>
                <DialogDescription>
                  {selectedReferral
                    ? 'Update the partner referral details'
                    : 'Create a new partner referral'}
                </DialogDescription>
              </DialogHeader>
              <PartnerReferralForm
                partnerReferral={selectedReferral}
                onSuccess={() => {
                  setIsDialogOpen(false);
                  setSelectedReferral(null);
                  fetchReferrals();
                }}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setSelectedReferral(null);
                }}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Partner Referral</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this partner referral? This action cannot be undone.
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

