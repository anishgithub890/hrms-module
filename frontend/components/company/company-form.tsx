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
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState } from 'react';

const companySchema = z.object({
  name: z.string().min(2, 'Company name is required'),
  slug: z.string().min(2, 'Slug is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  zipCode: z.string().optional(),
  maxUsers: z.number().min(1, 'User limit must be at least 1'),
  subscriptionPlan: z.enum(['basic', 'premium', 'enterprise']),
  licenseExpiryDate: z.string().optional(),
  isActive: z.boolean().optional(),
});

type CompanyFormData = z.infer<typeof companySchema>;

interface CompanyFormProps {
  company?: Company | null;
  onSuccess: () => void;
}

export function CompanyForm({ company, onSuccess }: CompanyFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: company
      ? {
          name: company.name,
          slug: company.slug,
          email: company.email,
          phone: company.phone,
          address: company.address,
          city: company.city,
          state: company.state,
          country: company.country,
          zipCode: company.zipCode,
          maxUsers: company.maxUsers,
          subscriptionPlan: company.subscriptionPlan,
          licenseExpiryDate: company.licenseExpiryDate
            ? new Date(company.licenseExpiryDate).toISOString().split('T')[0]
            : undefined,
          isActive: company.isActive,
        }
      : {
          maxUsers: 10,
          subscriptionPlan: 'basic',
          isActive: true,
        },
  });

  const onSubmit = async (data: CompanyFormData) => {
    setIsLoading(true);
    try {
      if (company) {
        await companyApi.updateCompany(company.id, data);
        toast.success('Company updated successfully');
      } else {
        await companyApi.createCompany(data);
        toast.success('Company created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save company');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Company Name *</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug *</Label>
          <Input id="slug" {...register('slug')} placeholder="company-slug" />
          {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input id="email" type="email" {...register('email')} />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register('phone')} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input id="address" {...register('address')} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" {...register('city')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input id="state" {...register('state')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="zipCode">Zip Code</Label>
          <Input id="zipCode" {...register('zipCode')} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>
        <Input id="country" {...register('country')} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="maxUsers">Max Users *</Label>
          <Input
            id="maxUsers"
            type="number"
            {...register('maxUsers', { valueAsNumber: true })}
          />
          {errors.maxUsers && (
            <p className="text-sm text-destructive">{errors.maxUsers.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="subscriptionPlan">Subscription Plan *</Label>
          <Select
            value={watch('subscriptionPlan')}
            onValueChange={(value) => setValue('subscriptionPlan', value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select plan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="premium">Premium</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="licenseExpiryDate">License Expiry Date</Label>
        <Input id="licenseExpiryDate" type="date" {...register('licenseExpiryDate')} />
      </div>

      {company && (
        <div className="flex items-center space-x-2">
          <Switch
            id="isActive"
            checked={watch('isActive')}
            onCheckedChange={(checked) => setValue('isActive', checked)}
          />
          <Label htmlFor="isActive">Active</Label>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : company ? 'Update Company' : 'Create Company'}
        </Button>
      </div>
    </form>
  );
}

