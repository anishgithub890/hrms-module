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
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const notificationSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  type: z.enum(['info', 'success', 'warning', 'error']).optional(),
  category: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
  isGlobal: z.boolean().optional(),
  targetCompanyId: z.string().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
});

type NotificationFormData = z.infer<typeof notificationSchema>;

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

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<NotificationFormData>({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      type: 'info',
      priority: 'normal',
      isGlobal: false,
    },
  });

  const isGlobal = watch('isGlobal');

  useEffect(() => {
    fetchNotifications();
    fetchCompanies();
  }, [page, search]);

  useEffect(() => {
    if (selectedNotification) {
      reset({
        title: selectedNotification.title,
        message: selectedNotification.message,
        type: selectedNotification.type as 'info' | 'success' | 'warning' | 'error',
        category: selectedNotification.category,
        priority: selectedNotification.priority as 'low' | 'normal' | 'high' | 'urgent',
        isGlobal: selectedNotification.isGlobal,
        targetCompanyId: selectedNotification.targetCompanyId || '',
        startDate: selectedNotification.startDate
          ? formatDateToLocalString(new Date(selectedNotification.startDate))
          : '',
        endDate: selectedNotification.endDate
          ? formatDateToLocalString(new Date(selectedNotification.endDate))
          : '',
      });
    } else {
      reset({
        title: '',
        message: '',
        type: 'info',
        category: '',
        priority: 'normal',
        isGlobal: false,
        targetCompanyId: '',
        startDate: '',
        endDate: '',
      });
    }
  }, [selectedNotification, reset]);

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

  const onSubmit = async (data: NotificationFormData) => {
    try {
      const submitData: any = {
        ...data,
        targetCompanyId: data.isGlobal || !data.targetCompanyId ? undefined : data.targetCompanyId,
        startDate: data.startDate || undefined,
        endDate: data.endDate || undefined,
      };

      if (selectedNotification) {
        await notificationApi.updateNotification(selectedNotification.id, submitData);
        toast.success('Notification updated successfully');
      } else {
        await notificationApi.createNotification(submitData);
        toast.success('Notification created successfully');
      }
      setIsDialogOpen(false);
      setSelectedNotification(null);
      fetchNotifications();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save notification');
    }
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
      render: (row: Notification) => (
        row.isGlobal ? (
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <Badge variant="default">Global</Badge>
          </div>
        ) : (
          row.company ? (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{row.company.name}</span>
            </div>
          ) : (
            <span className="text-muted-foreground text-sm">-</span>
          )
        )
      ),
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
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input id="title" {...register('title')} />
                {errors.title && (
                  <p className="text-sm text-destructive">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  {...register('message')}
                  rows={4}
                  placeholder="Enter notification message..."
                />
                {errors.message && (
                  <p className="text-sm text-destructive">{errors.message.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={watch('type')}
                    onValueChange={(value) => setValue('type', value as 'info' | 'success' | 'warning' | 'error')}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={watch('priority')}
                    onValueChange={(value) => setValue('priority', value as 'low' | 'normal' | 'high' | 'urgent')}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" {...register('category')} placeholder="e.g., system, maintenance, update" />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isGlobal"
                  checked={watch('isGlobal') || false}
                  onCheckedChange={(checked: boolean) => setValue('isGlobal', checked)}
                />
                <Label htmlFor="isGlobal">Global Notification (All Companies)</Label>
              </div>

              {!isGlobal && (
                <div className="space-y-2">
                  <Label htmlFor="targetCompanyId">Target Company</Label>
                  <Select
                    value={watch('targetCompanyId') || ''}
                    onValueChange={(value) => setValue('targetCompanyId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date (Optional)</Label>
                  <Input id="startDate" type="date" {...register('startDate')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date (Optional)</Label>
                  <Input id="endDate" type="date" {...register('endDate')} />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedNotification ? 'Update Notification' : 'Create Notification'}
                </Button>
              </div>
            </form>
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

