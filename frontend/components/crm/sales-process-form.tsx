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
import { salesProcessApi, SalesProcess } from '@/lib/api/sales-process';
import toast from 'react-hot-toast';
import { useState } from 'react';

const salesProcessSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().or(z.literal('')),
  entityType: z.string().optional(),
  isActive: z.boolean(),
  isDefault: z.boolean(),
});

type SalesProcessFormData = z.infer<typeof salesProcessSchema>;

interface SalesProcessFormProps {
  process?: SalesProcess | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function SalesProcessForm({ process, onSuccess, onCancel }: SalesProcessFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<SalesProcessFormData>({
    resolver: zodResolver(salesProcessSchema),
    defaultValues: {
      name: process?.name || '',
      description: process?.description || '',
      entityType: process?.entityType || 'deal',
      isActive: process?.isActive ?? true,
      isDefault: process?.isDefault ?? false,
    },
  });

  const entityType = watch('entityType');
  const isActive = watch('isActive');
  const isDefault = watch('isDefault');

  const onSubmit = async (data: SalesProcessFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        description: data.description || undefined,
        entityType: data.entityType || undefined,
      };

      if (process) {
        await salesProcessApi.updateSalesProcess(process.id, submitData);
        toast.success('Sales process updated successfully');
      } else {
        await salesProcessApi.createSalesProcess(submitData);
        toast.success('Sales process created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save sales process');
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

      <div className="space-y-2">
        <Label htmlFor="entityType">Entity Type</Label>
        <Select
          value={entityType || 'deal'}
          onValueChange={(value) => setValue('entityType', value, { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="deal">Deal</SelectItem>
            <SelectItem value="opportunity">Opportunity</SelectItem>
            <SelectItem value="lead">Lead</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={isActive}
          onCheckedChange={(checked) => setValue('isActive', checked)}
        />
        <Label htmlFor="isActive">Active</Label>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isDefault"
          checked={isDefault}
          onCheckedChange={(checked) => setValue('isDefault', checked)}
        />
        <Label htmlFor="isDefault">Set as Default</Label>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : process ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

