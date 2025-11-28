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
import { Deal, Account, Contact } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { useCurrency } from '@/lib/contexts/currency-context';
import { SUPPORTED_CURRENCIES, getCurrencySymbol } from '@/lib/utils/currency';

const dealSchema = z.object({
  title: z.string().min(2, 'Deal title is required'),
  value: z.number().min(0, 'Value must be positive'),
  currency: z.string().optional().or(z.literal('')),
  stage: z.string().min(1, 'Stage is required'),
  probability: z.number().min(0).max(100).optional(),
  expectedCloseDate: z.string().optional().or(z.literal('')),
  source: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
});

type DealFormData = z.infer<typeof dealSchema>;

interface DealFormProps {
  deal?: Deal | null;
  onSuccess: () => void;
}

export function DealForm({ deal, onSuccess }: DealFormProps) {
  const { formatCurrency, currency: defaultCurrency } = useCurrency();
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  useEffect(() => {
    // Fetch accounts and contacts for dropdowns
    Promise.all([
      crmApi.getAccounts({ limit: 1000 }).then((res) => setAccounts(res.data || [])).catch(() => {}),
      crmApi.getContacts({ limit: 1000 }).then((res) => setContacts(res.data || [])).catch(() => {}),
    ]);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<DealFormData>({
    resolver: zodResolver(dealSchema),
    defaultValues: deal
      ? {
          title: deal.title,
          value: deal.value,
          currency: deal.currency || defaultCurrency,
          stage: deal.stage,
          probability: deal.probability,
          expectedCloseDate: deal.expectedCloseDate,
          source: deal.source,
          notes: deal.notes,
          accountId: deal.accountId,
          contactId: deal.contactId,
        }
      : {
          currency: defaultCurrency,
          stage: 'prospecting',
          probability: 0,
        },
  });

  const onSubmit = async (data: DealFormData) => {
    setIsLoading(true);
    try {
      // Clean up empty strings to undefined for optional fields
      const cleanData = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [
          key,
          value === '' || value === null ? undefined : value,
        ])
      ) as DealFormData;

      if (deal) {
        await crmApi.updateDeal(deal.id, cleanData);
        toast.success('Deal updated successfully');
      } else {
        await crmApi.createDeal(cleanData);
        toast.success('Deal created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save deal');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedAccountId = watch('accountId');
  const filteredContacts = selectedAccountId
    ? contacts.filter(c => c.accountId === selectedAccountId)
    : contacts;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Deal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Deal Information</CardTitle>
          <CardDescription>Basic deal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Deal Title <span className="text-destructive">*</span></Label>
            <Input id="title" {...register('title')} placeholder="e.g., Enterprise Software License" />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="value">
                Deal Value <span className="text-destructive">*</span>
                {watch('currency') && (
                  <span className="text-muted-foreground ml-2">({getCurrencySymbol(watch('currency') || defaultCurrency)})</span>
                )}
              </Label>
              <div className="relative">
                {watch('currency') && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    {getCurrencySymbol(watch('currency') || defaultCurrency)}
                  </span>
                )}
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  {...register('value', { valueAsNumber: true })}
                  min="0"
                  className={watch('currency') ? 'pl-8' : ''}
                />
              </div>
              {errors.value && (
                <p className="text-sm text-destructive">{errors.value.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <div className="flex items-center gap-2">
                <Select
                  value={watch('currency') || defaultCurrency}
                  onValueChange={(value) => setValue('currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_CURRENCIES.slice(0, 20).map((curr) => (
                      <SelectItem key={curr.code} value={curr.code}>
                        <span className="flex items-center gap-2">
                          <span className="font-semibold">{curr.code}</span>
                          <span className="text-muted-foreground">- {curr.name}</span>
                          <span className="font-medium">({curr.symbol})</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {watch('currency') && (
                  <div className="px-3 py-2 bg-muted rounded-md border min-w-[80px] text-center">
                    <span className="text-lg font-semibold">{getCurrencySymbol(watch('currency') || defaultCurrency)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stage">Stage <span className="text-destructive">*</span></Label>
              <Select
                value={watch('stage') || 'prospecting'}
                onValueChange={(value) => setValue('stage', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prospecting">Prospecting</SelectItem>
                  <SelectItem value="qualification">Qualification</SelectItem>
                  <SelectItem value="proposal">Proposal</SelectItem>
                  <SelectItem value="negotiation">Negotiation</SelectItem>
                  <SelectItem value="closed-won">Closed Won</SelectItem>
                  <SelectItem value="closed-lost">Closed Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="probability">Probability (%)</Label>
              <Input
                id="probability"
                type="number"
                min="0"
                max="100"
                {...register('probability', { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expectedCloseDate">Expected Close Date</Label>
              <DatePicker
                value={watch('expectedCloseDate') ? new Date(watch('expectedCloseDate')!) : undefined}
                onChange={(date) => setValue('expectedCloseDate', date ? date.toISOString() : undefined)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Select
                value={watch('source') || 'none'}
                onValueChange={(value) => setValue('source', value === 'none' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="Website">Website</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Social Media">Social Media</SelectItem>
                  <SelectItem value="Email Campaign">Email Campaign</SelectItem>
                  <SelectItem value="Trade Show">Trade Show</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Related Information */}
      <Card>
        <CardHeader>
          <CardTitle>Related Information</CardTitle>
          <CardDescription>Link to accounts and contacts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="accountId">Account</Label>
            <Select
              value={watch('accountId') || 'none'}
              onValueChange={(value) => {
                setValue('accountId', value === 'none' ? undefined : value);
                if (value === 'none') {
                  setValue('contactId', undefined);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an account (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactId">Contact</Label>
            <Select
              value={watch('contactId') || 'none'}
              onValueChange={(value) => setValue('contactId', value === 'none' ? undefined : value)}
              disabled={!selectedAccountId}
            >
              <SelectTrigger>
                <SelectValue placeholder={selectedAccountId ? "Select a contact (optional)" : "Select an account first"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {filteredContacts.map((contact) => (
                  <SelectItem key={contact.id} value={contact.id}>
                    {contact.firstName} {contact.lastName} {contact.email && `(${contact.email})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <Textarea id="notes" {...register('notes')} rows={4} placeholder="Add any additional notes about this deal..." />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading} className="min-w-[120px]">
          {isLoading ? 'Saving...' : deal ? 'Update Deal' : 'Create Deal'}
        </Button>
      </div>
    </form>
  );
}

