'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Mail, Phone, MapPin, Building2 } from 'lucide-react';
import { crmApi } from '@/lib/api/crm';
import { Contact } from '@/lib/types';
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
import { ContactForm } from '@/components/crm/contact-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function ContactsPage() {
  const { user } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const response = await crmApi.getContacts({
        page,
        limit: 10,
        search,
      });
      setContacts(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [page, search]);

  // Subscribe to real-time contact updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('contact.created', (event) => {
      if (event.companyId === user?.companyId) {
        setContacts((prev) => {
          if (prev.find((c) => c.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New contact added');
      }
    });

    const unsubscribeUpdated = subscribe('contact.updated', (event) => {
      if (event.companyId === user?.companyId) {
        setContacts((prev) =>
          prev.map((c) => (c.id === event.entityId ? event.data : c))
        );
        if (selectedContact?.id === event.entityId) {
          setSelectedContact(event.data);
        }
      }
    });

    const unsubscribeDeleted = subscribe('contact.deleted', (event) => {
      if (event.companyId === user?.companyId) {
        setContacts((prev) => prev.filter((c) => c.id !== event.entityId));
        if (selectedContact?.id === event.entityId) {
          setSelectedContact(null);
          setIsDialogOpen(false);
        }
        toast.success('Contact deleted');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, user?.companyId, selectedContact]);

  const handleDeleteClick = (contact: Contact) => {
    setContactToDelete(contact);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!contactToDelete) return;

    try {
      await crmApi.deleteContact(contactToDelete.id);
      toast.success('Contact deleted successfully');
      setDeleteDialogOpen(false);
      setContactToDelete(null);
      fetchContacts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete contact');
    }
  };

  const handleEdit = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedContact(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedContact(null);
    fetchContacts();
  };

  const columns = [
    {
      key: 'name',
      header: 'Contact',
      render: (row: Contact) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
            {row.firstName[0]}{row.lastName[0]}
          </div>
          <div>
            <div className="font-medium">{row.firstName} {row.lastName}</div>
            {row.jobTitle && (
              <div className="text-sm text-muted-foreground">{row.jobTitle}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (row: Contact) => (
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <a href={`mailto:${row.email}`} className="text-primary hover:underline">
            {row.email}
          </a>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row: Contact) => (
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-muted-foreground" />
          <span>{row.phone || row.mobile || '-'}</span>
        </div>
      ),
    },
    {
      key: 'companyName',
      header: 'Company',
      render: (row: Contact) => (
        row.companyName ? (
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span>{row.companyName}</span>
          </div>
        ) : '-'
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row: Contact) => (
        (row.city || row.country) ? (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              {[row.city, row.state, row.country].filter(Boolean).join(', ')}
            </span>
          </div>
        ) : '-'
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Contact) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
  ];

  return (
    <PermissionGuard requiredPermissions={['crm:contacts:view', 'crm:contacts:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
            <p className="text-muted-foreground mt-1">
              Manage your customer contacts and relationships
            </p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Add Contact
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">All contacts</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {contacts.filter(c => {
                  const created = new Date(c.createdAt);
                  const now = new Date();
                  return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                }).length}
              </div>
              <p className="text-xs text-muted-foreground">New contacts</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Contacts</CardTitle>
            <CardDescription>A comprehensive list of all your contacts</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={contacts}
              columns={columns}
              loading={loading}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onSearch={setSearch}
              searchPlaceholder="Search contacts by name, email, or company..."
              pagination={{
                page,
                limit: 10,
                total,
                totalPages: Math.ceil(total / 10),
                onPageChange: setPage,
              }}
            />
          </CardContent>
        </Card>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the contact
                {contactToDelete && ` "${contactToDelete.firstName} ${contactToDelete.lastName}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setContactToDelete(null)}>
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
              <DialogTitle>{selectedContact ? 'Edit Contact' : 'Create New Contact'}</DialogTitle>
              <DialogDescription>
                {selectedContact ? 'Update contact information' : 'Add a new contact to your CRM'}
              </DialogDescription>
            </DialogHeader>
            <ContactForm contact={selectedContact} onSuccess={handleDialogClose} />
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

