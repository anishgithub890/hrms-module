'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Users, Building2 } from 'lucide-react';
import { accountContactRelationshipsApi, AccountRelationship, ContactRelationship } from '@/lib/api/account-contact-relationships';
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
import { AccountRelationshipForm } from '@/components/crm/account-relationship-form';
import { ContactRelationshipForm } from '@/components/crm/contact-relationship-form';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AccountContactRelationshipsPage() {
  const { subscribe, isConnected } = useRealtime();
  const [activeTab, setActiveTab] = useState<'account' | 'contact'>('account');
  const [accountRelationships, setAccountRelationships] = useState<AccountRelationship[]>([]);
  const [contactRelationships, setContactRelationships] = useState<ContactRelationship[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAccountRelationship, setSelectedAccountRelationship] = useState<AccountRelationship | null>(null);
  const [selectedContactRelationship, setSelectedContactRelationship] = useState<ContactRelationship | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [relationshipToDelete, setRelationshipToDelete] = useState<{ type: 'account' | 'contact'; id: string; name: string } | null>(null);

  const fetchAccountRelationships = useCallback(async () => {
    setLoading(true);
    try {
      const response = await accountContactRelationshipsApi.getAccountRelationships({
        page,
        limit: 10,
      });
      setAccountRelationships(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch account relationships');
    } finally {
      setLoading(false);
    }
  }, [page]);

  const fetchContactRelationships = useCallback(async () => {
    setLoading(true);
    try {
      const response = await accountContactRelationshipsApi.getContactRelationships({
        page,
        limit: 10,
      });
      setContactRelationships(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch contact relationships');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (activeTab === 'account') {
      fetchAccountRelationships();
    } else {
      fetchContactRelationships();
    }
  }, [activeTab, fetchAccountRelationships, fetchContactRelationships]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeAccountCreated = subscribe('account_relationship.created', () => {
      if (activeTab === 'account') fetchAccountRelationships();
    });
    const unsubscribeAccountUpdated = subscribe('account_relationship.updated', () => {
      if (activeTab === 'account') fetchAccountRelationships();
    });
    const unsubscribeAccountDeleted = subscribe('account_relationship.deleted', () => {
      if (activeTab === 'account') fetchAccountRelationships();
    });

    const unsubscribeContactCreated = subscribe('contact_relationship.created', () => {
      if (activeTab === 'contact') fetchContactRelationships();
    });
    const unsubscribeContactUpdated = subscribe('contact_relationship.updated', () => {
      if (activeTab === 'contact') fetchContactRelationships();
    });
    const unsubscribeContactDeleted = subscribe('contact_relationship.deleted', () => {
      if (activeTab === 'contact') fetchContactRelationships();
    });

    return () => {
      unsubscribeAccountCreated();
      unsubscribeAccountUpdated();
      unsubscribeAccountDeleted();
      unsubscribeContactCreated();
      unsubscribeContactUpdated();
      unsubscribeContactDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchAccountRelationships, fetchContactRelationships]);

  const handleCreate = () => {
    if (activeTab === 'account') {
      setSelectedAccountRelationship(null);
    } else {
      setSelectedContactRelationship(null);
    }
    setIsDialogOpen(true);
  };

  const handleEditAccount = (relationship: AccountRelationship) => {
    setSelectedAccountRelationship(relationship);
    setIsDialogOpen(true);
  };

  const handleEditContact = (relationship: ContactRelationship) => {
    setSelectedContactRelationship(relationship);
    setIsDialogOpen(true);
  };

  const handleDelete = (type: 'account' | 'contact', id: string, name: string) => {
    setRelationshipToDelete({ type, id, name });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!relationshipToDelete) return;
    try {
      if (relationshipToDelete.type === 'account') {
        await accountContactRelationshipsApi.deleteAccountRelationship(relationshipToDelete.id);
      } else {
        await accountContactRelationshipsApi.deleteContactRelationship(relationshipToDelete.id);
      }
      toast.success('Relationship deleted successfully');
      setDeleteDialogOpen(false);
      setRelationshipToDelete(null);
      if (activeTab === 'account') {
        fetchAccountRelationships();
      } else {
        fetchContactRelationships();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete relationship');
    }
  };

  const accountColumns = [
    {
      key: 'accounts',
      header: 'Accounts',
      render: (row: AccountRelationship) => (
        <div>
          <div className="font-medium">{row.account?.name || 'Unknown Account'}</div>
          <div className="text-sm text-muted-foreground">
            → {row.relatedAccount?.name || 'Unknown Related Account'}
          </div>
        </div>
      ),
    },
    {
      key: 'relationshipType',
      header: 'Relationship Type',
      render: (row: AccountRelationship) => (
        <Badge variant="outline">{row.relationshipType}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: AccountRelationship) => (
        row.isActive ? (
          <Badge className="bg-green-500">Active</Badge>
        ) : (
          <Badge className="bg-gray-500">Inactive</Badge>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: AccountRelationship) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:account_relationships:update']}>
              <DropdownMenuItem onClick={() => handleEditAccount(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:account_relationships:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('account', row.id, `${row.account?.name} → ${row.relatedAccount?.name}`)}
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

  const contactColumns = [
    {
      key: 'contacts',
      header: 'Contacts',
      render: (row: ContactRelationship) => (
        <div>
          <div className="font-medium">
            {row.contact?.firstName} {row.contact?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">
            → {row.relatedContact?.firstName} {row.relatedContact?.lastName}
          </div>
        </div>
      ),
    },
    {
      key: 'relationshipType',
      header: 'Relationship Type',
      render: (row: ContactRelationship) => (
        <Badge variant="outline">{row.relationshipType}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: ContactRelationship) => (
        row.isActive ? (
          <Badge className="bg-green-500">Active</Badge>
        ) : (
          <Badge className="bg-gray-500">Inactive</Badge>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: ContactRelationship) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:contact_relationships:update']}>
              <DropdownMenuItem onClick={() => handleEditContact(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:contact_relationships:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('contact', row.id, `${row.contact?.firstName} ${row.contact?.lastName} → ${row.relatedContact?.firstName} ${row.relatedContact?.lastName}`)}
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
      <PermissionGuard requiredPermissions={['crm:account_relationships:view', 'crm:contact_relationships:view']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Account & Contact Relationships</h1>
              <p className="text-muted-foreground">Manage relationships between accounts and contacts</p>
            </div>
            <PermissionGuard requiredPermissions={activeTab === 'account' ? ['crm:account_relationships:create'] : ['crm:contact_relationships:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New {activeTab === 'account' ? 'Account' : 'Contact'} Relationship
              </Button>
            </PermissionGuard>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'account' | 'contact')}>
            <TabsList>
              <TabsTrigger value="account">Account Relationships</TabsTrigger>
              <TabsTrigger value="contact">Contact Relationships</TabsTrigger>
            </TabsList>

            <TabsContent value="account" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search account relationships..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={accountColumns}
                data={accountRelationships}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>

            <TabsContent value="contact" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search contact relationships..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={contactColumns}
                data={contactRelationships}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>
          </Tabs>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {activeTab === 'account'
                    ? (selectedAccountRelationship ? 'Edit Account Relationship' : 'Create Account Relationship')
                    : (selectedContactRelationship ? 'Edit Contact Relationship' : 'Create Contact Relationship')}
                </DialogTitle>
                <DialogDescription>
                  {activeTab === 'account'
                    ? (selectedAccountRelationship ? 'Update the account relationship' : 'Create a new account relationship')
                    : (selectedContactRelationship ? 'Update the contact relationship' : 'Create a new contact relationship')}
                </DialogDescription>
              </DialogHeader>
              {activeTab === 'account' ? (
                <AccountRelationshipForm
                  relationship={selectedAccountRelationship}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedAccountRelationship(null);
                    fetchAccountRelationships();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedAccountRelationship(null);
                  }}
                />
              ) : (
                <ContactRelationshipForm
                  relationship={selectedContactRelationship}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedContactRelationship(null);
                    fetchContactRelationships();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedContactRelationship(null);
                  }}
                />
              )}
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {relationshipToDelete?.type === 'account' ? 'Account' : 'Contact'} Relationship</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this relationship? This action cannot be undone.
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

