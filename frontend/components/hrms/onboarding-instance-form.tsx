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
import { OnboardingInstance, onboardingApi } from '@/lib/api/onboarding';
import { hrmsApi } from '@/lib/api/hrms';
import { authApi } from '@/lib/api/auth';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Employee, User } from '@/lib/types';

const onboardingInstanceSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  planId: z.string().min(1, 'Onboarding plan is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().or(z.literal('')),
  buddyId: z.string().optional().or(z.literal('none')),
  managerId: z.string().optional().or(z.literal('none')),
});

type OnboardingInstanceFormData = z.infer<typeof onboardingInstanceSchema>;

interface OnboardingInstanceFormProps {
  instance?: OnboardingInstance | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function OnboardingInstanceForm({
  instance,
  open,
  onOpenChange,
  onSuccess,
}: OnboardingInstanceFormProps) {
  const [plans, setPlans] = useState<any[]>([]);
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
  } = useForm<OnboardingInstanceFormData>({
    resolver: zodResolver(onboardingInstanceSchema),
    defaultValues: {
      employeeId: instance?.employeeId || '',
      planId: instance?.planId || '',
      startDate: instance?.startDate ? formatDateToLocalString(new Date(instance.startDate)) : formatDateToLocalString(new Date()),
      endDate: instance?.endDate ? formatDateToLocalString(new Date(instance.endDate)) : '',
      buddyId: instance?.buddyId || 'none',
      managerId: instance?.managerId || 'none',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        employeeId: instance?.employeeId || '',
        planId: instance?.planId || '',
        startDate: instance?.startDate ? formatDateToLocalString(new Date(instance.startDate)) : formatDateToLocalString(new Date()),
        endDate: instance?.endDate ? formatDateToLocalString(new Date(instance.endDate)) : '',
        buddyId: instance?.buddyId || 'none',
        managerId: instance?.managerId || 'none',
      });
      fetchPlans();
      fetchEmployees();
      fetchUsers();
    }
  }, [open, instance, reset]);

  const fetchPlans = async () => {
    try {
      const response = await onboardingApi.getOnboardingPlans({ limit: 100, isActive: true });
      setPlans(response.data || []);
    } catch (error) {
      console.error('Failed to fetch onboarding plans:', error);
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

  const onSubmit = async (data: OnboardingInstanceFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: data.endDate ? parseLocalDateString(data.endDate).toISOString() : undefined,
        buddyId: data.buddyId === 'none' ? undefined : data.buddyId,
        managerId: data.managerId === 'none' ? undefined : data.managerId,
      };

      if (instance) {
        await onboardingApi.updateOnboardingInstance(instance.id, submitData);
        toast.success('Onboarding instance updated successfully');
      } else {
        await onboardingApi.createOnboardingInstance(submitData);
        toast.success('Onboarding instance created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save onboarding instance');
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
          <DialogTitle>{instance ? 'Edit Onboarding Instance' : 'Create Onboarding Instance'}</DialogTitle>
          <DialogDescription>
            {instance ? 'Update the onboarding instance details' : 'Start onboarding for an employee'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            <Label htmlFor="planId">Onboarding Plan *</Label>
            <Select
              value={watch('planId')}
              onValueChange={(value) => setValue('planId', value, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select onboarding plan" />
              </SelectTrigger>
              <SelectContent>
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id}>
                    {plan.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.planId && (
              <p className="text-sm text-destructive">{errors.planId.message}</p>
            )}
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="buddyId">Buddy</Label>
              <Select
                value={watch('buddyId') || 'none'}
                onValueChange={(value) => setValue('buddyId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select buddy" />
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

            <div className="space-y-2">
              <Label htmlFor="managerId">Manager</Label>
              <Select
                value={watch('managerId') || 'none'}
                onValueChange={(value) => setValue('managerId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select manager" />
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
              {loading ? 'Saving...' : instance ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

