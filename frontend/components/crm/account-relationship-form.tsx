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
import { accountContactRelationshipsApi, AccountRelationship } from '@/lib/api/account-contact-relationships';
import { crmApi } from '@/lib/api/crm';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Account } from '@/lib/types';

const accountRelationshipSchema = z.object({
  accountId: z.string().min(1, 'Account is required'),
  relatedAccountId: z.string().min(1, 'Related account is required'),
  relationshipType: z.string().min(1, 'Relationship type is required'),
  description: z.string().optional().or(z.literal('')),
  isActive: z.boolean(),
}).refine((data) => data.accountId !== data.relatedAccountId, {
  message: 'Account cannot be related to itself',
  path: ['relatedAccountId'],
});

type AccountRelationshipFormData = z.infer<typeof accountRelationshipSchema>;

interface AccountRelationshipFormProps {
  relationship?: AccountRelationship | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function AccountRelationshipForm({ relationship, onSuccess, onCancel }: AccountRelationshipFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AccountRelationshipFormData>({
    resolver: zodResolver(accountRelationshipSchema),
    defaultValues: {
      accountId: relationship?.accountId || '',
      relatedAccountId: relationship?.relatedAccountId || '',
      relationshipType: relationship?.relationshipType || 'partner',
      description: relationship?.description || '',
      isActive: relationship?.isActive ?? true,
    },
  });

  const accountId = watch('accountId');
  const relatedAccountId = watch('relatedAccountId');
  const isActive = watch('isActive');

  useEffect(() => {
    crmApi.getAccounts({ limit: 100 }).then((response) => {
      setAccounts(response.data || []);
    }).catch(() => {
      setAccounts([]);
    });
  }, []);

  // Filter out selected account from related accounts
  const availableRelatedAccounts = accounts.filter(a => a.id !== accountId);

  const onSubmit = async (data: AccountRelationshipFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        description: data.description || undefined,
      };

      if (relationship) {
        await accountContactRelationshipsApi.updateAccountRelationship(relationship.id, submitData);
        toast.success('Account relationship updated successfully');
      } else {
        await accountContactRelationshipsApi.createAccountRelationship(submitData);
        toast.success('Account relationship created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save account relationship');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accountId">Account *</Label>
          <Select
            value={accountId || undefined}
            onValueChange={(value) => setValue('accountId', value, { shouldValidate: true })}
            disabled={!!relationship}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.accountId && <p className="text-sm text-destructive">{errors.accountId.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="relatedAccountId">Related Account *</Label>
          <Select
            value={relatedAccountId || undefined}
            onValueChange={(value) => setValue('relatedAccountId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select related account" />
            </SelectTrigger>
            <SelectContent>
              {availableRelatedAccounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.relatedAccountId && <p className="text-sm text-destructive">{errors.relatedAccountId.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="relationshipType">Relationship Type *</Label>
        <Select
          value={watch('relationshipType')}
          onValueChange={(value) => setValue('relationshipType', value, { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="parent">Parent</SelectItem>
            <SelectItem value="subsidiary">Subsidiary</SelectItem>
            <SelectItem value="partner">Partner</SelectItem>
            <SelectItem value="competitor">Competitor</SelectItem>
            <SelectItem value="vendor">Vendor</SelectItem>
            <SelectItem value="customer">Customer</SelectItem>
            <SelectItem value="supplier">Supplier</SelectItem>
            <SelectItem value="affiliate">Affiliate</SelectItem>
          </SelectContent>
        </Select>
        {errors.relationshipType && <p className="text-sm text-destructive">{errors.relationshipType.message}</p>}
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
          {isLoading ? 'Saving...' : relationship ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

