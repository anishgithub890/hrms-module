'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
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
import { OffboardingInstance, offboardingApi } from '@/lib/api/offboarding';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Employee } from '@/lib/types';

const offboardingInstanceSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  planId: z.string().min(1, 'Offboarding plan is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  lastWorkingDate: z.string().min(1, 'Last working date is required'),
  reason: z.string().optional().or(z.literal('')),
});

type OffboardingInstanceFormData = z.infer<typeof offboardingInstanceSchema>;

interface OffboardingInstanceFormProps {
  instance?: OffboardingInstance | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function OffboardingInstanceForm({
  instance,
  open,
  onOpenChange,
  onSuccess,
}: OffboardingInstanceFormProps) {
  const [plans, setPlans] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [lastWorkingDateOpen, setLastWorkingDateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<OffboardingInstanceFormData>({
    resolver: zodResolver(offboardingInstanceSchema),
    defaultValues: {
      employeeId: instance?.employeeId || '',
      planId: instance?.planId || '',
      startDate: instance?.startDate ? formatDateToLocalString(new Date(instance.startDate)) : formatDateToLocalString(new Date()),
      endDate: instance?.endDate ? formatDateToLocalString(new Date(instance.endDate)) : formatDateToLocalString(new Date()),
      lastWorkingDate: instance?.lastWorkingDate ? formatDateToLocalString(new Date(instance.lastWorkingDate)) : formatDateToLocalString(new Date()),
      reason: instance?.reason || '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        employeeId: instance?.employeeId || '',
        planId: instance?.planId || '',
        startDate: instance?.startDate ? formatDateToLocalString(new Date(instance.startDate)) : formatDateToLocalString(new Date()),
        endDate: instance?.endDate ? formatDateToLocalString(new Date(instance.endDate)) : formatDateToLocalString(new Date()),
        lastWorkingDate: instance?.lastWorkingDate ? formatDateToLocalString(new Date(instance.lastWorkingDate)) : formatDateToLocalString(new Date()),
        reason: instance?.reason || '',
      });
      fetchPlans();
      fetchEmployees();
    }
  }, [open, instance, reset]);

  const fetchPlans = async () => {
    try {
      const response = await offboardingApi.getOffboardingPlans({ limit: 100, isActive: true });
      setPlans(response.data || []);
    } catch (error) {
      console.error('Failed to fetch offboarding plans:', error);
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

  const onSubmit = async (data: OffboardingInstanceFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: parseLocalDateString(data.endDate).toISOString(),
        lastWorkingDate: parseLocalDateString(data.lastWorkingDate).toISOString(),
        reason: data.reason || undefined,
      };

      if (instance) {
        await offboardingApi.updateOffboardingInstance(instance.id, submitData);
        toast.success('Offboarding instance updated successfully');
      } else {
        await offboardingApi.createOffboardingInstance(submitData);
        toast.success('Offboarding instance created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save offboarding instance');
    } finally {
      setLoading(false);
    }
  };

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const lastWorkingDate = watch('lastWorkingDate');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{instance ? 'Edit Offboarding Instance' : 'Create Offboarding Instance'}</DialogTitle>
          <DialogDescription>
            {instance ? 'Update the offboarding instance details' : 'Start offboarding for an employee'}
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
            <Label htmlFor="planId">Offboarding Plan *</Label>
            <Select
              value={watch('planId')}
              onValueChange={(value) => setValue('planId', value, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select offboarding plan" />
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

          <div className="grid grid-cols-3 gap-4">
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

            <div className="space-y-2">
              <Label htmlFor="lastWorkingDate">Last Working Date *</Label>
              <Popover open={lastWorkingDateOpen} onOpenChange={setLastWorkingDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {lastWorkingDate ? format(parseLocalDateString(lastWorkingDate), 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={lastWorkingDate ? parseLocalDateString(lastWorkingDate) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        setValue('lastWorkingDate', formatDateToLocalString(date), { shouldValidate: true });
                        setLastWorkingDateOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.lastWorkingDate && (
                <p className="text-sm text-destructive">{errors.lastWorkingDate.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Select
              value={watch('reason') || 'none'}
              onValueChange={(value) => setValue('reason', value === 'none' ? '' : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="resignation">Resignation</SelectItem>
                <SelectItem value="termination">Termination</SelectItem>
                <SelectItem value="retirement">Retirement</SelectItem>
                <SelectItem value="end_of_contract">End of Contract</SelectItem>
                <SelectItem value="other">Other</SelectItem>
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
              {loading ? 'Saving...' : instance ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

