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
import { CompensationAllocation, compensationApi } from '@/lib/api/compensation';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { Employee } from '@/lib/types';

const compensationAllocationSchema = z.object({
  planId: z.string().min(1, 'Compensation plan is required'),
  employeeId: z.string().min(1, 'Employee is required'),
  amount: z.number().min(0, 'Amount must be positive'),
  currency: z.string().optional(),
  percentage: z.number().optional().or(z.literal('')),
  status: z.string().optional(),
  notes: z.string().optional().or(z.literal('')),
  componentId: z.string().optional().or(z.literal('none')),
});

type CompensationAllocationFormData = z.infer<typeof compensationAllocationSchema>;

interface CompensationAllocationFormProps {
  allocation?: CompensationAllocation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CompensationAllocationForm({
  allocation,
  open,
  onOpenChange,
  onSuccess,
}: CompensationAllocationFormProps) {
  const [plans, setPlans] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CompensationAllocationFormData>({
    resolver: zodResolver(compensationAllocationSchema),
    defaultValues: {
      planId: allocation?.planId || '',
      employeeId: allocation?.employeeId || '',
      amount: allocation?.amount ?? 0,
      currency: allocation?.currency || 'AED',
      percentage: allocation?.percentage ?? undefined,
      status: allocation?.status || 'pending',
      notes: allocation?.notes || '',
      componentId: allocation?.componentId || 'none',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        planId: allocation?.planId || '',
        employeeId: allocation?.employeeId || '',
        amount: allocation?.amount ?? 0,
        currency: allocation?.currency || 'AED',
        percentage: allocation?.percentage ?? undefined,
        status: allocation?.status || 'pending',
        notes: allocation?.notes || '',
        componentId: allocation?.componentId || 'none',
      });
      fetchPlans();
      fetchEmployees();
    }
  }, [open, allocation, reset]);

  const fetchPlans = async () => {
    try {
      const response = await compensationApi.getCompensationPlans({ limit: 100 });
      setPlans(response.data || []);
    } catch (error) {
      console.error('Failed to fetch compensation plans:', error);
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

  const onSubmit = async (data: CompensationAllocationFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        percentage: data.percentage || undefined,
        notes: data.notes || undefined,
        componentId: data.componentId === 'none' ? undefined : data.componentId,
      };

      if (allocation) {
        await compensationApi.updateCompensationAllocation(allocation.id, submitData);
        toast.success('Compensation allocation updated successfully');
      } else {
        await compensationApi.createCompensationAllocation(submitData);
        toast.success('Compensation allocation created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save compensation allocation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{allocation ? 'Edit Compensation Allocation' : 'Create Compensation Allocation'}</DialogTitle>
          <DialogDescription>
            {allocation ? 'Update the compensation allocation details' : 'Create a new compensation allocation'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="planId">Compensation Plan *</Label>
            <Select
              value={watch('planId')}
              onValueChange={(value) => setValue('planId', value, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select compensation plan" />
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

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                {...register('amount', { valueAsNumber: true })}
                placeholder="0.00"
                min="0"
              />
              {errors.amount && (
                <p className="text-sm text-destructive">{errors.amount.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={watch('currency') || 'AED'}
                onValueChange={(value) => setValue('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AED">AED</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="percentage">Percentage (%)</Label>
              <Input
                id="percentage"
                type="number"
                step="0.01"
                {...register('percentage', { valueAsNumber: true })}
                placeholder="0.00"
                min="0"
                max="100"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={watch('status') || 'pending'}
              onValueChange={(value) => setValue('status', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Additional notes..."
              rows={3}
            />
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
              {loading ? 'Saving...' : allocation ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

