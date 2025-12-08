'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { crmAnalyticsApi, CrmDashboardWidget } from '@/lib/api/crm-analytics';
import toast from 'react-hot-toast';
import { useState } from 'react';

const widgetSchema = z.object({
  type: z.string().min(1, 'Type is required'),
  title: z.string().min(1, 'Title is required'),
});

type WidgetFormData = z.infer<typeof widgetSchema>;

interface CrmDashboardWidgetFormProps {
  dashboardId: string;
  widget?: CrmDashboardWidget | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function CrmDashboardWidgetForm({ dashboardId, widget, onSuccess, onCancel }: CrmDashboardWidgetFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<WidgetFormData>({
    resolver: zodResolver(widgetSchema),
    defaultValues: {
      type: widget?.type || 'chart',
      title: widget?.title || '',
    },
  });

  const type = watch('type');

  const onSubmit = async (data: WidgetFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
      };

      if (widget) {
        await crmAnalyticsApi.updateCrmDashboardWidget(widget.id, submitData);
        toast.success('Widget updated successfully');
      } else {
        await crmAnalyticsApi.createCrmDashboardWidget(dashboardId, submitData);
        toast.success('Widget created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save widget');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Type *</Label>
        <Select
          value={type}
          onValueChange={(value) => setValue('type', value, { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="chart">Chart</SelectItem>
            <SelectItem value="table">Table</SelectItem>
            <SelectItem value="metric">Metric</SelectItem>
            <SelectItem value="list">List</SelectItem>
            <SelectItem value="funnel">Funnel</SelectItem>
            <SelectItem value="pie">Pie Chart</SelectItem>
            <SelectItem value="bar">Bar Chart</SelectItem>
            <SelectItem value="line">Line Chart</SelectItem>
          </SelectContent>
        </Select>
        {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : widget ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

