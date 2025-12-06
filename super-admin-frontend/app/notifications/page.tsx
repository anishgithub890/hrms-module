'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Bell, Edit, Trash2, MoreHorizontal, Globe, Building2, Info, AlertCircle, AlertTriangle } from 'lucide-react';
import { notificationApi, Notification } from '@/lib/api/notification';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { NotificationForm } from '@/components/notifications/notification-form';
import { Input } from '@/components/ui/input';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<Notification | null>(null);

  useEffect(() => {
    fetchNotifications();
    fetchCompanies();
  }, [page, search]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };

      const response = await notificationApi.getAllNotifications(params);
      setNotifications(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await companyApi.getAllCompanies({ limit: 1000 });
      setCompanies(response.data || []);
    } catch (error: any) {
      toast.error('Failed to fetch companies');
    }
  };

  const handleCreate = () => {
    setSelectedNotification(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (notification: Notification) => {
    setSelectedNotification(notification);
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (notification: Notification) => {
    setNotificationToDelete(notification);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!notificationToDelete) return;

    try {
      await notificationApi.deleteNotification(notificationToDelete.id);
      toast.success('Notification deleted successfully');
      setDeleteDialogOpen(false);
      setNotificationToDelete(null);
      fetchNotifications();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete notification');
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <AlertCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      info: 'default',
      success: 'default',
      warning: 'secondary',
      error: 'destructive',
    };
    return <Badge variant={variants[type] || 'outline'}>{type.toUpperCase()}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      low: 'outline',
      normal: 'default',
      high: 'secondary',
      urgent: 'destructive',
    };
    return <Badge variant={variants[priority] || 'outline'}>{priority.toUpperCase()}</Badge>;
  };

  const columns = [
    {
      key: 'title',
      header: 'Notification',
      render: (row: Notification) => (
        <div className="flex items-center gap-2">
          {getTypeIcon(row.type)}
          <div>
            <div className="font-medium">{row.title}</div>
            <div className="text-sm text-muted-foreground line-clamp-1">{row.message}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'scope',
      header: 'Scope',
      render: (row: Notification) => {
        if (row.isGlobal) {
          return (
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <Badge variant="default">Global</Badge>
            </div>
          );
        }
        
        // If company relation exists, use it
        if (row.company) {
          return (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{row.company.name}</span>
            </div>
          );
        }
        
        // If targetCompanyId exists but company relation doesn't, try to find from companies list
        if (row.targetCompanyId) {
          const company = companies.find(c => c.id === row.targetCompanyId);
          if (company) {
            return (
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{company.name}</span>
              </div>
            );
          }
          // Company ID exists but not found in list (might be deleted)
          return (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Company ID: {row.targetCompanyId}</span>
            </div>
          );
        }
        
        // No company specified
        return <span className="text-muted-foreground text-sm">-</span>;
      },
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: Notification) => getTypeBadge(row.type),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row: Notification) => getPriorityBadge(row.priority),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Notification) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'dates',
      header: 'Valid Period',
      render: (row: Notification) => {
        if (row.startDate && row.endDate) {
          return (
            <div className="text-sm">
              <div>{format(new Date(row.startDate), 'MMM dd, yyyy')}</div>
              <div className="text-muted-foreground">to {format(new Date(row.endDate), 'MMM dd, yyyy')}</div>
            </div>
          );
        }
        if (row.startDate) {
          return <span className="text-sm">From {format(new Date(row.startDate), 'MMM dd, yyyy')}</span>;
        }
        if (row.endDate) {
          return <span className="text-sm">Until {format(new Date(row.endDate), 'MMM dd, yyyy')}</span>;
        }
        return <span className="text-muted-foreground text-sm">Always active</span>;
      },
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Notification) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Notification) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleEdit(row)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => handleDeleteClick(row)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notification Management</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage system notifications
            </p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Create Notification
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>All system notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search notifications..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>
            <DataTable
              columns={columns}
              data={notifications}
              loading={loading}
              pagination={{
                page,
                total,
                limit: 10,
                totalPages: Math.ceil(total / 10),
                onPageChange: setPage,
              }}
            />
          </CardContent>
        </Card>

        {/* Create/Edit Notification Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedNotification ? 'Edit Notification' : 'Create New Notification'}
              </DialogTitle>
              <DialogDescription>
                {selectedNotification
                  ? 'Update notification details'
                  : 'Create a new system notification'}
              </DialogDescription>
            </DialogHeader>
            <NotificationForm
              notification={selectedNotification}
              companies={companies}
              onSuccess={() => {
                setIsDialogOpen(false);
                setSelectedNotification(null);
                fetchNotifications();
              }}
              onCancel={() => {
                setIsDialogOpen(false);
                setSelectedNotification(null);
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Notification Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Notification</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete <strong>{notificationToDelete?.title}</strong>?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteConfirm}
                className="bg-destructive text-destructive-foreground"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

