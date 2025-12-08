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
import { SuccessionPlan, successionDevelopmentApi } from '@/lib/api/succession-development';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { Employee } from '@/lib/types';

const successionPlanSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  positionId: z.string().optional().or(z.literal('none')),
  employeeId: z.string().optional().or(z.literal('none')),
  status: z.string().optional(),
  priority: z.string().optional(),
});

type SuccessionPlanFormData = z.infer<typeof successionPlanSchema>;

interface SuccessionPlanFormProps {
  plan?: SuccessionPlan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function SuccessionPlanForm({
  plan,
  open,
  onOpenChange,
  onSuccess,
}: SuccessionPlanFormProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<SuccessionPlanFormData>({
    resolver: zodResolver(successionPlanSchema),
    defaultValues: {
      name: plan?.name || '',
      description: plan?.description || '',
      positionId: plan?.positionId || 'none',
      employeeId: plan?.employeeId || 'none',
      status: plan?.status || 'draft',
      priority: plan?.priority || 'medium',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: plan?.name || '',
        description: plan?.description || '',
        positionId: plan?.positionId || 'none',
        employeeId: plan?.employeeId || 'none',
        status: plan?.status || 'draft',
        priority: plan?.priority || 'medium',
      });
      fetchEmployees();
      fetchPositions();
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

  const fetchPositions = async () => {
    try {
      // Assuming positions API exists - if not, we'll handle it
      const response = await hrmsApi.getPositions?.({ limit: 100 }) || { data: [] };
      setPositions(response.data || []);
    } catch (error) {
      console.error('Failed to fetch positions:', error);
    }
  };

  const onSubmit = async (data: SuccessionPlanFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        positionId: data.positionId === 'none' ? undefined : data.positionId,
        employeeId: data.employeeId === 'none' ? undefined : data.employeeId,
      };

      if (plan) {
        await successionDevelopmentApi.updateSuccessionPlan(plan.id, submitData);
        toast.success('Succession plan updated successfully');
      } else {
        await successionDevelopmentApi.createSuccessionPlan(submitData);
        toast.success('Succession plan created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save succession plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? 'Edit Succession Plan' : 'Create Succession Plan'}</DialogTitle>
          <DialogDescription>
            {plan ? 'Update the succession plan details' : 'Create a new succession plan'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="e.g., CEO Succession Plan"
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
              placeholder="Describe the succession plan..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="positionId">Position</Label>
              <Select
                value={watch('positionId') || 'none'}
                onValueChange={(value) => setValue('positionId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {positions.map((pos) => (
                    <SelectItem key={pos.id} value={pos.id}>
                      {pos.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="employeeId">Employee</Label>
              <Select
                value={watch('employeeId') || 'none'}
                onValueChange={(value) => setValue('employeeId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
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

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={watch('priority') || 'medium'}
                onValueChange={(value) => setValue('priority', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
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
              {loading ? 'Saving...' : plan ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

