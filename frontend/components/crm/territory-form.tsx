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
import { territoryApi, Territory } from '@/lib/api/territory';
import { authApi } from '@/lib/api/auth';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { User } from '@/lib/types';

const territorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  code: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  type: z.string().min(1, 'Type is required'),
  parentId: z.string().optional().or(z.literal('')),
  managerId: z.string().optional().or(z.literal('')),
  isActive: z.boolean(),
});

type TerritoryFormData = z.infer<typeof territorySchema>;

interface TerritoryFormProps {
  territory?: Territory | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function TerritoryForm({ territory, onSuccess, onCancel }: TerritoryFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<TerritoryFormData>({
    resolver: zodResolver(territorySchema),
    defaultValues: {
      name: territory?.name || '',
      code: territory?.code || '',
      description: territory?.description || '',
      type: territory?.type || 'geographic',
      parentId: territory?.parentId || '',
      managerId: territory?.managerId || '',
      isActive: territory?.isActive ?? true,
    },
  });

  const parentId = watch('parentId');
  const managerId = watch('managerId');
  const isActive = watch('isActive');

  // Convert empty string to "none" for Select component
  const parentIdValue = parentId || 'none';
  const managerIdValue = managerId || 'none';

  useEffect(() => {
    Promise.all([
      territoryApi.getTerritories({ limit: 100 }).catch(() => ({ data: [] })),
      authApi.getCompanyUsers({ page: 1, limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([territoriesRes, usersRes]) => {
      setTerritories(territoriesRes.data || []);
      setUsers(usersRes.data || []);
    });
  }, []);

  const onSubmit = async (data: TerritoryFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        code: data.code || undefined,
        description: data.description || undefined,
        parentId: data.parentId || undefined,
        managerId: data.managerId || undefined,
      };

      if (territory) {
        await territoryApi.updateTerritory(territory.id, submitData);
        toast.success('Territory updated successfully');
      } else {
        await territoryApi.createTerritory(submitData);
        toast.success('Territory created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save territory');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter out current territory from parent options
  const availableParents = territories.filter(t => t.id !== territory?.id);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="code">Code</Label>
          <Input id="code" {...register('code')} placeholder="Territory code" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type *</Label>
          <Select
            value={watch('type')}
            onValueChange={(value) => setValue('type', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="geographic">Geographic</SelectItem>
              <SelectItem value="industry">Industry</SelectItem>
              <SelectItem value="product">Product</SelectItem>
              <SelectItem value="account">Account</SelectItem>
            </SelectContent>
          </Select>
          {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="parentId">Parent Territory</Label>
          <Select
            value={parentIdValue}
            onValueChange={(value) => setValue('parentId', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select parent territory" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {availableParents.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="managerId">Territory Manager</Label>
        <Select
          value={managerIdValue}
          onValueChange={(value) => setValue('managerId', value === 'none' ? '' : value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select manager" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {users.map((user) => (
              <SelectItem key={user.id} value={user.id}>
                {user.firstName} {user.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={isActive}
          onCheckedChange={(checked) => setValue('isActive', checked)}
        />
        <Label htmlFor="isActive">Active</Label>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : territory ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

