'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { hrmsApi } from '@/lib/api/hrms';
import { LeaveRequest, Employee } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { DatePicker } from '@/components/ui/date-picker';
import { useAuth } from '@/hooks/use-auth';

const leaveRequestSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  type: z.enum(['annual', 'sick', 'casual', 'maternity', 'paternity', 'unpaid']),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  reason: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return end >= start;
}, {
  message: 'End date must be after or equal to start date',
  path: ['endDate'],
});

type LeaveRequestFormData = z.infer<typeof leaveRequestSchema>;

interface LeaveRequestFormProps {
  leaveRequest?: LeaveRequest | null;
  employees: Employee[];
  onSuccess: () => void;
  canManageAll?: boolean;
}

export function LeaveRequestForm({ leaveRequest, employees, onSuccess, canManageAll = false }: LeaveRequestFormProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    if (!canManageAll && user) {
      const employee = employees.find(emp => emp.userId === user.id);
      if (employee) {
        setCurrentEmployee(employee);
      }
    }
  }, [employees, user, canManageAll]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<LeaveRequestFormData>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: leaveRequest
      ? {
          employeeId: leaveRequest.employeeId,
          type: leaveRequest.type as any,
          startDate: new Date(leaveRequest.startDate).toISOString().split('T')[0],
          endDate: new Date(leaveRequest.endDate).toISOString().split('T')[0],
          reason: leaveRequest.reason || '',
        }
      : {
          employeeId: currentEmployee?.id || '',
          type: 'annual',
        },
  });

  useEffect(() => {
    if (!leaveRequest && currentEmployee) {
      setValue('employeeId', currentEmployee.id);
    }
  }, [currentEmployee, leaveRequest, setValue]);

  const onSubmit = async (data: LeaveRequestFormData) => {
    setIsLoading(true);
    try {
      const submitData: any = {
        ...data,
        startDate: new Date(data.startDate).toISOString().split('T')[0],
        endDate: new Date(data.endDate).toISOString().split('T')[0],
      };

      if (leaveRequest) {
        await hrmsApi.updateLeaveRequest(leaveRequest.id, submitData);
        toast.success('Leave request updated successfully');
      } else {
        await hrmsApi.createLeaveRequest(submitData);
        toast.success('Leave request created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save leave request');
    } finally {
      setIsLoading(false);
    }
  };

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  // Calculate days when dates change
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end >= start) {
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        // Days are calculated automatically by backend, but we can show a preview
      }
    }
  }, [startDate, endDate]);

  const availableEmployees = canManageAll ? employees : (currentEmployee ? [currentEmployee] : []);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="employeeId">Employee *</Label>
        <Select
          value={watch('employeeId') || ''}
          onValueChange={(value) => setValue('employeeId', value)}
          disabled={!canManageAll || !!leaveRequest}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            {availableEmployees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.firstName} {emp.lastName} ({emp.employeeId})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.employeeId && (
          <p className="text-sm text-destructive">{errors.employeeId.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Leave Type *</Label>
          <Select
            value={watch('type')}
            onValueChange={(value) => setValue('type', value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select leave type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="annual">Annual</SelectItem>
              <SelectItem value="sick">Sick</SelectItem>
              <SelectItem value="casual">Casual</SelectItem>
              <SelectItem value="maternity">Maternity</SelectItem>
              <SelectItem value="paternity">Paternity</SelectItem>
              <SelectItem value="unpaid">Unpaid</SelectItem>
            </SelectContent>
          </Select>
          {errors.type && (
            <p className="text-sm text-destructive">{errors.type.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>Duration</Label>
          <div className="flex items-center h-10 px-3 py-2 text-sm border rounded-md bg-muted">
            {startDate && endDate ? (
              (() => {
                const start = new Date(startDate);
                const end = new Date(endDate);
                const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                return `${days} day${days !== 1 ? 's' : ''}`;
              })()
            ) : (
              <span className="text-muted-foreground">Select dates to see duration</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Date *</Label>
          <DatePicker
            value={startDate ? new Date(startDate) : undefined}
            onChange={(date?: Date) => {
              if (date) {
                setValue('startDate', date.toISOString().split('T')[0], {
                  shouldValidate: true,
                });
              }
            }}
            placeholder="Select start date"
          />
          {errors.startDate && (
            <p className="text-sm text-destructive">{errors.startDate.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>End Date *</Label>
          <DatePicker
            value={endDate ? new Date(endDate) : undefined}
            onChange={(date?: Date) => {
              if (date) {
                setValue('endDate', date.toISOString().split('T')[0], {
                  shouldValidate: true,
                });
              }
            }}
            placeholder="Select end date"
          />
          {errors.endDate && (
            <p className="text-sm text-destructive">{errors.endDate.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reason">Reason</Label>
        <Textarea
          id="reason"
          {...register('reason')}
          rows={4}
          placeholder="Enter reason for leave (optional)"
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : leaveRequest ? 'Update Leave Request' : 'Submit Leave Request'}
        </Button>
      </div>
    </form>
  );
}

