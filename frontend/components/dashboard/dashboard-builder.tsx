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
import { Library, X, Edit, GripVertical } from 'lucide-react';
import { DashboardWidgetRenderer } from './dashboard-widget-renderer';
import { WidgetLibrary } from './widget-library';
import { useAuth } from '@/hooks/use-auth';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface DashboardBuilderProps {
  dashboard: Dashboard | null;
  onSave: () => void;
}

// Sortable Widget Item Component
function SortableWidgetItem({
  widget,
  isEditMode,
  isCompanyAdmin,
  onDeleteClick,
}: {
  widget: DashboardWidget;
  isEditMode: boolean;
  isCompanyAdmin: boolean;
  onDeleteClick: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <DashboardWidgetRenderer widget={widget} />
      {isCompanyAdmin && isEditMode && (
        <>
          <div
            {...attributes}
            {...listeners}
            className="absolute top-2 left-2 cursor-grab active:cursor-grabbing bg-background/80 hover:bg-background border rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity z-20"
            title="Drag to reorder"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <Button
            variant="destructive"
            size="sm"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20"
            onClick={() => onDeleteClick(widget.id)}
            title="Remove widget from dashboard"
          >
            <X className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}

export function DashboardBuilder({ dashboard, onSave }: DashboardBuilderProps) {
  const { user } = useAuth();
  const [isWidgetLibraryOpen, setIsWidgetLibraryOpen] = useState(false);
  const [widgets, setWidgets] = useState<DashboardWidget[]>(dashboard?.widgets || []);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [widgetToDelete, setWidgetToDelete] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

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

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id || !dashboard) {
      return;
    }

    const oldIndex = widgets.findIndex((w) => w.id === active.id);
    const newIndex = widgets.findIndex((w) => w.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    // Update local state immediately for responsive UI
    const newWidgets = arrayMove(widgets, oldIndex, newIndex);
    setWidgets(newWidgets);

    // Save new order to backend
    try {
      setIsSaving(true);
      const widgetsToUpdate = newWidgets.map((widget, index) => ({
        id: widget.id,
        position: {
          ...(widget.position || {}),
          order: index, // Ensure order is set
        },
        size: widget.size,
      }));

      const response = await dashboardApi.updateWidgetLayout(dashboard.id, widgetsToUpdate);
      
      // Update local state with the response from server to ensure consistency
      if (response.data?.widgets) {
        setWidgets(response.data.widgets);
      }
      
      toast.success('Widget order saved successfully');
      onSave();
    } catch (error: any) {
      console.error('Failed to update widget order:', error);
      toast.error(error.response?.data?.message || 'Failed to update widget order');
      // Revert to original order on error
      if (dashboard?.widgets) {
        setWidgets(dashboard.widgets);
      }
    } finally {
      setIsSaving(false);
    }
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
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={widgets.map((w) => w.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {widgets.map((widget) => (
                <SortableWidgetItem
                  key={widget.id}
                  widget={widget}
                  isEditMode={isEditMode}
                  isCompanyAdmin={!!isCompanyAdmin}
                  onDeleteClick={handleDeleteWidgetClick}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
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

