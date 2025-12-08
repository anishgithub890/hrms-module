'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { quoteApi } from '@/lib/api/quote';
import { Quote } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { crmApi } from '@/lib/api/crm';
import { Account, Contact } from '@/lib/types';

const quoteSchema = z.object({
  quoteNumber: z.string().min(1, 'Quote number is required'),
  name: z.string().min(1, 'Name is required'),
  status: z.string().min(1, 'Status is required'),
  validUntil: z.string().min(1, 'Valid until date is required'),
  totalAmount: z.number().min(0),
  currency: z.string().min(1, 'Currency is required'),
  discount: z.number().min(0).max(100),
  tax: z.number().min(0),
  terms: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
});

type QuoteFormData = z.infer<typeof quoteSchema>;

interface QuoteFormProps {
  quote?: Quote | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function QuoteForm({ quote, onSuccess, onCancel }: QuoteFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [validUntilOpen, setValidUntilOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<QuoteFormData>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      quoteNumber: quote?.quoteNumber || '',
      name: quote?.name || '',
      status: quote?.status || 'draft',
      validUntil: quote?.validUntil ? formatDateToLocalString(new Date(quote.validUntil)) : '',
      totalAmount: quote?.totalAmount || 0,
      currency: quote?.currency || 'AED',
      discount: quote?.discount || 0,
      tax: quote?.tax || 0,
      terms: quote?.terms || '',
      notes: quote?.notes || '',
      accountId: quote?.accountId || '',
      contactId: quote?.contactId || '',
    },
  });

  const validUntil = watch('validUntil');
  const accountId = watch('accountId');
  const contactId = watch('contactId');

  useEffect(() => {
    Promise.all([
      crmApi.getAccounts({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getContacts({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([accountsRes, contactsRes]) => {
      setAccounts(accountsRes.data || []);
      setContacts(contactsRes.data || []);
    });
  }, []);

  const onSubmit = async (data: QuoteFormData) => {
    setIsLoading(true);
    try {
      const totalAmount = data.totalAmount;
      const discount = data.discount || 0;
      const tax = data.tax || 0;
      const finalAmount = totalAmount - (totalAmount * discount / 100) + tax;

      const submitData = {
        ...data,
        finalAmount,
        validUntil: parseLocalDateString(data.validUntil).toISOString(),
        accountId: data.accountId || undefined,
        contactId: data.contactId || undefined,
        terms: data.terms || undefined,
        notes: data.notes || undefined,
      };

      if (quote) {
        await quoteApi.updateQuote(quote.id, submitData);
        toast.success('Quote updated successfully');
      } else {
        await quoteApi.createQuote(submitData);
        toast.success('Quote created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save quote');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="quoteNumber">Quote Number *</Label>
          <Input id="quoteNumber" {...register('quoteNumber')} />
          {errors.quoteNumber && <p className="text-sm text-destructive">{errors.quoteNumber.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select
            value={watch('status')}
            onValueChange={(value) => setValue('status', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="validUntil">Valid Until *</Label>
          <Popover open={validUntilOpen} onOpenChange={setValidUntilOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {validUntil ? format(parseLocalDateString(validUntil), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={validUntil ? parseLocalDateString(validUntil) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('validUntil', formatDateToLocalString(date), { shouldValidate: true });
                    setValidUntilOpen(false);
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.validUntil && <p className="text-sm text-destructive">{errors.validUntil.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="totalAmount">Total Amount *</Label>
          <Input
            id="totalAmount"
            type="number"
            step="0.01"
            {...register('totalAmount', { valueAsNumber: true })}
          />
          {errors.totalAmount && <p className="text-sm text-destructive">{errors.totalAmount.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="discount">Discount (%)</Label>
          <Input
            id="discount"
            type="number"
            step="0.01"
            {...register('discount', { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Select
            value={watch('currency')}
            onValueChange={(value) => setValue('currency', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AED">AED</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
              <SelectItem value="GBP">GBP</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tax">Tax</Label>
        <Input
          id="tax"
          type="number"
          step="0.01"
          {...register('tax', { valueAsNumber: true })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accountId">Account</Label>
          <Select
            value={accountId || undefined}
            onValueChange={(value) => setValue('accountId', value)}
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
        </div>

        <div className="space-y-2">
          <Label htmlFor="contactId">Contact</Label>
          <Select
            value={contactId || undefined}
            onValueChange={(value) => setValue('contactId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select contact" />
            </SelectTrigger>
            <SelectContent>
              {contacts.map((contact) => (
                <SelectItem key={contact.id} value={contact.id}>
                  {contact.firstName} {contact.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="terms">Terms</Label>
        <Textarea id="terms" {...register('terms')} rows={3} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} rows={2} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : quote ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

