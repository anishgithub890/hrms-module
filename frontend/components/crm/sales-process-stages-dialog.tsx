'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, GripVertical } from 'lucide-react';
import { salesProcessApi, SalesProcess, SalesProcessStage } from '@/lib/api/sales-process';
import toast from 'react-hot-toast';
import { SalesProcessStageForm } from './sales-process-stage-form';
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

interface SalesProcessStagesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  process: SalesProcess | null;
  onSuccess: () => void;
}

export function SalesProcessStagesDialog({ open, onOpenChange, process, onSuccess }: SalesProcessStagesDialogProps) {
  const [stages, setStages] = useState<SalesProcessStage[]>([]);
  const [loading, setLoading] = useState(false);
  const [stageDialogOpen, setStageDialogOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState<SalesProcessStage | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [stageToDelete, setStageToDelete] = useState<SalesProcessStage | null>(null);

  useEffect(() => {
    if (open && process) {
      fetchStages();
    }
  }, [open, process]);

  const fetchStages = async () => {
    if (!process) return;
    setLoading(true);
    try {
      const response = await salesProcessApi.getSalesProcessStages(process.id);
      setStages(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch stages');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedStage(null);
    setStageDialogOpen(true);
  };

  const handleEdit = (stage: SalesProcessStage) => {
    setSelectedStage(stage);
    setStageDialogOpen(true);
  };

  const handleDelete = (stage: SalesProcessStage) => {
    setStageToDelete(stage);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!stageToDelete) return;
    try {
      await salesProcessApi.deleteSalesProcessStage(stageToDelete.id);
      toast.success('Stage deleted successfully');
      setDeleteDialogOpen(false);
      setStageToDelete(null);
      fetchStages();
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete stage');
    }
  };

  if (!process) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Stages: {process.name}</DialogTitle>
            <DialogDescription>
              Create and manage stages for this sales process
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New Stage
              </Button>
            </div>

            {loading ? (
              <div className="text-center py-8">Loading stages...</div>
            ) : stages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No stages yet. Create your first stage.
              </div>
            ) : (
              <div className="space-y-2">
                {stages.map((stage, index) => (
                  <div
                    key={stage.id}
                    className="flex items-center gap-4 p-4 border rounded-lg"
                  >
                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{stage.name}</span>
                        {stage.isRequired && <Badge variant="outline">Required</Badge>}
                        {stage.probability !== undefined && (
                          <Badge variant="outline">{stage.probability}%</Badge>
                        )}
                      </div>
                      {stage.description && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {stage.description}
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Order: {stage.order}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(stage)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(stage)}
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

      <Dialog open={stageDialogOpen} onOpenChange={setStageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedStage ? 'Edit Stage' : 'Create Stage'}
            </DialogTitle>
            <DialogDescription>
              {selectedStage ? 'Update the stage' : 'Create a new stage for this process'}
            </DialogDescription>
          </DialogHeader>
          <SalesProcessStageForm
            processId={process.id}
            stage={selectedStage}
            onSuccess={() => {
              setStageDialogOpen(false);
              setSelectedStage(null);
              fetchStages();
              onSuccess();
            }}
            onCancel={() => {
              setStageDialogOpen(false);
              setSelectedStage(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Stage</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{stageToDelete?.name}"? This action cannot be undone.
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

