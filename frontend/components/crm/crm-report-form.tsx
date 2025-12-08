'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { crmAnalyticsApi, CrmReport } from '@/lib/api/crm-analytics';
import toast from 'react-hot-toast';
import { useState } from 'react';

const reportSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.string().min(1, 'Type is required'),
  description: z.string().optional().or(z.literal('')),
  isPublic: z.boolean(),
});

type ReportFormData = z.infer<typeof reportSchema>;

interface CrmReportFormProps {
  report?: CrmReport | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function CrmReportForm({ report, onSuccess, onCancel }: CrmReportFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      name: report?.name || '',
      type: report?.type || 'sales',
      description: report?.description || '',
      isPublic: report?.isPublic ?? false,
    },
  });

  const type = watch('type');
  const isPublic = watch('isPublic');

  const onSubmit = async (data: ReportFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        description: data.description || undefined,
      };

      if (report) {
        await crmAnalyticsApi.updateCrmReport(report.id, submitData);
        toast.success('Report updated successfully');
      } else {
        await crmAnalyticsApi.createCrmReport(submitData);
        toast.success('Report created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save report');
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
        <Label htmlFor="type">Type *</Label>
        <Select
          value={type}
          onValueChange={(value) => setValue('type', value, { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sales">Sales</SelectItem>
            <SelectItem value="pipeline">Pipeline</SelectItem>
            <SelectItem value="revenue">Revenue</SelectItem>
            <SelectItem value="conversion">Conversion</SelectItem>
            <SelectItem value="activity">Activity</SelectItem>
            <SelectItem value="performance">Performance</SelectItem>
          </SelectContent>
        </Select>
        {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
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
          {isLoading ? 'Saving...' : report ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

