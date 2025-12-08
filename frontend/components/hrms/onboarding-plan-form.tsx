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
import { OnboardingPlan, onboardingApi } from '@/lib/api/onboarding';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';

const onboardingPlanSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  departmentId: z.string().optional().or(z.literal('none')),
  designationId: z.string().optional().or(z.literal('none')),
  isDefault: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

type OnboardingPlanFormData = z.infer<typeof onboardingPlanSchema>;

interface OnboardingPlanFormProps {
  plan?: OnboardingPlan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function OnboardingPlanForm({
  plan,
  open,
  onOpenChange,
  onSuccess,
}: OnboardingPlanFormProps) {
  const [departments, setDepartments] = useState<any[]>([]);
  const [designations, setDesignations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<OnboardingPlanFormData>({
    resolver: zodResolver(onboardingPlanSchema),
    defaultValues: {
      name: plan?.name || '',
      description: plan?.description || '',
      departmentId: plan?.departmentId || 'none',
      designationId: plan?.designationId || 'none',
      isDefault: plan?.isDefault || false,
      isActive: plan?.isActive !== false,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: plan?.name || '',
        description: plan?.description || '',
        departmentId: plan?.departmentId || 'none',
        designationId: plan?.designationId || 'none',
        isDefault: plan?.isDefault || false,
        isActive: plan?.isActive !== false,
      });
      fetchDepartments();
      fetchDesignations();
    }
  }, [open, plan, reset]);

  const fetchDepartments = async () => {
    try {
      const response = await hrmsApi.getDepartments();
      setDepartments(response.data || []);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchDesignations = async () => {
    try {
      const response = await hrmsApi.getDesignations();
      setDesignations(response.data || []);
    } catch (error) {
      console.error('Failed to fetch designations:', error);
    }
  };

  const onSubmit = async (data: OnboardingPlanFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        departmentId: data.departmentId === 'none' ? undefined : data.departmentId,
        designationId: data.designationId === 'none' ? undefined : data.designationId,
      };

      if (plan) {
        await onboardingApi.updateOnboardingPlan(plan.id, submitData);
        toast.success('Onboarding plan updated successfully');
      } else {
        await onboardingApi.createOnboardingPlan(submitData);
        toast.success('Onboarding plan created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save onboarding plan');
    } finally {
      setLoading(false);
    }
  };

  const departmentId = watch('departmentId');
  const isDefault = watch('isDefault');
  const isActive = watch('isActive');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? 'Edit Onboarding Plan' : 'Create Onboarding Plan'}</DialogTitle>
          <DialogDescription>
            {plan ? 'Update the onboarding plan details' : 'Create a new onboarding plan for new employees'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="e.g., Standard Onboarding Plan"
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
              placeholder="Describe the onboarding plan..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="departmentId">Department</Label>
              <Select
                value={departmentId || 'none'}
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="designationId">Designation</Label>
              <Select
                value={watch('designationId') || 'none'}
                onValueChange={(value) => setValue('designationId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select designation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {designations.map((desig) => (
                    <SelectItem key={desig.id} value={desig.id}>
                      {desig.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isDefault"
              checked={isDefault}
              onCheckedChange={(checked) => setValue('isDefault', checked)}
            />
            <Label htmlFor="isDefault" className="font-normal">
              Set as default plan
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={isActive}
              onCheckedChange={(checked) => setValue('isActive', checked)}
            />
            <Label htmlFor="isActive" className="font-normal">
              Active
            </Label>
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

