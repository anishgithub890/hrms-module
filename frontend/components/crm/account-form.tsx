'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { crmApi } from '@/lib/api/crm';
import { Account } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { useEffect } from 'react';

const accountSchema = z.object({
  name: z.string().min(2, 'Account name is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  industry: z.string().optional().or(z.literal('')),
  type: z.string().optional().or(z.literal('')),
  annualRevenue: z.number().optional(),
  employees: z.number().optional(),
  address: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
  zipCode: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  // Enterprise CRM fields
  parentAccountId: z.string().optional().or(z.literal('')),
  ownership: z.string().optional().or(z.literal('')),
  tickerSymbol: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  sicCode: z.string().optional().or(z.literal('')),
  naicsCode: z.string().optional().or(z.literal('')),
  billingAddress: z.string().optional().or(z.literal('')),
  billingCity: z.string().optional().or(z.literal('')),
  billingState: z.string().optional().or(z.literal('')),
  billingCountry: z.string().optional().or(z.literal('')),
  billingZipCode: z.string().optional().or(z.literal('')),
  shippingAddress: z.string().optional().or(z.literal('')),
  shippingCity: z.string().optional().or(z.literal('')),
  shippingState: z.string().optional().or(z.literal('')),
  shippingCountry: z.string().optional().or(z.literal('')),
  shippingZipCode: z.string().optional().or(z.literal('')),
  lastContactedAt: z.string().optional().or(z.literal('')),
  nextFollowUpDate: z.string().optional().or(z.literal('')),
});

type AccountFormData = z.infer<typeof accountSchema>;

interface AccountFormProps {
  account?: Account | null;
  onSuccess: () => void;
}

export function AccountForm({ account, onSuccess }: AccountFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);

  useEffect(() => {
    // Fetch accounts for parent account dropdown
    crmApi.getAccounts().then((res) => {
      setAccounts(res.data || []);
    }).catch(() => {
      // Silently fail
    });
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: account
      ? {
          name: account.name,
          email: account.email,
          phone: account.phone,
          website: account.website,
          industry: account.industry,
          type: account.type,
          annualRevenue: account.annualRevenue,
          employees: account.employeeCount,
          address: account.address,
          city: account.city,
          state: account.state,
          country: account.country,
          zipCode: account.zipCode,
          notes: account.description,
          parentAccountId: account.parentAccountId,
          ownership: account.ownership,
          tickerSymbol: account.tickerSymbol,
          description: account.description,
          sicCode: account.sicCode,
          naicsCode: account.naicsCode,
          billingAddress: account.billingAddress,
          billingCity: account.billingCity,
          billingState: account.billingState,
          billingCountry: account.billingCountry,
          billingZipCode: account.billingZipCode,
          shippingAddress: account.shippingAddress,
          shippingCity: account.shippingCity,
          shippingState: account.shippingState,
          shippingCountry: account.shippingCountry,
          shippingZipCode: account.shippingZipCode,
          lastContactedAt: account.lastContactedAt,
          nextFollowUpDate: account.nextFollowUpDate,
        }
      : {},
  });

  const onSubmit = async (data: AccountFormData) => {
    setIsLoading(true);
    try {
      // Clean up empty strings to undefined for optional fields
      const cleanData = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [
          key,
          value === '' || value === null ? undefined : value,
        ])
      ) as AccountFormData;

      const payload = {
        ...cleanData,
        employeeCount: cleanData.employees,
        description: cleanData.notes,
      };
      if (account) {
        await crmApi.updateAccount(account.id, payload);
        toast.success('Account updated successfully');
      } else {
        await crmApi.createAccount(payload);
        toast.success('Account created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Basic account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Account Name <span className="text-destructive">*</span></Label>
            <Input id="name" {...register('name')} />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register('phone')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input id="website" type="url" {...register('website')} placeholder="https://example.com" />
              {errors.website && (
                <p className="text-sm text-destructive">{errors.website.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Select
                value={watch('industry') || 'none'}
                onValueChange={(value) => setValue('industry', value === 'none' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Retail">Retail</SelectItem>
                  <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="Real Estate">Real Estate</SelectItem>
                  <SelectItem value="Services">Services</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Account Type</Label>
            <Select
              value={watch('type') || 'none'}
              onValueChange={(value) => setValue('type', value === 'none' ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="Customer">Customer</SelectItem>
                <SelectItem value="Partner">Partner</SelectItem>
                <SelectItem value="Competitor">Competitor</SelectItem>
                <SelectItem value="Prospect">Prospect</SelectItem>
                <SelectItem value="Vendor">Vendor</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Business Information */}
      <Card>
        <CardHeader>
          <CardTitle>Business Information</CardTitle>
          <CardDescription>Revenue and employee details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="annualRevenue">Annual Revenue</Label>
              <Input
                id="annualRevenue"
                type="number"
                step="0.01"
                {...register('annualRevenue', { valueAsNumber: true })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employees">Number of Employees</Label>
              <Input
                id="employees"
                type="number"
                {...register('employees', { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Address Information */}
      <Card>
        <CardHeader>
          <CardTitle>Address Information</CardTitle>
          <CardDescription>Location details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Street Address</Label>
            <Input id="address" {...register('address')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" {...register('city')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State/Province</Label>
              <Input id="state" {...register('state')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input id="country" {...register('country')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zipCode">ZIP/Postal Code</Label>
              <Input id="zipCode" {...register('zipCode')} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enterprise Details */}
      <Card>
        <CardHeader>
          <CardTitle>Enterprise Details</CardTitle>
          <CardDescription>Account hierarchy, ownership, and classification</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="parentAccountId">Parent Account</Label>
            <Select
              value={watch('parentAccountId') || 'none'}
              onValueChange={(value) => setValue('parentAccountId', value === 'none' ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select parent account (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {accounts.filter(a => a.id !== account?.id).map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ownership">Ownership</Label>
              <Select
                value={watch('ownership') || 'none'}
                onValueChange={(value) => setValue('ownership', value === 'none' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select ownership" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="Public">Public</SelectItem>
                  <SelectItem value="Private">Private</SelectItem>
                  <SelectItem value="Subsidiary">Subsidiary</SelectItem>
                  <SelectItem value="Partnership">Partnership</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tickerSymbol">Ticker Symbol</Label>
              <Input id="tickerSymbol" {...register('tickerSymbol')} placeholder="e.g., AAPL" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sicCode">SIC Code</Label>
              <Input id="sicCode" {...register('sicCode')} placeholder="Standard Industrial Classification" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="naicsCode">NAICS Code</Label>
              <Input id="naicsCode" {...register('naicsCode')} placeholder="North American Industry Classification" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register('description')} rows={3} placeholder="Account description..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lastContactedAt">Last Contacted</Label>
              <DatePicker
                value={watch('lastContactedAt') ? new Date(watch('lastContactedAt')!) : undefined}
                onChange={(date) => setValue('lastContactedAt', date ? date.toISOString() : '')}
                placeholder="Select date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nextFollowUpDate">Next Follow-up Date</Label>
              <DatePicker
                value={watch('nextFollowUpDate') ? new Date(watch('nextFollowUpDate')!) : undefined}
                onChange={(date) => setValue('nextFollowUpDate', date ? date.toISOString() : '')}
                placeholder="Select date"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Billing Address */}
      <Card>
        <CardHeader>
          <CardTitle>Billing Address</CardTitle>
          <CardDescription>Billing location details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="billingAddress">Street Address</Label>
            <Input id="billingAddress" {...register('billingAddress')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="billingCity">City</Label>
              <Input id="billingCity" {...register('billingCity')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="billingState">State/Province</Label>
              <Input id="billingState" {...register('billingState')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="billingCountry">Country</Label>
              <Input id="billingCountry" {...register('billingCountry')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="billingZipCode">ZIP/Postal Code</Label>
              <Input id="billingZipCode" {...register('billingZipCode')} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Shipping Address */}
      <Card>
        <CardHeader>
          <CardTitle>Shipping Address</CardTitle>
          <CardDescription>Shipping location details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="shippingAddress">Street Address</Label>
            <Input id="shippingAddress" {...register('shippingAddress')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="shippingCity">City</Label>
              <Input id="shippingCity" {...register('shippingCity')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shippingState">State/Province</Label>
              <Input id="shippingState" {...register('shippingState')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="shippingCountry">Country</Label>
              <Input id="shippingCountry" {...register('shippingCountry')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shippingZipCode">ZIP/Postal Code</Label>
              <Input id="shippingZipCode" {...register('shippingZipCode')} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
          <CardDescription>Notes and comments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register('notes')} rows={4} placeholder="Add any additional notes about this account..." />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading} className="min-w-[120px]">
          {isLoading ? 'Saving...' : account ? 'Update Account' : 'Create Account'}
        </Button>
      </div>
    </form>
  );
}

