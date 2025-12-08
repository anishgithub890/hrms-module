'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { PerformanceCycle, performanceGoalsApi } from '@/lib/api/performance-goals';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const performanceCycleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  status: z.string().optional(),
  type: z.string().optional(),
});

type PerformanceCycleFormData = z.infer<typeof performanceCycleSchema>;

interface PerformanceCycleFormProps {
  cycle?: PerformanceCycle | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function PerformanceCycleForm({
  cycle,
  open,
  onOpenChange,
  onSuccess,
}: PerformanceCycleFormProps) {
  const [loading, setLoading] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<PerformanceCycleFormData>({
    resolver: zodResolver(performanceCycleSchema),
    defaultValues: {
      name: cycle?.name || '',
      description: cycle?.description || '',
      startDate: cycle?.startDate ? formatDateToLocalString(new Date(cycle.startDate)) : formatDateToLocalString(new Date()),
      endDate: cycle?.endDate ? formatDateToLocalString(new Date(cycle.endDate)) : formatDateToLocalString(new Date()),
      status: cycle?.status || 'draft',
      type: cycle?.type || 'annual',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: cycle?.name || '',
        description: cycle?.description || '',
        startDate: cycle?.startDate ? formatDateToLocalString(new Date(cycle.startDate)) : formatDateToLocalString(new Date()),
        endDate: cycle?.endDate ? formatDateToLocalString(new Date(cycle.endDate)) : formatDateToLocalString(new Date()),
        status: cycle?.status || 'draft',
        type: cycle?.type || 'annual',
      });
    }
  }, [open, cycle, reset]);

  const onSubmit = async (data: PerformanceCycleFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: parseLocalDateString(data.endDate).toISOString(),
      };

      if (cycle) {
        await performanceGoalsApi.updatePerformanceCycle(cycle.id, submitData);
        toast.success('Performance cycle updated successfully');
      } else {
        await performanceGoalsApi.createPerformanceCycle(submitData);
        toast.success('Performance cycle created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save performance cycle');
    } finally {
      setLoading(false);
    }
  };

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{cycle ? 'Edit Performance Cycle' : 'Create Performance Cycle'}</DialogTitle>
          <DialogDescription>
            {cycle ? 'Update the performance cycle details' : 'Create a new performance cycle'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="e.g., Q1 2024 Performance Cycle"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Describe the performance cycle..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(parseLocalDateString(startDate), 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={startDate ? parseLocalDateString(startDate) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        setValue('startDate', formatDateToLocalString(date), { shouldValidate: true });
                        setStartDateOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.startDate && (
                <p className="text-sm text-destructive">{errors.startDate.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(parseLocalDateString(endDate), 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={endDate ? parseLocalDateString(endDate) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        setValue('endDate', formatDateToLocalString(date), { shouldValidate: true });
                        setEndDateOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.endDate && (
                <p className="text-sm text-destructive">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={watch('type') || 'annual'}
                onValueChange={(value) => setValue('type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="annual">Annual</SelectItem>
                  <SelectItem value="semi_annual">Semi-Annual</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status') || 'draft'}
                onValueChange={(value) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : cycle ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

