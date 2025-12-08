'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { opportunityApi } from '@/lib/api/opportunity';
import { Opportunity } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { crmApi } from '@/lib/api/crm';
import { Account, Contact, Lead } from '@/lib/types';

const opportunitySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  stage: z.string().min(1, 'Stage is required'),
  probability: z.number().min(0).max(100),
  amount: z.number().min(0),
  currency: z.string().min(1, 'Currency is required'),
  expectedCloseDate: z.string().optional().or(z.literal('')),
  type: z.string().optional().or(z.literal('')),
  source: z.string().optional().or(z.literal('')),
  nextStep: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
  leadId: z.string().optional().or(z.literal('')),
});

type OpportunityFormData = z.infer<typeof opportunitySchema>;

interface OpportunityFormProps {
  opportunity?: Opportunity | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function OpportunityForm({ opportunity, onSuccess, onCancel }: OpportunityFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [closeDateOpen, setCloseDateOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<OpportunityFormData>({
    resolver: zodResolver(opportunitySchema),
    defaultValues: {
      name: opportunity?.name || '',
      stage: opportunity?.stage || 'prospecting',
      probability: opportunity?.probability || 0,
      amount: opportunity?.amount || 0,
      currency: opportunity?.currency || 'AED',
      expectedCloseDate: opportunity?.expectedCloseDate ? formatDateToLocalString(new Date(opportunity.expectedCloseDate)) : '',
      type: opportunity?.type || '',
      source: opportunity?.source || '',
      nextStep: opportunity?.nextStep || '',
      description: opportunity?.description || '',
      accountId: opportunity?.accountId || '',
      contactId: opportunity?.contactId || '',
      leadId: opportunity?.leadId || '',
    },
  });

  const expectedCloseDate = watch('expectedCloseDate');
  const accountId = watch('accountId');
  const contactId = watch('contactId');
  const leadId = watch('leadId');

  useEffect(() => {
    Promise.all([
      crmApi.getAccounts({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getContacts({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getLeads({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([accountsRes, contactsRes, leadsRes]) => {
      setAccounts(accountsRes.data || []);
      setContacts(contactsRes.data || []);
      setLeads(leadsRes.data || []);
    });
  }, []);

  const onSubmit = async (data: OpportunityFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        expectedCloseDate: data.expectedCloseDate ? parseLocalDateString(data.expectedCloseDate).toISOString() : undefined,
        accountId: data.accountId || undefined,
        contactId: data.contactId || undefined,
        leadId: data.leadId || undefined,
        type: data.type || undefined,
        source: data.source || undefined,
        nextStep: data.nextStep || undefined,
        description: data.description || undefined,
      };

      if (opportunity) {
        await opportunityApi.updateOpportunity(opportunity.id, submitData);
        toast.success('Opportunity updated successfully');
      } else {
        await opportunityApi.createOpportunity(submitData);
        toast.success('Opportunity created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save opportunity');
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="stage">Stage *</Label>
          <Select
            value={watch('stage')}
            onValueChange={(value) => setValue('stage', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="prospecting">Prospecting</SelectItem>
              <SelectItem value="qualification">Qualification</SelectItem>
              <SelectItem value="needs_analysis">Needs Analysis</SelectItem>
              <SelectItem value="proposal">Proposal</SelectItem>
              <SelectItem value="negotiation">Negotiation</SelectItem>
              <SelectItem value="closed_won">Closed Won</SelectItem>
              <SelectItem value="closed_lost">Closed Lost</SelectItem>
            </SelectContent>
          </Select>
          {errors.stage && <p className="text-sm text-destructive">{errors.stage.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="probability">Probability (%) *</Label>
          <Input
            id="probability"
            type="number"
            min="0"
            max="100"
            {...register('probability', { valueAsNumber: true })}
          />
          {errors.probability && <p className="text-sm text-destructive">{errors.probability.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount *</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            {...register('amount', { valueAsNumber: true })}
          />
          {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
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
        <Label htmlFor="expectedCloseDate">Expected Close Date</Label>
        <Popover open={closeDateOpen} onOpenChange={setCloseDateOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-left font-normal">
              {expectedCloseDate ? format(parseLocalDateString(expectedCloseDate), 'PPP') : 'Pick a date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <CalendarComponent
              mode="single"
              selected={expectedCloseDate ? parseLocalDateString(expectedCloseDate) : undefined}
              onSelect={(date) => {
                if (date) {
                  setValue('expectedCloseDate', formatDateToLocalString(date));
                  setCloseDateOpen(false);
                } else {
                  setValue('expectedCloseDate', '');
                }
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={watch('type') || undefined}
            onValueChange={(value) => setValue('type', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new_business">New Business</SelectItem>
              <SelectItem value="existing_business">Existing Business</SelectItem>
              <SelectItem value="renewal">Renewal</SelectItem>
              <SelectItem value="upsell">Upsell</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="source">Source</Label>
          <Input id="source" {...register('source')} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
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

        <div className="space-y-2">
          <Label htmlFor="leadId">Lead</Label>
          <Select
            value={leadId || undefined}
            onValueChange={(value) => setValue('leadId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select lead" />
            </SelectTrigger>
            <SelectContent>
              {leads.map((lead) => (
                <SelectItem key={lead.id} value={lead.id}>
                  {lead.firstName} {lead.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="nextStep">Next Step</Label>
        <Input id="nextStep" {...register('nextStep')} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : opportunity ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

