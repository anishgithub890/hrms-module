'use client';

import { LeadFollowup } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { LeadFollowupForm } from './lead-followup-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { crmApi } from '@/lib/api/crm';
import toast from 'react-hot-toast';

interface LeadFollowupListProps {
  leadId: string;
  followups: LeadFollowup[];
  onUpdate: () => void;
  isCompleted?: boolean; // If true, disable adding new followups
}

export function LeadFollowupList({ leadId, followups, onUpdate, isCompleted = false }: LeadFollowupListProps) {
  const [editingFollowup, setEditingFollowup] = useState<LeadFollowup | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this follow-up?')) {
      return;
    }

    try {
      setIsDeleting(id);
      await crmApi.deleteFollowup(id);
      toast.success('Follow-up deleted successfully');
      onUpdate();
    } catch (error: any) {
      console.error('Error deleting follow-up:', error);
      toast.error(error?.response?.data?.message || 'Failed to delete follow-up');
    } finally {
      setIsDeleting(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'waiting-response':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'on-hold':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'missed':
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'call':
        return 'bg-purple-100 text-purple-800';
      case 'email':
        return 'bg-blue-100 text-blue-800';
      case 'meeting':
        return 'bg-orange-100 text-orange-800';
      case 'note':
        return 'bg-yellow-100 text-yellow-800';
      case 'task':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Follow-ups ({followups.length})</h3>
        {isCompleted ? (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Completed
            </Badge>
            <span className="text-sm text-muted-foreground">View only</span>
          </div>
        ) : (
          <Button
            size="sm"
            onClick={() => {
              setEditingFollowup(null);
              setIsFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Follow-up
          </Button>
        )}
      </div>

      {followups.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>No follow-ups yet. Create one to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {followups.map((followup) => (
            <div
              key={followup.id}
              className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={getTypeColor(followup.type)}>
                      {followup.type}
                    </Badge>
                    <Badge className={`${getStatusColor(followup.status)} font-medium`}>
                      {followup.status
                        .split('-')
                        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                        .join(' ')}
                    </Badge>
                    {followup.outcome && (
                      <Badge variant="outline">{followup.outcome}</Badge>
                    )}
                  </div>

                  {followup.subject && (
                    <h4 className="font-medium mb-1">{followup.subject}</h4>
                  )}

                  {followup.description && (
                    <p className="text-sm text-gray-600 mb-2">{followup.description}</p>
                  )}

                  <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                    {followup.scheduledAt && (
                      <span>
                        Scheduled: {format(new Date(followup.scheduledAt), 'MMM dd, yyyy HH:mm')}
                      </span>
                    )}
                    {followup.completedAt && (
                      <span>
                        Completed: {format(new Date(followup.completedAt), 'MMM dd, yyyy HH:mm')}
                      </span>
                    )}
                    <span>
                      Created: {format(new Date(followup.createdAt), 'MMM dd, yyyy')}
                    </span>
                    {followup.createdBy && (
                      <span>By: {followup.createdBy.firstName} {followup.createdBy.lastName}</span>
                    )}
                  </div>

                  {followup.nextAction && (
                    <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                      <strong>Next Action:</strong> {followup.nextAction}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingFollowup(followup);
                      setIsFormOpen(true);
                    }}
                    disabled={isCompleted}
                    title={isCompleted ? 'Cannot edit completed follow-ups' : 'Edit follow-up'}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(followup.id)}
                    disabled={isCompleted || isDeleting === followup.id}
                    title={isCompleted ? 'Cannot delete completed follow-ups' : 'Delete follow-up'}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingFollowup ? 'Edit Follow-up' : 'Create Follow-up'}
            </DialogTitle>
          </DialogHeader>
          <LeadFollowupForm
            leadId={leadId}
            followup={editingFollowup}
            onSuccess={() => {
              setIsFormOpen(false);
              setEditingFollowup(null);
              onUpdate();
            }}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingFollowup(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

