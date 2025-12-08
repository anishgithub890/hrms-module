'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Settings, BarChart3, LayoutDashboard, LayoutGrid } from 'lucide-react';
import { crmAnalyticsApi, CrmReport, CrmDashboard, CrmDashboardWidget } from '@/lib/api/crm-analytics';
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
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CrmReportForm } from '@/components/crm/crm-report-form';
import { CrmDashboardForm } from '@/components/crm/crm-dashboard-form';
import { CrmDashboardWidgetsDialog } from '@/components/crm/crm-dashboard-widgets-dialog';

export default function CRMAnalyticsPage() {
  const { subscribe, isConnected } = useRealtime();
  const [activeTab, setActiveTab] = useState<'reports' | 'dashboards'>('reports');
  const [reports, setReports] = useState<CrmReport[]>([]);
  const [dashboards, setDashboards] = useState<CrmDashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<CrmReport | null>(null);
  const [selectedDashboard, setSelectedDashboard] = useState<CrmDashboard | null>(null);
  const [widgetsDialogOpen, setWidgetsDialogOpen] = useState(false);
  const [dashboardForWidgets, setDashboardForWidgets] = useState<CrmDashboard | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'report' | 'dashboard'; id: string; name: string } | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const response = await crmAnalyticsApi.getCrmReports({
        page,
        limit: 10,
        search: search || undefined,
      });
      setReports(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchDashboards = useCallback(async () => {
    setLoading(true);
    try {
      const response = await crmAnalyticsApi.getCrmDashboards({
        page,
        limit: 10,
        search: search || undefined,
      });
      setDashboards(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch dashboards');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    if (activeTab === 'reports') {
      fetchReports();
    } else {
      fetchDashboards();
    }
  }, [activeTab, fetchReports, fetchDashboards]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeReportCreated = subscribe('crm_report.created', () => {
      if (activeTab === 'reports') fetchReports();
    });
    const unsubscribeReportUpdated = subscribe('crm_report.updated', () => {
      if (activeTab === 'reports') fetchReports();
    });
    const unsubscribeReportDeleted = subscribe('crm_report.deleted', () => {
      if (activeTab === 'reports') fetchReports();
    });

    const unsubscribeDashboardCreated = subscribe('crm_dashboard.created', () => {
      if (activeTab === 'dashboards') fetchDashboards();
    });
    const unsubscribeDashboardUpdated = subscribe('crm_dashboard.updated', () => {
      if (activeTab === 'dashboards') fetchDashboards();
    });
    const unsubscribeDashboardDeleted = subscribe('crm_dashboard.deleted', () => {
      if (activeTab === 'dashboards') fetchDashboards();
    });

    return () => {
      unsubscribeReportCreated();
      unsubscribeReportUpdated();
      unsubscribeReportDeleted();
      unsubscribeDashboardCreated();
      unsubscribeDashboardUpdated();
      unsubscribeDashboardDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchReports, fetchDashboards]);

  const handleCreate = () => {
    if (activeTab === 'reports') {
      setSelectedReport(null);
    } else {
      setSelectedDashboard(null);
    }
    setIsDialogOpen(true);
  };

  const handleEditReport = (report: CrmReport) => {
    setSelectedReport(report);
    setIsDialogOpen(true);
  };

  const handleEditDashboard = (dashboard: CrmDashboard) => {
    setSelectedDashboard(dashboard);
    setIsDialogOpen(true);
  };

  const handleManageWidgets = (dashboard: CrmDashboard) => {
    setDashboardForWidgets(dashboard);
    setWidgetsDialogOpen(true);
  };

  const handleDelete = (type: 'report' | 'dashboard', id: string, name: string) => {
    setItemToDelete({ type, id, name });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'report') {
        await crmAnalyticsApi.deleteCrmReport(itemToDelete.id);
      } else {
        await crmAnalyticsApi.deleteCrmDashboard(itemToDelete.id);
      }
      toast.success(`${itemToDelete.type === 'report' ? 'Report' : 'Dashboard'} deleted successfully`);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
      if (activeTab === 'reports') {
        fetchReports();
      } else {
        fetchDashboards();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to delete ${itemToDelete.type}`);
    }
  };

  const reportColumns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: CrmReport) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground">{row.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: CrmReport) => (
        <Badge variant="outline">{row.type}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: CrmReport) => (
        row.isPublic ? (
          <Badge className="bg-blue-500">Public</Badge>
        ) : (
          <Badge className="bg-gray-500">Private</Badge>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: CrmReport) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:analytics:update']}>
              <DropdownMenuItem onClick={() => handleEditReport(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:analytics:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('report', row.id, row.name)}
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

  const dashboardColumns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: CrmDashboard) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground">{row.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: CrmDashboard) => (
        <div className="flex gap-2">
          {row.isDefault && <Badge variant="outline">Default</Badge>}
          {row.isPublic ? (
            <Badge className="bg-blue-500">Public</Badge>
          ) : (
            <Badge className="bg-gray-500">Private</Badge>
          )}
        </div>
      ),
    },
    {
      key: 'widgets',
      header: 'Widgets',
      render: (row: CrmDashboard) => (
        <span className="text-sm text-muted-foreground">
          {row.widgets?.length || 0} widget{row.widgets?.length !== 1 ? 's' : ''}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: CrmDashboard) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:analytics:update']}>
              <DropdownMenuItem onClick={() => handleEditDashboard(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:analytics:update']}>
              <DropdownMenuItem onClick={() => handleManageWidgets(row)}>
                <LayoutGrid className="h-4 w-4 mr-2" />
                Manage Widgets
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:analytics:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('dashboard', row.id, row.name)}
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
      <PermissionGuard requiredPermissions={['crm:analytics:view']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">CRM Analytics</h1>
              <p className="text-muted-foreground">Manage reports, dashboards, and widgets</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:analytics:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New {activeTab === 'reports' ? 'Report' : 'Dashboard'}
              </Button>
            </PermissionGuard>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'reports' | 'dashboards')}>
            <TabsList>
              <TabsTrigger value="reports">
                <BarChart3 className="h-4 w-4 mr-2" />
                Reports
              </TabsTrigger>
              <TabsTrigger value="dashboards">
                <LayoutDashboard className="h-4 w-4 mr-2" />
                Dashboards
              </TabsTrigger>
            </TabsList>

            <TabsContent value="reports" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search reports..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={reportColumns}
                data={reports}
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

            <TabsContent value="dashboards" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search dashboards..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={dashboardColumns}
                data={dashboards}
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
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {activeTab === 'reports'
                    ? (selectedReport ? 'Edit Report' : 'Create Report')
                    : (selectedDashboard ? 'Edit Dashboard' : 'Create Dashboard')}
                </DialogTitle>
                <DialogDescription>
                  {activeTab === 'reports'
                    ? (selectedReport ? 'Update the report' : 'Create a new report')
                    : (selectedDashboard ? 'Update the dashboard' : 'Create a new dashboard')}
                </DialogDescription>
              </DialogHeader>
              {activeTab === 'reports' ? (
                <CrmReportForm
                  report={selectedReport}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedReport(null);
                    fetchReports();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedReport(null);
                  }}
                />
              ) : (
                <CrmDashboardForm
                  dashboard={selectedDashboard}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedDashboard(null);
                    fetchDashboards();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedDashboard(null);
                  }}
                />
              )}
            </DialogContent>
          </Dialog>

          <CrmDashboardWidgetsDialog
            open={widgetsDialogOpen}
            onOpenChange={setWidgetsDialogOpen}
            dashboard={dashboardForWidgets}
            onSuccess={() => {
              fetchDashboards();
            }}
          />

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {itemToDelete?.type === 'report' ? 'Report' : 'Dashboard'}</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{itemToDelete?.name}"? This action cannot be undone.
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

