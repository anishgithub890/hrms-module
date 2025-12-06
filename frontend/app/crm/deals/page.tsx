'use client';

import { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, TrendingUp, DollarSign, Calendar, Target, Building2, User as UserIcon } from 'lucide-react';
import { crmApi } from '@/lib/api/crm';
import { Deal } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { formatDateToLocalString } from '@/lib/utils/date';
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
import { DealForm } from '@/components/crm/deal-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrency } from '@/lib/contexts/currency-context';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { Account } from '@/lib/types';
import { AdvancedFilter, FilterField, FilterValues } from '@/components/ui/advanced-filter';
import { PermissionGuard } from '@/components/auth/permission-guard';

const STAGE_COLORS: Record<string, string> = {
  'prospecting': 'bg-blue-100 text-blue-800',
  'qualification': 'bg-yellow-100 text-yellow-800',
  'proposal': 'bg-purple-100 text-purple-800',
  'negotiation': 'bg-orange-100 text-orange-800',
  'closed-won': 'bg-green-100 text-green-800',
  'closed-lost': 'bg-red-100 text-red-800',
};

export default function DealsPage() {
  const { formatCurrency, currency: defaultCurrency } = useCurrency();
  const { user } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filterStage, setFilterStage] = useState<string>('');
  const [filters, setFilters] = useState<FilterValues>({});
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>({});
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [dealToDelete, setDealToDelete] = useState<Deal | null>(null);

  const fetchDeals = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit,
        search,
      };
      
      // Apply advanced filters first (they take precedence)
      // Stage filter from advanced filters overrides basic filterStage
      if (appliedFilters.stage) {
        params.stage = appliedFilters.stage;
      } else if (filterStage) {
        // Only use basic filterStage if not set in advanced filters
        params.stage = filterStage;
      }
      
      // Probability range filter
      if (appliedFilters.probability && typeof appliedFilters.probability === 'object') {
        const probRange = appliedFilters.probability as { from?: number; to?: number };
        if (probRange.from !== undefined) params.minProbability = probRange.from;
        if (probRange.to !== undefined) params.maxProbability = probRange.to;
      }
      
      // Deal value range filter
      if (appliedFilters.valueRange && typeof appliedFilters.valueRange === 'object') {
        const range = appliedFilters.valueRange as { from?: number; to?: number };
        if (range.from !== undefined) params.minValue = range.from;
        if (range.to !== undefined) params.maxValue = range.to;
      }
      
      // Expected close date (single date)
      if (appliedFilters.expectedCloseDate && appliedFilters.expectedCloseDate instanceof Date) {
        params.expectedCloseDate = formatDateToLocalString(appliedFilters.expectedCloseDate); // Format as YYYY-MM-DD
      }
      
      // Expected close date range
      if (appliedFilters.expectedCloseDateRange && typeof appliedFilters.expectedCloseDateRange === 'object') {
        const range = appliedFilters.expectedCloseDateRange as { from?: Date; to?: Date };
        if (range.from) {
          params.expectedCloseDateFrom = formatDateToLocalString(range.from);
        }
        if (range.to) {
          // Set to end of day
          const endDate = new Date(range.to);
          endDate.setHours(23, 59, 59, 999);
          params.expectedCloseDateTo = formatDateToLocalString(endDate);
        }
      }
      
      // Account filter
      if (appliedFilters.account) {
        params.accountId = appliedFilters.account;
      }

      const response = await crmApi.getDeals(params);
      setDeals(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch deals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, [page, limit, search, filterStage, appliedFilters]);

  // Fetch accounts for filter options
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const accountsResponse = await crmApi.getAccounts({ limit: 1000 });
        setAccounts(accountsResponse.data || []);
      } catch (error: any) {
        // Handle 403 gracefully - user might not have crm:accounts:read permission
        // but can still use deals page with crm:deals:read
        if (error.response?.status === 403) {
          console.warn('No permission to fetch accounts list. Account filter will be disabled.');
          setAccounts([]); // Set empty array so filter dropdown is disabled
        } else {
          console.error('Failed to fetch filter options:', error);
        }
      }
    };
    fetchFilterOptions();
  }, []);

  // Subscribe to real-time deal updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('deal.created', (event) => {
      if (event.companyId === user?.companyId) {
        setDeals((prev) => {
          if (prev.find((d) => d.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New deal created');
      }
    });

    const unsubscribeUpdated = subscribe('deal.updated', (event) => {
      if (event.companyId === user?.companyId) {
        setDeals((prev) =>
          prev.map((d) => (d.id === event.entityId ? event.data : d))
        );
        if (selectedDeal?.id === event.entityId) {
          setSelectedDeal(event.data);
        }
      }
    });

    const unsubscribeDeleted = subscribe('deal.deleted', (event) => {
      if (event.companyId === user?.companyId) {
        setDeals((prev) => prev.filter((d) => d.id !== event.entityId));
        if (selectedDeal?.id === event.entityId) {
          setSelectedDeal(null);
          setIsDialogOpen(false);
        }
        toast.success('Deal deleted');
      }
    });

    const unsubscribeWon = subscribe('deal.won', (event) => {
      if (event.companyId === user?.companyId) {
        setDeals((prev) =>
          prev.map((d) => (d.id === event.entityId ? event.data : d))
        );
        toast.success('Deal won!');
      }
    });

    const unsubscribeLost = subscribe('deal.lost', (event) => {
      if (event.companyId === user?.companyId) {
        setDeals((prev) =>
          prev.map((d) => (d.id === event.entityId ? event.data : d))
        );
        toast.success('Deal marked as lost');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
      unsubscribeWon();
      unsubscribeLost();
    };
  }, [isConnected, subscribe, user?.companyId, selectedDeal]);

  const handleDeleteClick = (deal: Deal) => {
    setDealToDelete(deal);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!dealToDelete) return;

    try {
      await crmApi.deleteDeal(dealToDelete.id);
      toast.success('Deal deleted successfully');
      setDeleteDialogOpen(false);
      setDealToDelete(null);
      fetchDeals();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete deal');
    }
  };

  const handleEdit = (deal: Deal) => {
    setSelectedDeal(deal);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedDeal(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedDeal(null);
    fetchDeals();
  };

  const totalValue = deals.reduce((sum, deal) => sum + deal.value, 0);
  const wonDeals = deals.filter(d => d.stage === 'closed-won');
  const wonValue = wonDeals.reduce((sum, deal) => sum + deal.value, 0);
  const avgProbability = deals.length > 0
    ? Math.round(deals.reduce((sum, deal) => sum + (deal.probability || 0), 0) / deals.length)
    : 0;

  const columns = [
    {
      key: 'title',
      header: 'Deal',
      render: (row: Deal) => (
        <div>
          <div className="font-medium">{row.title}</div>
          {row.account && (
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {row.account.name}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      render: (row: Deal) => (
        <div className="font-semibold">
          {formatCurrency(row.value, row.currency || 'AED')}
        </div>
      ),
    },
    {
      key: 'stage',
      header: 'Stage',
      render: (row: Deal) => (
        <Badge className={STAGE_COLORS[row.stage] || 'bg-gray-100 text-gray-800'}>
          {row.stage.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </Badge>
      ),
    },
    {
      key: 'probability',
      header: 'Probability',
      render: (row: Deal) => (
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-muted-foreground" />
          <span>{row.probability || 0}%</span>
        </div>
      ),
    },
    {
      key: 'expectedCloseDate',
      header: 'Expected Close',
      render: (row: Deal) => (
        row.expectedCloseDate ? (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{format(new Date(row.expectedCloseDate), 'MMM dd, yyyy')}</span>
          </div>
        ) : '-'
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (row: Deal) => (
        row.contact ? (
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{row.contact.firstName} {row.contact.lastName}</span>
          </div>
        ) : '-'
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Deal) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
  ];

  return (
    <PermissionGuard requiredPermissions={['crm:deals:view', 'crm:deals:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Deals</h1>
            <p className="text-muted-foreground mt-1">
              Manage your sales pipeline and opportunities
            </p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Add Deal
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Deals</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {total}
              </div>
              <p className="text-xs text-muted-foreground mt-1">All deals</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {formatCurrency(totalValue, defaultCurrency)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Combined value</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Won Value</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {formatCurrency(wonValue, defaultCurrency)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{wonDeals.length} won deals</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Probability</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {avgProbability}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">Average win chance</p>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Filter */}
        <AdvancedFilter
          fields={[
            {
              key: 'stage',
              label: 'Stage',
              type: 'select',
              placeholder: 'Select stage',
              options: [
                { label: 'Prospecting', value: 'prospecting' },
                { label: 'Qualification', value: 'qualification' },
                { label: 'Proposal', value: 'proposal' },
                { label: 'Negotiation', value: 'negotiation' },
                { label: 'Closed Won', value: 'closed-won' },
                { label: 'Closed Lost', value: 'closed-lost' },
              ],
            },
            {
              key: 'probability',
              label: 'Probability',
              type: 'numberrange',
              placeholder: 'Probability range',
              min: 0,
              max: 100,
              step: 1,
            },
            {
              key: 'valueRange',
              label: 'Deal Value',
              type: 'numberrange',
              placeholder: 'Value range',
              min: 0,
              step: 0.01,
            },
            {
              key: 'expectedCloseDate',
              label: 'Expected Close Date',
              type: 'date',
              placeholder: 'Pick a date',
            },
            {
              key: 'expectedCloseDateRange',
              label: 'Expected Close Date Range',
              type: 'daterange',
              placeholder: 'Pick a date range',
            },
            {
              key: 'account',
              label: 'Account',
              type: 'select',
              placeholder: accounts.length === 0 ? 'No accounts available' : 'Select account',
              options: accounts.map((a) => ({
                label: a.name,
                value: a.id,
              })),
              disabled: accounts.length === 0,
            },
          ]}
          values={filters}
          onChange={setFilters}
          onSubmit={(filterValues) => {
            setAppliedFilters(filterValues);
            setPage(1); // Reset to first page when filters are applied
          }}
          onClear={() => {
            setFilters({});
            setAppliedFilters({});
            setFilterStage('');
            setSearch('');
            setPage(1);
          }}
        />

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <CardTitle>All Deals</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-xs text-muted-foreground">
                      {isConnected ? 'Live' : 'Offline'}
                    </span>
                  </div>
                </div>
                <CardDescription>Your sales pipeline</CardDescription>
              </div>
              <Select value={filterStage || 'all'} onValueChange={(value) => setFilterStage(value === 'all' ? '' : value)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  <SelectItem value="prospecting">Prospecting</SelectItem>
                  <SelectItem value="qualification">Qualification</SelectItem>
                  <SelectItem value="proposal">Proposal</SelectItem>
                  <SelectItem value="negotiation">Negotiation</SelectItem>
                  <SelectItem value="closed-won">Closed Won</SelectItem>
                  <SelectItem value="closed-lost">Closed Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <DataTable
              data={deals}
              columns={columns}
              loading={loading}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onSearch={setSearch}
              searchValue={search}
              searchPlaceholder="Search deals by title, account, or contact..."
              pagination={{
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                onPageChange: setPage,
                onLimitChange: (newLimit) => {
                  setLimit(newLimit);
                  setPage(1); // Reset to first page when limit changes
                },
              }}
            />
          </CardContent>
        </Card>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the deal
                {dealToDelete && ` "${dealToDelete.title}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDealToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedDeal ? 'Edit Deal' : 'Create New Deal'}</DialogTitle>
              <DialogDescription>
                {selectedDeal ? 'Update deal information' : 'Add a new deal to your pipeline'}
              </DialogDescription>
            </DialogHeader>
            <DealForm deal={selectedDeal} onSuccess={handleDialogClose} />
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

