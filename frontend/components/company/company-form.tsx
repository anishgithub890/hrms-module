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
import { SUPPORTED_CURRENCIES } from '@/lib/utils/currency';
import { formatDateToLocalString } from '@/lib/utils/date';

// Schema for super admin (all fields)
const fullCompanySchema = z.object({
  name: z.string().min(2, 'Company name is required'),
  slug: z.string().min(2, 'Slug is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
  zipCode: z.string().optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
  logo: z.string().optional().or(z.literal('')),
  taxId: z.string().optional().or(z.literal('')),
  maxUsers: z.number().min(1, 'User limit must be at least 1'),
  subscriptionPlan: z.enum(['basic', 'premium', 'enterprise']),
  licenseExpiryDate: z.string().optional().or(z.literal('')),
  isActive: z.boolean().optional(),
});

// Schema for company admin (limited fields)
const companyAdminSchema = z.object({
  phone: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
  zipCode: z.string().optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
  logo: z.string().optional().or(z.literal('')),
  taxId: z.string().optional().or(z.literal('')),
  currency: z.string().optional().or(z.literal('')),
});

type FullCompanyFormData = z.infer<typeof fullCompanySchema>;
type CompanyAdminFormData = z.infer<typeof companyAdminSchema>;
type CompanyFormData = FullCompanyFormData | CompanyAdminFormData;

interface CompanyFormProps {
  company?: Company | null;
  onSuccess: () => void;
  isCompanyAdmin?: boolean; // If true, only show editable fields for company admin
}

export function CompanyForm({ company, onSuccess, isCompanyAdmin = false }: CompanyFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CompanyFormData>({
    resolver: zodResolver(isCompanyAdmin ? companyAdminSchema : fullCompanySchema),
    defaultValues: company
      ? isCompanyAdmin
        ? {
            phone: company.phone,
            address: company.address,
            city: company.city,
            state: company.state,
            country: company.country,
            zipCode: company.zipCode,
            website: company.website,
            logo: company.logo,
            taxId: company.taxId,
            currency: company.currency || 'AED',
          }
        : {
            name: company.name,
            slug: company.slug,
            email: company.email,
            phone: company.phone,
            address: company.address,
            city: company.city,
            state: company.state,
            country: company.country,
            zipCode: company.zipCode,
            website: company.website,
            logo: company.logo,
            taxId: company.taxId,
            maxUsers: company.maxUsers,
            subscriptionPlan: company.subscriptionPlan,
            licenseExpiryDate: company.licenseExpiryDate
              ? formatDateToLocalString(new Date(company.licenseExpiryDate))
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
      // Clean up empty strings to undefined for optional fields
      const cleanData = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [
          key,
          value === '' || value === null ? undefined : value,
        ])
      ) as CompanyFormData;

      if (isCompanyAdmin && company) {
        // Company admin can only update limited fields
        await companyApi.updateMyCompany(cleanData as CompanyAdminFormData);
        toast.success('Company updated successfully');
      } else if (company) {
        // Super admin updating company
        await companyApi.updateCompany(company.id, cleanData as FullCompanyFormData);
        toast.success('Company updated successfully');
      } else {
        // Super admin creating new company
        await companyApi.createCompany(cleanData as FullCompanyFormData);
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
      {!isCompanyAdmin && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Company Name *</Label>
              <Input id="name" {...register('name' as keyof CompanyFormData)} />
              {(errors as any).name && <p className="text-sm text-destructive">{(errors as any).name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input id="slug" {...register('slug' as keyof CompanyFormData)} placeholder="company-slug" />
              {(errors as any).slug && <p className="text-sm text-destructive">{(errors as any).slug.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" {...register('email' as keyof CompanyFormData)} />
              {(errors as any).email && <p className="text-sm text-destructive">{(errors as any).email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register('phone')} />
            </div>
          </div>
        </>
      )}

      {isCompanyAdmin && (
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register('phone')} />
        </div>
      )}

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
          <Label htmlFor="website">Website</Label>
          <Input id="website" {...register('website')} placeholder="https://example.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="logo">Logo URL</Label>
          <Input id="logo" {...register('logo')} placeholder="https://example.com/logo.png" />
        </div>
      </div>

      {isCompanyAdmin && (
        <div className="space-y-2">
          <Label htmlFor="taxId">Tax ID</Label>
          <Input id="taxId" {...register('taxId')} placeholder="Enter tax identification number" />
        </div>
      )}

      {!isCompanyAdmin && (
        <div className="space-y-2">
          <Label htmlFor="taxId">Tax ID</Label>
          <Input id="taxId" {...register('taxId' as keyof CompanyFormData)} placeholder="Enter tax identification number" />
        </div>
      )}

      {!isCompanyAdmin && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxUsers">Max Users *</Label>
              <Input
                id="maxUsers"
                type="number"
                {...register('maxUsers' as keyof CompanyFormData, { valueAsNumber: true })}
              />
              {(errors as any).maxUsers && (
                <p className="text-sm text-destructive">{(errors as any).maxUsers.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="subscriptionPlan">Subscription Plan *</Label>
              <Select
                value={watch('subscriptionPlan' as any)}
                onValueChange={(value) => setValue('subscriptionPlan' as any, value as any)}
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
            <Input id="licenseExpiryDate" type="date" {...register('licenseExpiryDate' as any)} />
          </div>

          {company && (
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={watch('isActive' as any)}
                onCheckedChange={(checked) => setValue('isActive' as any, checked)}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          )}
        </>
      )}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : company ? 'Update Company' : 'Create Company'}
        </Button>
      </div>
    </form>
  );
}

