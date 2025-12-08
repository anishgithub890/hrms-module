'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { crmAnalyticsApi, CrmDashboard, CrmDashboardWidget } from '@/lib/api/crm-analytics';
import toast from 'react-hot-toast';
import { CrmDashboardWidgetForm } from './crm-dashboard-widget-form';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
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

interface CrmDashboardWidgetsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dashboard: CrmDashboard | null;
  onSuccess: () => void;
}

export function CrmDashboardWidgetsDialog({ open, onOpenChange, dashboard, onSuccess }: CrmDashboardWidgetsDialogProps) {
  const [widgets, setWidgets] = useState<CrmDashboardWidget[]>([]);
  const [loading, setLoading] = useState(false);
  const [widgetDialogOpen, setWidgetDialogOpen] = useState(false);
  const [selectedWidget, setSelectedWidget] = useState<CrmDashboardWidget | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [widgetToDelete, setWidgetToDelete] = useState<CrmDashboardWidget | null>(null);

  useEffect(() => {
    if (open && dashboard) {
      fetchWidgets();
    }
  }, [open, dashboard]);

  const fetchWidgets = async () => {
    if (!dashboard) return;
    setLoading(true);
    try {
      const response = await crmAnalyticsApi.getCrmDashboardWidgets(dashboard.id);
      setWidgets(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch widgets');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedWidget(null);
    setWidgetDialogOpen(true);
  };

  const handleEdit = (widget: CrmDashboardWidget) => {
    setSelectedWidget(widget);
    setWidgetDialogOpen(true);
  };

  const handleDelete = (widget: CrmDashboardWidget) => {
    setWidgetToDelete(widget);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!widgetToDelete) return;
    try {
      await crmAnalyticsApi.deleteCrmDashboardWidget(widgetToDelete.id);
      toast.success('Widget deleted successfully');
      setDeleteDialogOpen(false);
      setWidgetToDelete(null);
      fetchWidgets();
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete widget');
    }
  };

  if (!dashboard) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Widgets: {dashboard.name}</DialogTitle>
            <DialogDescription>
              Create and manage widgets for this dashboard
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Widget
              </Button>
            </div>

            {loading ? (
              <div className="text-center py-8">Loading widgets...</div>
            ) : widgets.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No widgets yet. Create your first widget.
              </div>
            ) : (
              <div className="space-y-2">
                {widgets.map((widget) => (
                  <div
                    key={widget.id}
                    className="flex items-center gap-4 p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{widget.title}</span>
                        <Badge variant="outline">{widget.type}</Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(widget)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(widget)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={widgetDialogOpen} onOpenChange={setWidgetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedWidget ? 'Edit Widget' : 'Create Widget'}
            </DialogTitle>
            <DialogDescription>
              {selectedWidget ? 'Update the widget' : 'Create a new widget for this dashboard'}
            </DialogDescription>
          </DialogHeader>
          <CrmDashboardWidgetForm
            dashboardId={dashboard.id}
            widget={selectedWidget}
            onSuccess={() => {
              setWidgetDialogOpen(false);
              setSelectedWidget(null);
              fetchWidgets();
              onSuccess();
            }}
            onCancel={() => {
              setWidgetDialogOpen(false);
              setSelectedWidget(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Widget</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{widgetToDelete?.title}"? This action cannot be undone.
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
    </>
  );
}

