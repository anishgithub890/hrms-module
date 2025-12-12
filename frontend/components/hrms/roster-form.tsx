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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { shiftsRostersApi } from '@/lib/api/shifts-rosters';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { Department, Roster } from '@/lib/types';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const rosterSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  periodStart: z.date({ message: 'Period start date is required' }),
  periodEnd: z.date({ message: 'Period end date is required' }),
  status: z.string().optional(),
  departmentId: z.string().optional().or(z.literal('none')),
});

type RosterFormData = z.infer<typeof rosterSchema>;

interface RosterFormProps {
  roster?: Roster | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function RosterForm({
  roster,
  open,
  onOpenChange,
  onSuccess,
}: RosterFormProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<RosterFormData>({
    resolver: zodResolver(rosterSchema),
    defaultValues: {
      name: roster?.name || '',
      periodStart: roster?.periodStart ? new Date(roster.periodStart) : new Date(),
      periodEnd: roster?.periodEnd ? new Date(roster.periodEnd) : new Date(),
      status: roster?.status || 'draft',
      departmentId: roster?.departmentId || 'none',
    },
  });

  const periodStart = watch('periodStart');
  const periodEnd = watch('periodEnd');

  useEffect(() => {
    if (open) {
      reset({
        name: roster?.name || '',
        periodStart: roster?.periodStart ? new Date(roster.periodStart) : new Date(),
        periodEnd: roster?.periodEnd ? new Date(roster.periodEnd) : new Date(),
        status: roster?.status || 'draft',
        departmentId: roster?.departmentId || 'none',
      });
      fetchDepartments();
    }
  }, [open, roster, reset]);

  const fetchDepartments = async () => {
    try {
      const response = await hrmsApi.getDepartments({ limit: 100 });
      setDepartments(response.data || []);
    } catch (error: any) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const onSubmit = async (data: RosterFormData) => {
    try {
      setLoading(true);

      const submitData: any = {
        name: data.name,
        periodStart: format(data.periodStart, 'yyyy-MM-dd'),
        periodEnd: format(data.periodEnd, 'yyyy-MM-dd'),
        status: data.status || 'draft',
      };

      if (data.departmentId && data.departmentId !== 'none') {
        submitData.departmentId = data.departmentId;
      }

      if (roster) {
        await shiftsRostersApi.updateRoster(roster.id, submitData);
        toast.success('Roster updated successfully');
      } else {
        await shiftsRostersApi.createRoster(submitData);
        toast.success('Roster created successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save roster');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {roster ? 'Edit Roster' : 'Create Roster'}
          </DialogTitle>
          <DialogDescription>
            {roster
              ? 'Update the roster details.'
              : 'Create a new roster schedule.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="e.g., January 2024 Roster"
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="periodStart">
                Period Start <span className="text-red-500">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !periodStart && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {periodStart ? format(periodStart, 'PPP') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={periodStart}
                    onSelect={(d) => d && setValue('periodStart', d)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.periodStart && (
                <p className="text-sm text-red-500">{errors.periodStart.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="periodEnd">
                Period End <span className="text-red-500">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !periodEnd && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {periodEnd ? format(periodEnd, 'PPP') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={periodEnd}
                    onSelect={(d) => d && setValue('periodEnd', d)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.periodEnd && (
                <p className="text-sm text-red-500">{errors.periodEnd.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status')}
                onValueChange={(value) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              {errors.status && (
                <p className="text-sm text-red-500">{errors.status.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="departmentId">Department</Label>
              <Select
                value={watch('departmentId')}
                onValueChange={(value) => setValue('departmentId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.departmentId && (
                <p className="text-sm text-red-500">{errors.departmentId.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : roster ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

