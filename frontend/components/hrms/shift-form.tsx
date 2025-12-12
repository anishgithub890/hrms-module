'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Shift, shiftsRostersApi } from '@/lib/api/shifts-rosters';
import toast from 'react-hot-toast';
import { Clock } from 'lucide-react';

const shiftSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  code: z.string().optional().or(z.literal('')),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  breakDuration: z.number().min(0, 'Break duration must be positive').optional().or(z.literal('')),
  isNightShift: z.boolean().optional(),
  isFlexible: z.boolean().optional(),
});

type ShiftFormData = z.infer<typeof shiftSchema>;

interface ShiftFormProps {
  shift?: Shift | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function ShiftForm({
  shift,
  open,
  onOpenChange,
  onSuccess,
}: ShiftFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ShiftFormData>({
    resolver: zodResolver(shiftSchema),
    defaultValues: {
      name: shift?.name || '',
      code: shift?.code || '',
      startTime: shift?.startTime ? new Date(shift.startTime).toTimeString().slice(0, 5) : '',
      endTime: shift?.endTime ? new Date(shift.endTime).toTimeString().slice(0, 5) : '',
      breakDuration: shift?.breakDuration ?? 0,
      isNightShift: shift?.isNightShift || false,
      isFlexible: shift?.isFlexible || false,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: shift?.name || '',
        code: shift?.code || '',
        startTime: shift?.startTime ? new Date(shift.startTime).toTimeString().slice(0, 5) : '',
        endTime: shift?.endTime ? new Date(shift.endTime).toTimeString().slice(0, 5) : '',
        breakDuration: shift?.breakDuration ?? 0,
        isNightShift: shift?.isNightShift || false,
        isFlexible: shift?.isFlexible || false,
      });
    }
  }, [open, shift, reset]);

  const onSubmit = async (data: ShiftFormData) => {
    try {
      setLoading(true);

      // Create date objects for start and end times (using today's date as base)
      const today = new Date();
      const [startHours, startMinutes] = data.startTime.split(':').map(Number);
      const [endHours, endMinutes] = data.endTime.split(':').map(Number);
      
      const startTime = new Date(today);
      startTime.setHours(startHours, startMinutes, 0, 0);
      
      const endTime = new Date(today);
      endTime.setHours(endHours, endMinutes, 0, 0);

      const submitData: any = {
        name: data.name,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        breakDuration: data.breakDuration || 0,
        isNightShift: data.isNightShift || false,
        isFlexible: data.isFlexible || false,
      };

      if (data.code) {
        submitData.code = data.code;
      }

      if (shift) {
        await shiftsRostersApi.updateShift(shift.id, submitData);
        toast.success('Shift updated successfully');
      } else {
        await shiftsRostersApi.createShift(submitData);
        toast.success('Shift created successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save shift');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {shift ? 'Edit Shift' : 'Create Shift'}
          </DialogTitle>
          <DialogDescription>
            {shift
              ? 'Update the shift details.'
              : 'Create a new shift schedule.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="e.g., Morning Shift"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input
                id="code"
                {...register('code')}
                placeholder="e.g., MS-001"
              />
              {errors.code && (
                <p className="text-sm text-red-500">{errors.code.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">
                Start Time <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="startTime"
                  type="time"
                  {...register('startTime')}
                  className="pl-10"
                />
              </div>
              {errors.startTime && (
                <p className="text-sm text-red-500">{errors.startTime.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">
                End Time <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="endTime"
                  type="time"
                  {...register('endTime')}
                  className="pl-10"
                />
              </div>
              {errors.endTime && (
                <p className="text-sm text-red-500">{errors.endTime.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="breakDuration">Break Duration (minutes)</Label>
            <Input
              id="breakDuration"
              type="number"
              {...register('breakDuration', { valueAsNumber: true })}
              min={0}
              placeholder="0"
            />
            {errors.breakDuration && (
              <p className="text-sm text-red-500">{errors.breakDuration.message}</p>
            )}
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center space-x-2">
              <Switch
                id="isNightShift"
                checked={watch('isNightShift')}
                onCheckedChange={(checked) => setValue('isNightShift', checked)}
              />
              <Label htmlFor="isNightShift">Night Shift</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isFlexible"
                checked={watch('isFlexible')}
                onCheckedChange={(checked) => setValue('isFlexible', checked)}
              />
              <Label htmlFor="isFlexible">Flexible</Label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : shift ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

