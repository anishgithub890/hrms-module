'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { EmployeeJourney } from '@/lib/types';
import { employeeJourneyApi } from '@/lib/api/employee-journey';
import toast from 'react-hot-toast';

const journeyFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be less than 255 characters'),
  description: z.string().optional().or(z.literal('')),
  trigger: z.string().min(1, 'Trigger is required'),
  isActive: z.boolean(),
});

type JourneyFormValues = z.infer<typeof journeyFormSchema>;

interface EmployeeJourneyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  journey?: EmployeeJourney | null;
  onSuccess?: () => void;
}

export function EmployeeJourneyForm({
  open,
  onOpenChange,
  journey,
  onSuccess,
}: EmployeeJourneyFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<JourneyFormValues>({
    resolver: zodResolver(journeyFormSchema),
    defaultValues: {
      name: journey?.name || '',
      description: journey?.description || '',
      trigger: journey?.trigger || 'manual',
      isActive: journey?.isActive ?? true,
    },
  });

  // Reset form when journey changes or dialog opens
  useEffect(() => {
    if (open) {
      if (journey) {
        form.reset({
          name: journey.name || '',
          description: journey.description || '',
          trigger: journey.trigger || 'manual',
          isActive: journey.isActive ?? true,
        });
      } else {
        form.reset({
          name: '',
          description: '',
          trigger: 'manual',
          isActive: true,
        });
      }
    }
  }, [journey, open, form]);

  const onSubmit = async (data: JourneyFormValues) => {
    setLoading(true);
    try {
      if (journey) {
        await employeeJourneyApi.updateJourney(journey.id, data);
        toast.success('Employee journey updated successfully');
      } else {
        await employeeJourneyApi.createJourney(data);
        toast.success('Employee journey created successfully');
      }
      onOpenChange(false);
      form.reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save employee journey');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{journey ? 'Edit Employee Journey' : 'Create Employee Journey'}</DialogTitle>
          <DialogDescription>
            {journey
              ? 'Update the employee journey template details.'
              : 'Create a new employee journey template to guide employees through structured processes.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., New Hire Onboarding" {...field} />
                  </FormControl>
                  <FormDescription>
                    A descriptive name for this employee journey template.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the purpose and steps of this journey..."
                      className="resize-none"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Optional description explaining what this journey covers.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="trigger"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trigger *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a trigger" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="hire">Hire</SelectItem>
                      <SelectItem value="promotion">Promotion</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                      <SelectItem value="role_change">Role Change</SelectItem>
                      <SelectItem value="department_change">Department Change</SelectItem>
                      <SelectItem value="anniversary">Anniversary</SelectItem>
                      <SelectItem value="performance_review">Performance Review</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    The event that triggers this journey to start automatically.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Active</FormLabel>
                    <FormDescription>
                      Only active journeys can be assigned to employees.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : journey ? 'Update Journey' : 'Create Journey'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

