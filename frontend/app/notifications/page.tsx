'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Bell, Edit, Trash2, AlertCircle, Info, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { notificationApi, Notification } from '@/lib/api/notification';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import { NotificationForm } from '@/components/notifications/notification-form';
import { format } from 'date-fns';

const TYPE_ICONS = {
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
  maintenance: AlertCircle,
  success: CheckCircle,
};

const TYPE_COLORS = {
  info: 'bg-blue-100 text-blue-800',
  warning: 'bg-yellow-100 text-yellow-800',
  error: 'bg-red-100 text-red-800',
  maintenance: 'bg-orange-100 text-orange-800',
  success: 'bg-green-100 text-green-800',
};

const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-800',
  normal: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800',
};

export default function NotificationsPage() {
  const { isSuperAdmin } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<Notification | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (isSuperAdmin()) {
      fetchNotifications();
    }
  }, [page, isSuperAdmin]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await notificationApi.getAllNotifications({
        page,
        limit: 10,
      });
      setNotifications(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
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

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedNotification(null);
    fetchNotifications();
  };

  if (!isSuperAdmin()) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">Only super admins can manage notifications</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (row: Notification) => {
        const Icon = TYPE_ICONS[row.type as keyof typeof TYPE_ICONS];
        return (
          <div className="flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4" />}
            <span className="font-medium">{row.title}</span>
          </div>
        );
      },
    },
    {
      key: 'category',
      header: 'Category',
      render: (row: Notification) => (
        <Badge variant="outline">{row.category.replace('_', ' ')}</Badge>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row: Notification) => (
        <Badge className={PRIORITY_COLORS[row.priority] || PRIORITY_COLORS.normal}>
          {row.priority}
        </Badge>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: Notification) => (
        <Badge className={TYPE_COLORS[row.type] || TYPE_COLORS.info}>
          {row.type}
        </Badge>
      ),
    },
    {
      key: 'scope',
      header: 'Scope',
      render: (row: Notification) => (
        <Badge variant={row.isGlobal ? 'default' : 'secondary'}>
          {row.isGlobal ? 'Global' : 'Company'}
        </Badge>
      ),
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
      header: 'Schedule',
      render: (row: Notification) => (
        <div className="text-sm text-muted-foreground">
          {row.startDate && (
            <div>Start: {format(new Date(row.startDate), 'MMM dd, yyyy')}</div>
          )}
          {row.endDate && (
            <div>End: {format(new Date(row.endDate), 'MMM dd, yyyy')}</div>
          )}
          {!row.startDate && !row.endDate && <span>No schedule</span>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Notification) => (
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
            onClick={() => handleDeleteClick(row)}
            className="text-destructive"
          >
            <Trash2 className="h-4 w-4" />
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
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Bell className="h-6 w-6 text-primary" />
              </div>
              System Notifications
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage system-wide notifications for users
            </p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Create Notification
          </Button>
        </div>

        <DataTable
          data={notifications}
          columns={columns}
          loading={loading}
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedNotification ? 'Edit Notification' : 'Create Notification'}
              </DialogTitle>
              <DialogDescription>
                {selectedNotification
                  ? 'Update notification details'
                  : 'Create a new system notification for users'}
              </DialogDescription>
            </DialogHeader>
            <NotificationForm
              notification={selectedNotification}
              onSuccess={handleDialogClose}
            />
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the notification
                {notificationToDelete && ` "${notificationToDelete.title}"`}.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setNotificationToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteConfirm}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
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

