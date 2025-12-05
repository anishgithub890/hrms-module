'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Phone, Mail, Calendar, CheckSquare, FileText, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { crmApi } from '@/lib/api/crm';
import { Activity } from '@/lib/types';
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
import { ActivityForm } from '@/components/crm/activity-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';

const TYPE_ICONS: Record<string, any> = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  task: CheckSquare,
  note: FileText,
};

const TYPE_COLORS: Record<string, string> = {
  call: 'bg-blue-100 text-blue-800',
  email: 'bg-green-100 text-green-800',
  meeting: 'bg-purple-100 text-purple-800',
  task: 'bg-orange-100 text-orange-800',
  note: 'bg-gray-100 text-gray-800',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
};

export default function ActivitiesPage() {
  const { user } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list');

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
        search,
      };
      if (filterType) params.type = filterType;
      if (filterStatus) params.status = filterStatus;

      const response = await crmApi.getActivities(params);
      setActivities(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch activities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [page, search, filterType, filterStatus]);

  // Subscribe to real-time activity updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('activity.created', (event) => {
      if (event.companyId === user?.companyId) {
        setActivities((prev) => {
          if (prev.find((a) => a.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New activity created');
      }
    });

    const unsubscribeUpdated = subscribe('activity.updated', (event) => {
      if (event.companyId === user?.companyId) {
        setActivities((prev) =>
          prev.map((a) => (a.id === event.entityId ? event.data : a))
        );
        if (selectedActivity?.id === event.entityId) {
          setSelectedActivity(event.data);
        }
      }
    });

    const unsubscribeCompleted = subscribe('activity.completed', (event) => {
      if (event.companyId === user?.companyId) {
        setActivities((prev) =>
          prev.map((a) => (a.id === event.entityId ? event.data : a))
        );
        toast.success('Activity completed');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeCompleted();
    };
  }, [isConnected, subscribe, user?.companyId, selectedActivity]);

  const handleDeleteClick = (activity: Activity) => {
    setActivityToDelete(activity);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!activityToDelete) return;

    try {
      await crmApi.deleteActivity(activityToDelete.id);
      toast.success('Activity deleted successfully');
      setDeleteDialogOpen(false);
      setActivityToDelete(null);
      fetchActivities();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete activity');
    }
  };

  const handleEdit = (activity: Activity) => {
    setSelectedActivity(activity);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedActivity(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedActivity(null);
    fetchActivities();
  };

  const handleComplete = async (activity: Activity) => {
    try {
      await crmApi.updateActivity(activity.id, { status: 'completed', completedAt: new Date().toISOString() });
      toast.success('Activity marked as completed');
      fetchActivities();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to complete activity');
    }
  };

  const columns = [
    {
      key: 'type',
      header: 'Type',
      render: (row: Activity) => {
        const Icon = TYPE_ICONS[row.type] || FileText;
        return (
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${TYPE_COLORS[row.type] || 'bg-gray-100'}`}>
              <Icon className="h-4 w-4" />
            </div>
            <span className="capitalize">{row.type}</span>
          </div>
        );
      },
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (row: Activity) => (
        <div>
          <div className="font-medium">{row.subject}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground truncate max-w-md">
              {row.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'related',
      header: 'Related To',
      render: (row: Activity) => {
        if (row.deal) return <span className="text-sm">Deal: {row.deal.title}</span>;
        if (row.contact) return <span className="text-sm">Contact: {row.contact.firstName} {row.contact.lastName}</span>;
        if (row.account) return <span className="text-sm">Account: {row.account.name}</span>;
        if (row.lead) return <span className="text-sm">Lead: {row.lead.firstName} {row.lead.lastName}</span>;
        return '-';
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Activity) => {
        const statusConfig = {
          pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800' },
          completed: { icon: CheckCircle2, color: 'bg-green-100 text-green-800' },
          cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800' },
        };
        const config = statusConfig[row.status] || statusConfig.pending;
        const Icon = config.icon;
        return (
          <Badge className={config.color}>
            <Icon className="h-3 w-3 mr-1" />
            {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
          </Badge>
        );
      },
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row: Activity) => (
        row.priority ? (
          <Badge className={PRIORITY_COLORS[row.priority] || 'bg-gray-100'}>
            {row.priority.charAt(0).toUpperCase() + row.priority.slice(1)}
          </Badge>
        ) : '-'
      ),
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (row: Activity) => (
        row.dueDate ? (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{format(new Date(row.dueDate), 'MMM dd, yyyy')}</span>
          </div>
        ) : '-'
      ),
    },
    {
      key: 'user',
      header: 'Created By',
      render: (row: Activity) => (
        row.user ? (
          <span className="text-sm">{row.user.firstName} {row.user.lastName}</span>
        ) : '-'
      ),
    },
  ];

  const pendingActivities = activities.filter(a => a.status === 'pending');
  const completedActivities = activities.filter(a => a.status === 'completed');
  const overdueActivities = activities.filter(a => {
    if (!a.dueDate || a.status === 'completed') return false;
    return new Date(a.dueDate) < new Date();
  });

  return (
    <PermissionGuard requiredPermissions={['crm:activities:view', 'crm:activities:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Activities</h1>
            <p className="text-muted-foreground mt-1">
              Track calls, emails, meetings, tasks, and notes
            </p>
          </div>
          <Button onClick={handleCreate} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Add Activity
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">All activities</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingActivities.length}</div>
              <p className="text-xs text-muted-foreground">Awaiting completion</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedActivities.length}</div>
              <p className="text-xs text-muted-foreground">Finished activities</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overdueActivities.length}</div>
              <p className="text-xs text-muted-foreground">Past due date</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <CardTitle>All Activities</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-xs text-muted-foreground">
                      {isConnected ? 'Live' : 'Offline'}
                    </span>
                  </div>
                </div>
                <CardDescription>Your activity timeline</CardDescription>
              </div>
              <div className="flex gap-2">
                <Select value={filterType || 'all'} onValueChange={(value) => setFilterType(value === 'all' ? '' : value)}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="call">Call</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="task">Task</SelectItem>
                    <SelectItem value="note">Note</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus || 'all'} onValueChange={(value) => setFilterStatus(value === 'all' ? '' : value)}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <DataTable
                data={activities}
                columns={columns}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
                onSearch={setSearch}
                searchPlaceholder="Search activities by subject or description..."
                pagination={{
                  page,
                  limit: 10,
                  total,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </div>
          </CardContent>
        </Card>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the activity
                {activityToDelete && ` "${activityToDelete.subject}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setActivityToDelete(null)}>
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
              <DialogTitle>{selectedActivity ? 'Edit Activity' : 'Create New Activity'}</DialogTitle>
              <DialogDescription>
                {selectedActivity ? 'Update activity information' : 'Add a new activity to track'}
              </DialogDescription>
            </DialogHeader>
            <ActivityForm activity={selectedActivity} onSuccess={handleDialogClose} />
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

