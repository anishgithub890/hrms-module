'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, User as UserIcon, UserPlus, DollarSign, TrendingUp } from 'lucide-react';
import { crmApi } from '@/lib/api/crm';
import { authApi } from '@/lib/api/auth';
import { Lead, User } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useCurrency } from '@/lib/contexts/currency-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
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
import { LeadForm } from '@/components/crm/lead-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';

export default function LeadsPage() {
  const { formatCurrency, currency: defaultCurrency } = useCurrency();
  const { user: currentUser } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [leadToAssign, setLeadToAssign] = useState<Lead | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('unassigned');
  const [loadingUsers, setLoadingUsers] = useState(false);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const response = await crmApi.getLeads({
        page,
        limit: 10,
        search,
      });
      setLeads(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, search]);

  // Subscribe to real-time lead updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('lead.created', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) => {
          if (prev.find((l) => l.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New lead added');
      }
    });

    const unsubscribeUpdated = subscribe('lead.updated', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) =>
          prev.map((l) => (l.id === event.entityId ? event.data : l))
        );
        if (selectedLead?.id === event.entityId) {
          setSelectedLead(event.data);
        }
      }
    });

    const unsubscribeDeleted = subscribe('lead.deleted', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) => prev.filter((l) => l.id !== event.entityId));
        if (selectedLead?.id === event.entityId) {
          setSelectedLead(null);
          setIsDialogOpen(false);
        }
        toast.success('Lead deleted');
      }
    });

    const unsubscribeConverted = subscribe('lead.converted', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) =>
          prev.map((l) => (l.id === event.entityId ? event.data : l))
        );
        toast.success('Lead converted');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
      unsubscribeConverted();
    };
  }, [isConnected, subscribe, currentUser?.companyId, selectedLead]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await authApi.getCompanyUsers({ page: 1, limit: 100 });
      const usersList = response.data || [];
      
      // Filter out current user and show all other company users
      const allUsers = usersList.filter(user => {
        if (!currentUser) {
          return true;
        }
        
        // Exclude current user's own account
        if (user.id === currentUser.id || user.email === currentUser.email) {
          return false;
        }
        
        return true;
      });
      
      setUsers(allUsers);
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
      toast.error(error.response?.data?.message || 'Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (assignDialogOpen) {
      fetchUsers();
    }
  }, [assignDialogOpen]);

  const handleDeleteClick = (lead: Lead) => {
    setLeadToDelete(lead);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!leadToDelete) return;

    try {
      await crmApi.deleteLead(leadToDelete.id);
      toast.success('Lead deleted successfully');
      setDeleteDialogOpen(false);
      setLeadToDelete(null);
      fetchLeads();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete lead');
    }
  };

  const handleEdit = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedLead(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedLead(null);
    fetchLeads();
  };

  const handleAssignClick = (lead: Lead) => {
    setLeadToAssign(lead);
    setSelectedUserId(lead.assignedToId || 'unassigned');
    setAssignDialogOpen(true);
  };

  const handleAssignConfirm = async () => {
    if (!leadToAssign) return;

    try {
      await crmApi.updateLead(leadToAssign.id, {
        assignedToId: selectedUserId === 'unassigned' ? undefined : selectedUserId,
      });
      toast.success('Lead assigned successfully');
      setAssignDialogOpen(false);
      setLeadToAssign(null);
      setSelectedUserId('unassigned');
      fetchLeads();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to assign lead');
    }
  };

  const columns = [
    {
      key: 'firstName',
      header: 'Name',
      render: (row: Lead) => (
        <div>
          <div className="font-medium">{row.firstName} {row.lastName}</div>
          {row.email && (
            <div className="text-sm text-muted-foreground">{row.email}</div>
          )}
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row: Lead) => row.phone || '-',
    },
    {
      key: 'companyName',
      header: 'Company',
      render: (row: Lead) => row.companyName || '-',
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Lead) => (
        <Badge variant={row.status === 'qualified' ? 'default' : row.status === 'converted' ? 'secondary' : 'outline'}>
          {row.status || 'New'}
        </Badge>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      render: (row: Lead) => (
        <div className="font-semibold">
          {row.value ? formatCurrency(row.value, row.currency) : '-'}
        </div>
      ),
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      render: (row: Lead) => (
        row.assignedTo ? (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {row.assignedTo.firstName[0]}{row.assignedTo.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">{row.assignedTo.firstName} {row.assignedTo.lastName}</span>
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">Unassigned</span>
        )
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Lead) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                Leads
              </h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground mt-1">Manage your sales leads and pipeline</p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Add Lead
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {total}
              </div>
              <p className="text-xs text-muted-foreground mt-1">All leads</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {formatCurrency(leads.reduce((sum, lead) => sum + (lead.value || 0), 0), defaultCurrency)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Combined value</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Qualified Leads</CardTitle>
              <UserIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {leads.filter(l => l.status === 'qualified').length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Qualified status</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assigned Leads</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {leads.filter(l => l.assignedTo).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">With assignee</p>
            </CardContent>
          </Card>
        </div>

        <DataTable
          data={leads}
          columns={columns}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          onSearch={setSearch}
          searchPlaceholder="Search leads..."
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
          customActions={(row: Lead) => (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleAssignClick(row)}
              className="gap-2"
            >
              <UserPlus className="h-4 w-4" />
              {row.assignedTo ? 'Reassign' : 'Assign'}
            </Button>
          )}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the lead
                {leadToDelete && ` "${leadToDelete.firstName} ${leadToDelete.lastName}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setLeadToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedLead ? 'Edit Lead' : 'Create New Lead'}</DialogTitle>
              <DialogDescription>
                {selectedLead ? 'Update lead information' : 'Add a new lead to your pipeline'}
              </DialogDescription>
            </DialogHeader>
            <LeadForm lead={selectedLead} onSuccess={handleDialogClose} />
          </DialogContent>
        </Dialog>

        {/* Assign Lead Dialog */}
        <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Assign Lead
              </DialogTitle>
              <DialogDescription>
                {leadToAssign && `Assign "${leadToAssign.firstName} ${leadToAssign.lastName}" to a team member`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="assign-user">Assign To</Label>
                <Select
                  value={selectedUserId}
                  onValueChange={setSelectedUserId}
                  disabled={loadingUsers}
                >
                  <SelectTrigger id="assign-user" className="w-full">
                    <SelectValue placeholder="Select a team member">
                      {selectedUserId && selectedUserId !== 'unassigned' ? (
                        (() => {
                          const selectedUser = users.find(u => u.id === selectedUserId);
                          if (!selectedUser) return null;
                          return (
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Avatar className="h-5 w-5 shrink-0">
                                <AvatarFallback className="text-xs">
                                  {selectedUser.firstName[0]}{selectedUser.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <span className="truncate font-medium text-sm min-w-0">
                                {selectedUser.firstName} {selectedUser.lastName}
                              </span>
                            </div>
                          );
                        })()
                      ) : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {loadingUsers ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        Loading users...
                      </div>
                    ) : users.length === 0 ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        No users available for assignment
                      </div>
                    ) : (
                      users.map((user) => (
                        <SelectItem 
                          key={user.id} 
                          value={user.id}
                          className="max-w-full"
                          textValue={`${user.firstName} ${user.lastName}`}
                        >
                          <div className="flex items-center gap-2 min-w-0 w-full">
                            <Avatar className="h-6 w-6 shrink-0">
                              <AvatarFallback className="text-xs">
                                {user.firstName[0]}{user.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
                              <span className="truncate font-medium text-sm">
                                {user.firstName} {user.lastName}
                              </span>
                              {user.email && (
                                <span className="text-xs text-muted-foreground truncate">
                                  {user.email}
                                </span>
                              )}
                              {user.role && (
                                <span className="text-xs text-muted-foreground truncate">
                                  {user.role.name}
                                </span>
                              )}
                            </div>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {loadingUsers && (
                  <p className="text-xs text-muted-foreground">Loading team members...</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setAssignDialogOpen(false);
                  setLeadToAssign(null);
                  setSelectedUserId('unassigned');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAssignConfirm}>
                Assign Lead
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}

