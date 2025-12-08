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
import { leadScoringRoutingApi, LeadRoutingRule } from '@/lib/api/lead-scoring-routing';
import { territoryApi } from '@/lib/api/territory';
import { authApi } from '@/lib/api/auth';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Territory, User } from '@/lib/types';

const routingRuleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().or(z.literal('')),
  criteria: z.string().min(1, 'Criteria is required'), // JSON string
  routingType: z.string().min(1, 'Routing type is required'),
  assignToId: z.string().optional().or(z.literal('')),
  territoryId: z.string().optional().or(z.literal('')),
  isActive: z.boolean(),
  priority: z.number().min(0),
});

type RoutingRuleFormData = z.infer<typeof routingRuleSchema>;

interface LeadRoutingRuleFormProps {
  rule?: LeadRoutingRule | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function LeadRoutingRuleForm({ rule, onSuccess, onCancel }: LeadRoutingRuleFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RoutingRuleFormData>({
    resolver: zodResolver(routingRuleSchema),
    defaultValues: {
      name: rule?.name || '',
      description: rule?.description || '',
      criteria: rule?.criteria ? JSON.stringify(rule.criteria, null, 2) : '{}',
      routingType: rule?.routingType || 'round_robin',
      assignToId: rule?.assignToId || '',
      territoryId: rule?.territoryId || '',
      isActive: rule?.isActive ?? true,
      priority: rule?.priority || 0,
    },
  });

  const routingType = watch('routingType');
  const assignToId = watch('assignToId');
  const territoryId = watch('territoryId');
  const isActive = watch('isActive');

  useEffect(() => {
    Promise.all([
      territoryApi.getTerritories({ limit: 100 }).catch(() => ({ data: [] })),
      authApi.getCompanyUsers({ page: 1, limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([territoriesRes, usersRes]) => {
      setTerritories(territoriesRes.data || []);
      setUsers(usersRes.data || []);
    });
  }, []);

  const onSubmit = async (data: RoutingRuleFormData) => {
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
        assignToId: data.assignToId || undefined,
        territoryId: data.territoryId || undefined,
      };

      if (rule) {
        await leadScoringRoutingApi.updateLeadRoutingRule(rule.id, submitData);
        toast.success('Lead routing rule updated successfully');
      } else {
        await leadScoringRoutingApi.createLeadRoutingRule(submitData);
        toast.success('Lead routing rule created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save lead routing rule');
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
          <Label htmlFor="routingType">Routing Type *</Label>
          <Select
            value={routingType}
            onValueChange={(value) => setValue('routingType', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="round_robin">Round Robin</SelectItem>
              <SelectItem value="assign_to_user">Assign to User</SelectItem>
              <SelectItem value="assign_to_territory">Assign to Territory</SelectItem>
            </SelectContent>
          </Select>
          {errors.routingType && <p className="text-sm text-destructive">{errors.routingType.message}</p>}
        </div>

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
      </div>

      {routingType === 'assign_to_user' && (
        <div className="space-y-2">
          <Label htmlFor="assignToId">Assign To User *</Label>
          <Select
            value={assignToId || undefined}
            onValueChange={(value) => setValue('assignToId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select user" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.assignToId && <p className="text-sm text-destructive">{errors.assignToId.message}</p>}
        </div>
      )}

      {routingType === 'assign_to_territory' && (
        <div className="space-y-2">
          <Label htmlFor="territoryId">Assign To Territory *</Label>
          <Select
            value={territoryId || undefined}
            onValueChange={(value) => setValue('territoryId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select territory" />
            </SelectTrigger>
            <SelectContent>
              {territories.map((territory) => (
                <SelectItem key={territory.id} value={territory.id}>
                  {territory.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.territoryId && <p className="text-sm text-destructive">{errors.territoryId.message}</p>}
        </div>
      )}

      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={isActive}
          onCheckedChange={(checked) => setValue('isActive', checked)}
        />
        <Label htmlFor="isActive">Active</Label>
      </div>

      <div className="space-y-2">
        <Label htmlFor="criteria">Criteria (JSON) *</Label>
        <Textarea
          id="criteria"
          {...register('criteria')}
          rows={8}
          className="font-mono text-sm"
          placeholder='{"field": "source", "operator": "equals", "value": "website"}'
        />
        {errors.criteria && <p className="text-sm text-destructive">{errors.criteria.message}</p>}
        <p className="text-xs text-muted-foreground">
          Enter JSON criteria for routing leads. Example: {"{"}"field": "source", "operator": "equals", "value": "website{"}"}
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

