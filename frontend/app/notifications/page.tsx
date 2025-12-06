'use client';

import { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Bell, AlertCircle, Info, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { notificationApi, Notification } from '@/lib/api/notification';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import { NotificationForm } from '@/components/notifications/notification-form';
import { format } from 'date-fns';
import { useRealtime } from '@/lib/contexts/realtime-context';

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
  const { subscribe, isConnected } = useRealtime();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<Notification | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      if (isSuperAdmin()) {
        // Super admins see all notifications with management capabilities
        const response = await notificationApi.getAllNotifications({
          page,
          limit: 10,
        });
        setNotifications(response.data || []);
        setTotal(response.pagination?.total || 0);
      } else {
        // Company admins and users see only active notifications (read-only)
        const response = await notificationApi.getActiveNotifications();
        setNotifications(response.data || []);
        setTotal(response.data?.length || 0);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  }, [page, isSuperAdmin]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Subscribe to real-time notification updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('notification.created', () => {
      // Refresh notifications when a new one is created
      fetchNotifications();
    });

    const unsubscribeUpdated = subscribe('notification.updated', () => {
      // Refresh notifications when one is updated
      fetchNotifications();
    });

    const unsubscribeDeleted = subscribe('notification.deleted', () => {
      // Refresh notifications when one is deleted
      fetchNotifications();
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchNotifications]);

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

  // All users can view notifications, but only super admins can manage them

  // Columns for regular users (read-only, simplified view)
  // NOTE: No actions column - company admins and users cannot manage notifications
  const userColumns = [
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
      key: 'message',
      header: 'Message',
      render: (row: Notification) => (
        <div className="max-w-md text-sm text-muted-foreground">
          {row.message}
        </div>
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
      key: 'priority',
      header: 'Priority',
      render: (row: Notification) => (
        <Badge className={PRIORITY_COLORS[row.priority] || PRIORITY_COLORS.normal}>
          {row.priority}
        </Badge>
      ),
    },
    {
      key: 'dates',
      header: 'Valid Until',
      render: (row: Notification) => (
        <div className="text-sm text-muted-foreground">
          {row.endDate ? (
            format(new Date(row.endDate), 'MMM dd, yyyy')
          ) : (
            <span>No expiration</span>
          )}
        </div>
      ),
    },
  ];

  // Columns for super admins (full management view)
  // NOTE: Includes actions column (Edit/Delete) - only visible to super admins in table view
  const adminColumns = [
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
    // Actions column is automatically added by DataTable when onEdit and onDelete props are provided
  ];

  // Only super admins get adminColumns (with actions), others get userColumns (no actions)
  // Company admins and users don't see table at all - they see cards instead
  const columns = isSuperAdmin() ? adminColumns : userColumns;

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Bell className="h-6 w-6 text-primary" />
              </div>
              {isSuperAdmin() ? 'System Notifications' : 'Notifications'}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isSuperAdmin() 
                ? 'Manage system-wide notifications for users'
                : 'View active system notifications and important updates'}
            </p>
          </div>
          {isSuperAdmin() && (
            <Button onClick={handleCreate} size="lg">
              <Plus className="mr-2 h-4 w-4" />
              Create Notification
            </Button>
          )}
        </div>

        {isSuperAdmin() ? (
          // Super Admins see table view with management capabilities
          <DataTable
            data={notifications}
            columns={columns}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
            pagination={{
              page,
              limit: 10,
              total,
              totalPages: Math.ceil(total / 10),
              onPageChange: setPage,
            }}
          />
        ) : (
          // Company Admins and Regular Users see the same card-based view (read-only)
          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Loading notifications...</p>
                </div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Notifications</h3>
                  <p className="text-muted-foreground">There are no active notifications at this time.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => {
                  const Icon = TYPE_ICONS[notification.type as keyof typeof TYPE_ICONS];
                  return (
                    <div
                      key={notification.id}
                      className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        {Icon && (
                          <div className={`p-2 rounded-lg ${
                            notification.type === 'error' ? 'bg-red-100' :
                            notification.type === 'warning' ? 'bg-yellow-100' :
                            notification.type === 'success' ? 'bg-green-100' :
                            notification.type === 'maintenance' ? 'bg-orange-100' :
                            'bg-blue-100'
                          }`}>
                            <Icon className={`h-5 w-5 ${
                              notification.type === 'error' ? 'text-red-600' :
                              notification.type === 'warning' ? 'text-yellow-600' :
                              notification.type === 'success' ? 'text-green-600' :
                              notification.type === 'maintenance' ? 'text-orange-600' :
                              'text-blue-600'
                            }`} />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">{notification.title}</h3>
                            <Badge className={TYPE_COLORS[notification.type] || TYPE_COLORS.info}>
                              {notification.type}
                            </Badge>
                            <Badge className={PRIORITY_COLORS[notification.priority] || PRIORITY_COLORS.normal}>
                              {notification.priority}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground mb-2">{notification.message}</p>
                          {notification.endDate && (
                            <p className="text-sm text-muted-foreground">
                              Valid until: {format(new Date(notification.endDate), 'MMM dd, yyyy')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isSuperAdmin() && (
          <>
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
          </>
        )}
      </div>
    </MainLayout>
  );
}

