'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { Dashboard, DashboardWidget } from '@/lib/types';
import { dashboardApi } from '@/lib/api/dashboard';
import toast from 'react-hot-toast';
import { Library, X, Edit } from 'lucide-react';
import { DashboardWidgetRenderer } from './dashboard-widget-renderer';
import { WidgetLibrary } from './widget-library';
import { useAuth } from '@/hooks/use-auth';

interface DashboardBuilderProps {
  dashboard: Dashboard | null;
  onSave: () => void;
}

export function DashboardBuilder({ dashboard, onSave }: DashboardBuilderProps) {
  const { user } = useAuth();
  const [isWidgetLibraryOpen, setIsWidgetLibraryOpen] = useState(false);
  const [widgets, setWidgets] = useState<DashboardWidget[]>(dashboard?.widgets || []);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [widgetToDelete, setWidgetToDelete] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (dashboard?.widgets) {
      setWidgets(dashboard.widgets);
    }
  }, [dashboard]);

  const isCompanyAdmin = user?.isCompanyAdmin || user?.isSuperAdmin;

  const handleDeleteWidgetClick = (widgetId: string) => {
    setWidgetToDelete(widgetId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!widgetToDelete) return;

    try {
      await dashboardApi.deleteWidget(widgetToDelete);
      toast.success('Widget removed successfully');
      setWidgets(widgets.filter((w) => w.id !== widgetToDelete));
      setIsDeleteDialogOpen(false);
      setWidgetToDelete(null);
      onSave();
    } catch (error: any) {
      console.error('Failed to delete widget:', error);
      toast.error(error.response?.data?.message || 'Failed to remove widget');
      setIsDeleteDialogOpen(false);
      setWidgetToDelete(null);
    }
  };

  const handleWidgetAdded = async (widget: DashboardWidget) => {
    // Refresh dashboard to get updated widgets
    if (dashboard) {
      const updated = await dashboardApi.getDashboardById(dashboard.id);
      if (updated.data) {
        setWidgets(updated.data.widgets || []);
      }
    }
    setIsWidgetLibraryOpen(false);
    onSave();
  };


  if (!dashboard) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">No dashboard selected</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{dashboard.name}</h2>
          {dashboard.description && (
            <p className="text-muted-foreground">{dashboard.description}</p>
          )}
        </div>
        {isCompanyAdmin && (
          <div className="flex gap-2">
            <Button
              variant={isEditMode ? 'default' : 'outline'}
              onClick={() => setIsEditMode(!isEditMode)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Update Widget
            </Button>
            <Button onClick={() => setIsWidgetLibraryOpen(true)}>
              <Library className="mr-2 h-4 w-4" />
              Browse & Add Widgets
            </Button>
          </div>
        )}
      </div>

      {widgets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No widgets added yet</p>
            {isCompanyAdmin && (
              <Button onClick={() => setIsWidgetLibraryOpen(true)}>
                <Library className="mr-2 h-4 w-4" />
                Browse Available Widgets
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {widgets.map((widget) => (
            <div key={widget.id} className="relative group">
              <DashboardWidgetRenderer widget={widget} />
              {isCompanyAdmin && isEditMode && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2 opacity-100"
                  onClick={() => handleDeleteWidgetClick(widget.id)}
                  title="Remove widget from dashboard"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Widget Library Dialog */}
      <Dialog open={isWidgetLibraryOpen} onOpenChange={setIsWidgetLibraryOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Browse Available Widgets</DialogTitle>
            <DialogDescription>
              Add or remove widgets from templates to customize your dashboard
            </DialogDescription>
          </DialogHeader>
          {dashboard && (
            <WidgetLibrary
              dashboardId={dashboard.id}
              existingWidgets={widgets}
              onWidgetAdd={handleWidgetAdded}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Widget Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Widget</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this widget from your dashboard? This action cannot be undone, but you can add it back later from the widget library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setWidgetToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove Widget
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

