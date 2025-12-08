'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { crmAnalyticsApi, CrmDashboard } from '@/lib/api/crm-analytics';
import toast from 'react-hot-toast';
import { useState } from 'react';

const dashboardSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().or(z.literal('')),
  isDefault: z.boolean(),
  isPublic: z.boolean(),
});

type DashboardFormData = z.infer<typeof dashboardSchema>;

interface CrmDashboardFormProps {
  dashboard?: CrmDashboard | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function CrmDashboardForm({ dashboard, onSuccess, onCancel }: CrmDashboardFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<DashboardFormData>({
    resolver: zodResolver(dashboardSchema),
    defaultValues: {
      name: dashboard?.name || '',
      description: dashboard?.description || '',
      isDefault: dashboard?.isDefault ?? false,
      isPublic: dashboard?.isPublic ?? false,
    },
  });

  const isDefault = watch('isDefault');
  const isPublic = watch('isPublic');

  const onSubmit = async (data: DashboardFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        description: data.description || undefined,
      };

      if (dashboard) {
        await crmAnalyticsApi.updateCrmDashboard(dashboard.id, submitData);
        toast.success('Dashboard updated successfully');
      } else {
        await crmAnalyticsApi.createCrmDashboard(submitData);
        toast.success('Dashboard created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" {...register('name')} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isDefault"
          checked={isDefault}
          onCheckedChange={(checked) => setValue('isDefault', checked)}
        />
        <Label htmlFor="isDefault">Set as Default</Label>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isPublic"
          checked={isPublic}
          onCheckedChange={(checked) => setValue('isPublic', checked)}
        />
        <Label htmlFor="isPublic">Public (visible to all users)</Label>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : dashboard ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

