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
import { Switch } from '@/components/ui/switch';
import { OffboardingPlan, offboardingApi } from '@/lib/api/offboarding';
import toast from 'react-hot-toast';

const offboardingPlanSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  isDefault: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

type OffboardingPlanFormData = z.infer<typeof offboardingPlanSchema>;

interface OffboardingPlanFormProps {
  plan?: OffboardingPlan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function OffboardingPlanForm({
  plan,
  open,
  onOpenChange,
  onSuccess,
}: OffboardingPlanFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<OffboardingPlanFormData>({
    resolver: zodResolver(offboardingPlanSchema),
    defaultValues: {
      name: plan?.name || '',
      description: plan?.description || '',
      isDefault: plan?.isDefault || false,
      isActive: plan?.isActive !== false,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: plan?.name || '',
        description: plan?.description || '',
        isDefault: plan?.isDefault || false,
        isActive: plan?.isActive !== false,
      });
    }
  }, [open, plan, reset]);

  const onSubmit = async (data: OffboardingPlanFormData) => {
    setLoading(true);
    try {
      if (plan) {
        await offboardingApi.updateOffboardingPlan(plan.id, data);
        toast.success('Offboarding plan updated successfully');
      } else {
        await offboardingApi.createOffboardingPlan(data);
        toast.success('Offboarding plan created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save offboarding plan');
    } finally {
      setLoading(false);
    }
  };

  const isDefault = watch('isDefault');
  const isActive = watch('isActive');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? 'Edit Offboarding Plan' : 'Create Offboarding Plan'}</DialogTitle>
          <DialogDescription>
            {plan ? 'Update the offboarding plan details' : 'Create a new offboarding plan for departing employees'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="e.g., Standard Offboarding Plan"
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
              placeholder="Describe the offboarding plan..."
              rows={3}
            />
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

