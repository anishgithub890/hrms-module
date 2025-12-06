'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';

const companySchema = z.object({
  name: z.string().min(2, 'Company name is required'),
  slug: z.string().min(2, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
  zipCode: z.string().optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
  taxId: z.string().optional().or(z.literal('')),
  maxUsers: z.number().min(1, 'User limit must be at least 1'),
  subscriptionPlan: z.enum(['basic', 'premium', 'enterprise']),
  licenseExpiryDate: z.string().optional().or(z.literal('')),
  currency: z.string().optional().or(z.literal('AED')),
});

type CompanyFormData = z.infer<typeof companySchema>;

interface CompanyFormProps {
  company?: Company | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CompanyForm({ company, onSuccess, onCancel }: CompanyFormProps) {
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
          phone: company.phone || '',
          address: company.address || '',
          city: company.city || '',
          state: company.state || '',
          country: company.country || '',
          zipCode: company.zipCode || '',
          website: company.website || '',
          taxId: company.taxId || '',
          maxUsers: company.maxUsers,
          subscriptionPlan: company.subscriptionPlan as 'basic' | 'premium' | 'enterprise',
          licenseExpiryDate: company.licenseExpiryDate
            ? formatDateToLocalString(new Date(company.licenseExpiryDate))
            : '',
          currency: company.currency || 'AED',
        }
      : {
          maxUsers: 10,
          subscriptionPlan: 'basic',
          currency: 'AED',
        },
  });

  const subscriptionPlan = watch('subscriptionPlan');

  const onSubmit = async (data: CompanyFormData) => {
    setIsLoading(true);
    try {
      const payload: any = {
        ...data,
        licenseExpiryDate: data.licenseExpiryDate ? new Date(data.licenseExpiryDate) : undefined,
      };

      // Remove empty strings
      Object.keys(payload).forEach((key) => {
        if (payload[key] === '') {
          delete payload[key];
        }
      });

      if (company) {
        await companyApi.updateCompany(company.id, payload);
        toast.success('Company updated successfully');
      } else {
        await companyApi.createCompany(payload);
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Company Name *</Label>
          <Input
            id="name"
            {...register('name')}
            disabled={!!company} // Can't change name after creation
            placeholder="Acme Corporation"
          />
          {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <Label htmlFor="slug">Slug *</Label>
          <Input
            id="slug"
            {...register('slug')}
            disabled={!!company} // Can't change slug after creation
            placeholder="acme-corp"
          />
          {errors.slug && <p className="text-sm text-destructive mt-1">{errors.slug.message}</p>}
        </div>

        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            {...register('email')}
            placeholder="contact@acme.com"
          />
          {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            {...register('phone')}
            placeholder="+1 234 567 8900"
          />
        </div>

        <div>
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            {...register('website')}
            placeholder="https://www.acme.com"
          />
        </div>

        <div>
          <Label htmlFor="taxId">Tax ID</Label>
          <Input
            id="taxId"
            {...register('taxId')}
            placeholder="TAX123456"
          />
        </div>

        <div>
          <Label htmlFor="maxUsers">Max Users *</Label>
          <Input
            id="maxUsers"
            type="number"
            {...register('maxUsers', { valueAsNumber: true })}
            min={1}
          />
          {errors.maxUsers && <p className="text-sm text-destructive mt-1">{errors.maxUsers.message}</p>}
        </div>

        <div>
          <Label htmlFor="subscriptionPlan">Subscription Plan *</Label>
          <Select
            value={watch('subscriptionPlan')}
            onValueChange={(value) => setValue('subscriptionPlan', value as 'basic' | 'premium' | 'enterprise')}
          >
            <SelectTrigger id="subscriptionPlan">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="premium">Premium</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
          {errors.subscriptionPlan && <p className="text-sm text-destructive mt-1">{errors.subscriptionPlan.message}</p>}
        </div>

        <div>
          <Label htmlFor="licenseExpiryDate">License Expiry Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="licenseExpiryDate"
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !watch('licenseExpiryDate') && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {watch('licenseExpiryDate') ? (
                  format(new Date(watch('licenseExpiryDate')!), "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={watch('licenseExpiryDate') ? parseLocalDateString(watch('licenseExpiryDate')!) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('licenseExpiryDate', formatDateToLocalString(date), { shouldValidate: true });
                  } else {
                    setValue('licenseExpiryDate', '', { shouldValidate: true });
                  }
                }}
                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.licenseExpiryDate && (
            <p className="text-sm text-destructive mt-1">{errors.licenseExpiryDate.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="currency">Currency</Label>
          <Select
            value={watch('currency') || 'AED'}
            onValueChange={(value) => setValue('currency', value)}
          >
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AED">AED - UAE Dirham</SelectItem>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="EUR">EUR - Euro</SelectItem>
              <SelectItem value="GBP">GBP - British Pound</SelectItem>
              <SelectItem value="SAR">SAR - Saudi Riyal</SelectItem>
              <SelectItem value="INR">INR - Indian Rupee</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="address">Address</Label>
        <Textarea
          id="address"
          {...register('address')}
          placeholder="123 Main Street"
          rows={2}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            {...register('city')}
            placeholder="New York"
          />
        </div>

        <div>
          <Label htmlFor="state">State/Province</Label>
          <Input
            id="state"
            {...register('state')}
            placeholder="NY"
          />
        </div>

        <div>
          <Label htmlFor="zipCode">Zip Code</Label>
          <Input
            id="zipCode"
            {...register('zipCode')}
            placeholder="10001"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="country">Country</Label>
        <Input
          id="country"
          {...register('country')}
          placeholder="United States"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : company ? 'Update Company' : 'Create Company'}
        </Button>
      </div>
    </form>
  );
}

