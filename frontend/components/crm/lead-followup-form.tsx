'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { crmApi } from '@/lib/api/crm';
import { LeadFollowup } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState } from 'react';

const followupSchema = z.object({
  type: z.string().min(1, 'Type is required'),
  status: z.string().min(1, 'Status is required'),
  subject: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  scheduledAt: z.string().optional().or(z.literal('')),
  completedAt: z.string().optional().or(z.literal('')),
  outcome: z.string().optional().or(z.literal('')),
  nextAction: z.string().optional().or(z.literal('')),
});

type FollowupFormData = z.infer<typeof followupSchema>;

interface LeadFollowupFormProps {
  leadId: string;
  followup?: LeadFollowup | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function LeadFollowupForm({ leadId, followup, onSuccess, onCancel }: LeadFollowupFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FollowupFormData>({
    resolver: zodResolver(followupSchema),
    defaultValues: {
      type: followup?.type || 'call',
      status: followup?.status || 'scheduled',
      subject: followup?.subject || '',
      description: followup?.description || '',
      scheduledAt: followup?.scheduledAt || '',
      completedAt: followup?.completedAt || '',
      outcome: followup?.outcome || undefined,
      nextAction: followup?.nextAction || '',
    },
  });

  const onSubmit = async (data: FollowupFormData) => {
    try {
      setIsLoading(true);

      // Clean up data - remove empty strings and 'none' values
      const cleanData: any = {};
      Object.keys(data).forEach((key) => {
        const value = data[key as keyof FollowupFormData];
        if (value !== '' && value !== null && value !== undefined && value !== 'none') {
          cleanData[key] = value;
        }
      });

      if (followup) {
        await crmApi.updateFollowup(followup.id, cleanData);
        toast.success('Follow-up updated successfully');
      } else {
        await crmApi.createLeadFollowup(leadId, cleanData);
        toast.success('Follow-up created successfully');
      }

      onSuccess();
    } catch (error: any) {
      console.error('Error saving follow-up:', error);
      toast.error(error?.response?.data?.message || 'Failed to save follow-up');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type *</Label>
          <Select
            value={watch('type')}
            onValueChange={(value) => setValue('type', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="call">Call</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="meeting">Meeting</SelectItem>
              <SelectItem value="note">Note</SelectItem>
              <SelectItem value="task">Task</SelectItem>
            </SelectContent>
          </Select>
          {errors.type && <p className="text-sm text-red-500">{errors.type.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select
            value={watch('status')}
            onValueChange={(value) => setValue('status', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="waiting-response">Waiting Response</SelectItem>
              <SelectItem value="on-hold">On Hold</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="missed">Missed</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-red-500">{errors.status.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="subject">Subject</Label>
        <Input
          id="subject"
          {...register('subject')}
          placeholder="Follow-up subject"
        />
        {errors.subject && <p className="text-sm text-red-500">{errors.subject.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...register('description')}
          placeholder="Follow-up description"
          rows={4}
        />
        {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="scheduledAt">Scheduled At</Label>
          <DatePicker
            value={watch('scheduledAt') ? new Date(watch('scheduledAt')!) : undefined}
            onChange={(date) => setValue('scheduledAt', date ? date.toISOString() : '')}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="completedAt">Completed At</Label>
          <DatePicker
            value={watch('completedAt') ? new Date(watch('completedAt')!) : undefined}
            onChange={(date) => setValue('completedAt', date ? date.toISOString() : '')}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="outcome">Outcome</Label>
        <Select
          value={watch('outcome') || 'none'}
          onValueChange={(value) => setValue('outcome', value === 'none' ? '' : value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select outcome (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="positive">Positive</SelectItem>
            <SelectItem value="negative">Negative</SelectItem>
            <SelectItem value="neutral">Neutral</SelectItem>
            <SelectItem value="no_answer">No Answer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="nextAction">Next Action</Label>
        <Textarea
          id="nextAction"
          {...register('nextAction')}
          placeholder="What to do next"
          rows={3}
        />
      </div>

      <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4 border-t">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
          {isLoading ? 'Saving...' : followup ? 'Update Follow-up' : 'Create Follow-up'}
        </Button>
      </div>
    </form>
  );
}

