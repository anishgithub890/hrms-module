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
import { Switch } from '@/components/ui/switch';
import { TimeTracking, timeTrackingApi } from '@/lib/api/time-tracking';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { Employee } from '@/lib/types';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const timeTrackingSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  projectId: z.string().optional().or(z.literal('none')),
  taskId: z.string().optional().or(z.literal('')),
  date: z.date({ required_error: 'Date is required' }),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().optional().or(z.literal('')),
  duration: z.number().optional().or(z.literal('')),
  breakDuration: z.number().min(0, 'Break duration must be positive').optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  billable: z.boolean().optional(),
  approved: z.boolean().optional(),
});

type TimeTrackingFormData = z.infer<typeof timeTrackingSchema>;

interface TimeTrackingFormProps {
  timeTracking?: TimeTracking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function TimeTrackingForm({
  timeTracking,
  open,
  onOpenChange,
  onSuccess,
}: TimeTrackingFormProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<TimeTrackingFormData>({
    resolver: zodResolver(timeTrackingSchema),
    defaultValues: {
      employeeId: timeTracking?.employeeId || '',
      projectId: timeTracking?.projectId || 'none',
      taskId: timeTracking?.taskId || '',
      date: timeTracking?.date ? new Date(timeTracking.date) : new Date(),
      startTime: timeTracking?.startTime ? format(new Date(timeTracking.startTime), 'HH:mm') : '',
      endTime: timeTracking?.endTime ? format(new Date(timeTracking.endTime), 'HH:mm') : '',
      duration: timeTracking?.duration ?? undefined,
      breakDuration: timeTracking?.breakDuration ?? 0,
      description: timeTracking?.description || '',
      billable: timeTracking?.billable || false,
      approved: timeTracking?.approved || false,
    },
  });

  const date = watch('date');
  const startTime = watch('startTime');
  const endTime = watch('endTime');

  useEffect(() => {
    if (open) {
      reset({
        employeeId: timeTracking?.employeeId || '',
        projectId: timeTracking?.projectId || 'none',
        taskId: timeTracking?.taskId || '',
        date: timeTracking?.date ? new Date(timeTracking.date) : new Date(),
        startTime: timeTracking?.startTime ? format(new Date(timeTracking.startTime), 'HH:mm') : '',
        endTime: timeTracking?.endTime ? format(new Date(timeTracking.endTime), 'HH:mm') : '',
        duration: timeTracking?.duration ?? undefined,
        breakDuration: timeTracking?.breakDuration ?? 0,
        description: timeTracking?.description || '',
        billable: timeTracking?.billable || false,
        approved: timeTracking?.approved || false,
      });
      fetchEmployees();
    }
  }, [open, timeTracking, reset]);

  // Calculate duration when start/end times change
  useEffect(() => {
    if (startTime && endTime) {
      const [startHours, startMinutes] = startTime.split(':').map(Number);
      const [endHours, endMinutes] = endTime.split(':').map(Number);
      const startTotal = startHours * 60 + startMinutes;
      const endTotal = endHours * 60 + endMinutes;
      const duration = endTotal - startTotal - (watch('breakDuration') || 0);
      if (duration > 0) {
        setValue('duration', duration);
      }
    }
  }, [startTime, endTime, watch, setValue]);

  const fetchEmployees = async () => {
    try {
      const response = await hrmsApi.getEmployees({ limit: 100 });
      setEmployees(response.employees || []);
    } catch (error: any) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const onSubmit = async (data: TimeTrackingFormData) => {
    try {
      setLoading(true);

      const submitData: any = {
        employeeId: data.employeeId,
        date: format(data.date, 'yyyy-MM-dd'),
        startTime: `${format(data.date, 'yyyy-MM-dd')}T${data.startTime}:00`,
        breakDuration: data.breakDuration || 0,
        description: data.description || undefined,
        billable: data.billable || false,
        approved: data.approved || false,
      };

      if (data.projectId && data.projectId !== 'none') {
        submitData.projectId = data.projectId;
      }

      if (data.taskId) {
        submitData.taskId = data.taskId;
      }

      if (data.endTime) {
        submitData.endTime = `${format(data.date, 'yyyy-MM-dd')}T${data.endTime}:00`;
      }

      if (data.duration) {
        submitData.duration = data.duration;
      }

      if (timeTracking) {
        await timeTrackingApi.update(timeTracking.id, submitData);
        toast.success('Time tracking record updated successfully');
      } else {
        await timeTrackingApi.create(submitData);
        toast.success('Time tracking record created successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save time tracking record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {timeTracking ? 'Edit Time Tracking' : 'Create Time Tracking'}
          </DialogTitle>
          <DialogDescription>
            {timeTracking
              ? 'Update the time tracking record details.'
              : 'Create a new time tracking record for an employee.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employeeId">
                Employee <span className="text-red-500">*</span>
              </Label>
              <Select
                value={watch('employeeId')}
                onValueChange={(value) => setValue('employeeId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.employeeId && (
                <p className="text-sm text-red-500">{errors.employeeId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">
                Date <span className="text-red-500">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, 'PPP') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => d && setValue('date', d)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.date && (
                <p className="text-sm text-red-500">{errors.date.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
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
              <Label htmlFor="endTime">End Time</Label>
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

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                {...register('duration', { valueAsNumber: true })}
                placeholder="Auto-calculated"
                readOnly
              />
              {errors.duration && (
                <p className="text-sm text-red-500">{errors.duration.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="breakDuration">Break Duration (minutes)</Label>
              <Input
                id="breakDuration"
                type="number"
                {...register('breakDuration', { valueAsNumber: true })}
                min={0}
              />
              {errors.breakDuration && (
                <p className="text-sm text-red-500">{errors.breakDuration.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="projectId">Project ID</Label>
              <Input
                id="projectId"
                {...register('projectId')}
                placeholder="Optional project ID"
              />
              {errors.projectId && (
                <p className="text-sm text-red-500">{errors.projectId.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="taskId">Task ID</Label>
            <Input
              id="taskId"
              {...register('taskId')}
              placeholder="Optional task ID"
            />
            {errors.taskId && (
              <p className="text-sm text-red-500">{errors.taskId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Enter description"
              rows={3}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center space-x-2">
              <Switch
                id="billable"
                checked={watch('billable')}
                onCheckedChange={(checked) => setValue('billable', checked)}
              />
              <Label htmlFor="billable">Billable</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="approved"
                checked={watch('approved')}
                onCheckedChange={(checked) => setValue('approved', checked)}
              />
              <Label htmlFor="approved">Approved</Label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : timeTracking ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

