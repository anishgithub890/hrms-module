'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { salesProcessApi, SalesProcessStage } from '@/lib/api/sales-process';
import toast from 'react-hot-toast';
import { useState } from 'react';

const stageSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().or(z.literal('')),
  order: z.number().min(0, 'Order must be 0 or greater'),
  probability: z.number().min(0).max(100).optional().or(z.literal('')),
  isRequired: z.boolean(),
});

type StageFormData = z.infer<typeof stageSchema>;

interface SalesProcessStageFormProps {
  processId: string;
  stage?: SalesProcessStage | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function SalesProcessStageForm({ processId, stage, onSuccess, onCancel }: SalesProcessStageFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<StageFormData>({
    resolver: zodResolver(stageSchema),
    defaultValues: {
      name: stage?.name || '',
      description: stage?.description || '',
      order: stage?.order ?? 0,
      probability: stage?.probability ?? undefined,
      isRequired: stage?.isRequired ?? false,
    },
  });

  const isRequired = watch('isRequired');

  const onSubmit = async (data: StageFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        description: data.description || undefined,
        probability: data.probability || undefined,
      };

      if (stage) {
        await salesProcessApi.updateSalesProcessStage(stage.id, submitData);
        toast.success('Stage updated successfully');
      } else {
        await salesProcessApi.createSalesProcessStage(processId, submitData);
        toast.success('Stage created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save stage');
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="order">Order *</Label>
          <Input
            id="order"
            type="number"
            {...register('order', { valueAsNumber: true })}
            min={0}
          />
          {errors.order && <p className="text-sm text-destructive">{errors.order.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="probability">Probability (%)</Label>
          <Input
            id="probability"
            type="number"
            {...register('probability', { valueAsNumber: true })}
            min={0}
            max={100}
          />
          {errors.probability && <p className="text-sm text-destructive">{errors.probability.message}</p>}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isRequired"
          checked={isRequired}
          onCheckedChange={(checked) => setValue('isRequired', checked)}
        />
        <Label htmlFor="isRequired">Required Stage</Label>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : stage ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

