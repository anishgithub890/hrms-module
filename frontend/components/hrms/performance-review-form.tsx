'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { PerformanceReview, performanceGoalsApi } from '@/lib/api/performance-goals';
import { hrmsApi } from '@/lib/api/hrms';
import { authApi } from '@/lib/api/auth';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Employee, User } from '@/lib/types';

const performanceReviewSchema = z.object({
  cycleId: z.string().min(1, 'Performance cycle is required'),
  employeeId: z.string().min(1, 'Employee is required'),
  reviewerId: z.string().optional().or(z.literal('none')),
  status: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().or(z.literal('')),
});

type PerformanceReviewFormData = z.infer<typeof performanceReviewSchema>;

interface PerformanceReviewFormProps {
  review?: PerformanceReview | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function PerformanceReviewForm({
  review,
  open,
  onOpenChange,
  onSuccess,
}: PerformanceReviewFormProps) {
  const [cycles, setCycles] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [users, setUsers] = useState<User[]>([]);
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
  } = useForm<PerformanceReviewFormData>({
    resolver: zodResolver(performanceReviewSchema),
    defaultValues: {
      cycleId: review?.cycleId || '',
      employeeId: review?.employeeId || '',
      reviewerId: review?.reviewerId || 'none',
      status: review?.status || 'draft',
      startDate: review?.startDate ? formatDateToLocalString(new Date(review.startDate)) : formatDateToLocalString(new Date()),
      endDate: review?.endDate ? formatDateToLocalString(new Date(review.endDate)) : '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        cycleId: review?.cycleId || '',
        employeeId: review?.employeeId || '',
        reviewerId: review?.reviewerId || 'none',
        status: review?.status || 'draft',
        startDate: review?.startDate ? formatDateToLocalString(new Date(review.startDate)) : formatDateToLocalString(new Date()),
        endDate: review?.endDate ? formatDateToLocalString(new Date(review.endDate)) : '',
      });
      fetchCycles();
      fetchEmployees();
      fetchUsers();
    }
  }, [open, review, reset]);

  const fetchCycles = async () => {
    try {
      const response = await performanceGoalsApi.getPerformanceCycles({ limit: 100 });
      setCycles(response.data || []);
    } catch (error) {
      console.error('Failed to fetch performance cycles:', error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await hrmsApi.getEmployees({ limit: 100 });
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await authApi.getCompanyUsers({ limit: 100 });
      setUsers(response.data || []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const onSubmit = async (data: PerformanceReviewFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: data.endDate ? parseLocalDateString(data.endDate).toISOString() : undefined,
        reviewerId: data.reviewerId === 'none' ? undefined : data.reviewerId,
      };

      if (review) {
        await performanceGoalsApi.updatePerformanceReview(review.id, submitData);
        toast.success('Performance review updated successfully');
      } else {
        await performanceGoalsApi.createPerformanceReview(submitData);
        toast.success('Performance review created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save performance review');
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
          <DialogTitle>{review ? 'Edit Performance Review' : 'Create Performance Review'}</DialogTitle>
          <DialogDescription>
            {review ? 'Update the performance review details' : 'Create a new performance review'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cycleId">Performance Cycle *</Label>
            <Select
              value={watch('cycleId')}
              onValueChange={(value) => setValue('cycleId', value, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select performance cycle" />
              </SelectTrigger>
              <SelectContent>
                {cycles.map((cycle) => (
                  <SelectItem key={cycle.id} value={cycle.id}>
                    {cycle.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.cycleId && (
              <p className="text-sm text-destructive">{errors.cycleId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="employeeId">Employee *</Label>
            <Select
              value={watch('employeeId')}
              onValueChange={(value) => setValue('employeeId', value, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName} ({emp.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.employeeId && (
              <p className="text-sm text-destructive">{errors.employeeId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reviewerId">Reviewer</Label>
            <Select
              value={watch('reviewerId') || 'none'}
              onValueChange={(value) => setValue('reviewerId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select reviewer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.firstName} {user.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              <Label htmlFor="endDate">End Date</Label>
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
            </div>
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
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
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
              {loading ? 'Saving...' : review ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

