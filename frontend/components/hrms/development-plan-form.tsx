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
import { DevelopmentPlan, successionDevelopmentApi } from '@/lib/api/succession-development';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Employee } from '@/lib/types';

const developmentPlanSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  type: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  status: z.string().optional(),
  successionPlanId: z.string().optional().or(z.literal('none')),
});

type DevelopmentPlanFormData = z.infer<typeof developmentPlanSchema>;

interface DevelopmentPlanFormProps {
  plan?: DevelopmentPlan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function DevelopmentPlanForm({
  plan,
  open,
  onOpenChange,
  onSuccess,
}: DevelopmentPlanFormProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [successionPlans, setSuccessionPlans] = useState<any[]>([]);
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
  } = useForm<DevelopmentPlanFormData>({
    resolver: zodResolver(developmentPlanSchema),
    defaultValues: {
      employeeId: plan?.employeeId || '',
      title: plan?.title || '',
      description: plan?.description || '',
      type: plan?.type || 'career',
      startDate: plan?.startDate ? formatDateToLocalString(new Date(plan.startDate)) : formatDateToLocalString(new Date()),
      endDate: plan?.endDate ? formatDateToLocalString(new Date(plan.endDate)) : formatDateToLocalString(new Date()),
      status: plan?.status || 'draft',
      successionPlanId: plan?.successionPlanId || 'none',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        employeeId: plan?.employeeId || '',
        title: plan?.title || '',
        description: plan?.description || '',
        type: plan?.type || 'career',
        startDate: plan?.startDate ? formatDateToLocalString(new Date(plan.startDate)) : formatDateToLocalString(new Date()),
        endDate: plan?.endDate ? formatDateToLocalString(new Date(plan.endDate)) : formatDateToLocalString(new Date()),
        status: plan?.status || 'draft',
        successionPlanId: plan?.successionPlanId || 'none',
      });
      fetchEmployees();
      fetchSuccessionPlans();
    }
  }, [open, plan, reset]);

  const fetchEmployees = async () => {
    try {
      const response = await hrmsApi.getEmployees({ limit: 100 });
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const fetchSuccessionPlans = async () => {
    try {
      const response = await successionDevelopmentApi.getSuccessionPlans({ limit: 100 });
      setSuccessionPlans(response.data || []);
    } catch (error) {
      console.error('Failed to fetch succession plans:', error);
    }
  };

  const onSubmit = async (data: DevelopmentPlanFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: parseLocalDateString(data.endDate).toISOString(),
        successionPlanId: data.successionPlanId === 'none' ? undefined : data.successionPlanId,
      };

      if (plan) {
        await successionDevelopmentApi.updateDevelopmentPlan(plan.id, submitData);
        toast.success('Development plan updated successfully');
      } else {
        await successionDevelopmentApi.createDevelopmentPlan(submitData);
        toast.success('Development plan created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save development plan');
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
          <DialogTitle>{plan ? 'Edit Development Plan' : 'Create Development Plan'}</DialogTitle>
          <DialogDescription>
            {plan ? 'Update the development plan details' : 'Create a new development plan'}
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
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              {...register('title')}
              placeholder="e.g., Leadership Development Program"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Describe the development plan..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={watch('type') || 'career'}
                onValueChange={(value) => setValue('type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="career">Career</SelectItem>
                  <SelectItem value="skill">Skill</SelectItem>
                  <SelectItem value="leadership">Leadership</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="successionPlanId">Succession Plan</Label>
              <Select
                value={watch('successionPlanId') || 'none'}
                onValueChange={(value) => setValue('successionPlanId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select succession plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {successionPlans.map((sp) => (
                    <SelectItem key={sp.id} value={sp.id}>
                      {sp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : plan ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

