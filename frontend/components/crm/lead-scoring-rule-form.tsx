'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { leadScoringRoutingApi, LeadScoringRule } from '@/lib/api/lead-scoring-routing';
import toast from 'react-hot-toast';
import { useState } from 'react';

const scoringRuleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().or(z.literal('')),
  criteria: z.string().min(1, 'Criteria is required'), // JSON string
  isActive: z.boolean(),
  priority: z.number().min(0),
});

type ScoringRuleFormData = z.infer<typeof scoringRuleSchema>;

interface LeadScoringRuleFormProps {
  rule?: LeadScoringRule | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function LeadScoringRuleForm({ rule, onSuccess, onCancel }: LeadScoringRuleFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ScoringRuleFormData>({
    resolver: zodResolver(scoringRuleSchema),
    defaultValues: {
      name: rule?.name || '',
      description: rule?.description || '',
      criteria: rule?.criteria ? JSON.stringify(rule.criteria, null, 2) : '{}',
      isActive: rule?.isActive ?? true,
      priority: rule?.priority || 0,
    },
  });

  const isActive = watch('isActive');

  const onSubmit = async (data: ScoringRuleFormData) => {
    setIsLoading(true);
    try {
      let criteria;
      try {
        criteria = JSON.parse(data.criteria);
      } catch (e) {
        toast.error('Invalid JSON in criteria field');
        setIsLoading(false);
        return;
      }

      const submitData = {
        ...data,
        criteria,
        description: data.description || undefined,
      };

      if (rule) {
        await leadScoringRoutingApi.updateLeadScoringRule(rule.id, submitData);
        toast.success('Lead scoring rule updated successfully');
      } else {
        await leadScoringRoutingApi.createLeadScoringRule(submitData);
        toast.success('Lead scoring rule created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save lead scoring rule');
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
        <Textarea id="description" {...register('description')} rows={2} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="priority">Priority *</Label>
          <Input
            id="priority"
            type="number"
            min="0"
            {...register('priority', { valueAsNumber: true })}
          />
          {errors.priority && <p className="text-sm text-destructive">{errors.priority.message}</p>}
        </div>

        <div className="flex items-center space-x-2 pt-8">
          <Switch
            id="isActive"
            checked={isActive}
            onCheckedChange={(checked) => setValue('isActive', checked)}
          />
          <Label htmlFor="isActive">Active</Label>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="criteria">Criteria (JSON) *</Label>
        <Textarea
          id="criteria"
          {...register('criteria')}
          rows={8}
          className="font-mono text-sm"
          placeholder='{"field": "value", "operator": "equals", "points": 10}'
        />
        {errors.criteria && <p className="text-sm text-destructive">{errors.criteria.message}</p>}
        <p className="text-xs text-muted-foreground">
          Enter JSON criteria for scoring leads. Example: {"{"}"field": "source", "operator": "equals", "value": "website", "points": 10{"}"}
        </p>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : rule ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

