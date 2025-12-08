'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { partnerReferralApi, PartnerReferral } from '@/lib/api/partner-referral';
import { partnerApi } from '@/lib/api/partner';
import { crmApi } from '@/lib/api/crm';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Partner, Deal, Lead, Contact, Account } from '@/lib/types';

const partnerReferralSchema = z.object({
  partnerId: z.string().min(1, 'Partner is required'),
  referralType: z.string().min(1, 'Referral type is required'),
  leadId: z.string().optional().or(z.literal('')),
  dealId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  status: z.string().min(1, 'Status is required'),
  commissionAmount: z.number().min(0).optional(),
  currency: z.string().min(1, 'Currency is required'),
  notes: z.string().optional().or(z.literal('')),
}).refine((data) => {
  // At least one entity must be selected
  return !!(data.leadId || data.dealId || data.contactId || data.accountId);
}, {
  message: 'Please select at least one referral (Lead, Deal, Contact, or Account)',
  path: ['leadId'],
});

type PartnerReferralFormData = z.infer<typeof partnerReferralSchema>;

interface PartnerReferralFormProps {
  partnerReferral?: PartnerReferral | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function PartnerReferralForm({ partnerReferral, onSuccess, onCancel }: PartnerReferralFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PartnerReferralFormData>({
    resolver: zodResolver(partnerReferralSchema),
    defaultValues: {
      partnerId: partnerReferral?.partnerId || '',
      referralType: partnerReferral?.referralType || 'lead',
      leadId: partnerReferral?.leadId || '',
      dealId: partnerReferral?.dealId || '',
      contactId: partnerReferral?.contactId || '',
      accountId: partnerReferral?.accountId || '',
      status: partnerReferral?.status || 'pending',
      commissionAmount: partnerReferral?.commissionAmount || undefined,
      currency: partnerReferral?.currency || 'AED',
      notes: partnerReferral?.notes || '',
    },
  });

  const referralType = watch('referralType');
  const partnerId = watch('partnerId');
  const leadId = watch('leadId');
  const dealId = watch('dealId');
  const contactId = watch('contactId');
  const accountId = watch('accountId');

  useEffect(() => {
    Promise.all([
      partnerApi.getPartners({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getLeads({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getDeals({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getContacts({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getAccounts({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([partnersRes, leadsRes, dealsRes, contactsRes, accountsRes]) => {
      setPartners(partnersRes.data || []);
      setLeads(leadsRes.data || []);
      setDeals(dealsRes.data || []);
      setContacts(contactsRes.data || []);
      setAccounts(accountsRes.data || []);
    });
  }, []);

  // Clear entity fields when referral type changes
  useEffect(() => {
    if (referralType === 'lead') {
      setValue('dealId', '');
      setValue('contactId', '');
      setValue('accountId', '');
    } else if (referralType === 'deal') {
      setValue('leadId', '');
      setValue('contactId', '');
      setValue('accountId', '');
    } else if (referralType === 'contact') {
      setValue('leadId', '');
      setValue('dealId', '');
      setValue('accountId', '');
    }
  }, [referralType, setValue]);

  const onSubmit = async (data: PartnerReferralFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        leadId: data.leadId || undefined,
        dealId: data.dealId || undefined,
        contactId: data.contactId || undefined,
        accountId: data.accountId || undefined,
        commissionAmount: data.commissionAmount || undefined,
        commission: data.commissionAmount, // Backend uses 'commission' field
        notes: data.notes || undefined,
      };

      if (partnerReferral) {
        await partnerReferralApi.updatePartnerReferral(partnerReferral.id, submitData);
        toast.success('Partner referral updated successfully');
      } else {
        await partnerReferralApi.createPartnerReferral(submitData);
        toast.success('Partner referral created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save partner referral');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="partnerId">Partner *</Label>
          <Select
            value={partnerId || undefined}
            onValueChange={(value) => setValue('partnerId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select partner" />
            </SelectTrigger>
            <SelectContent>
              {partners.map((partner) => (
                <SelectItem key={partner.id} value={partner.id}>
                  {partner.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.partnerId && <p className="text-sm text-destructive">{errors.partnerId.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="referralType">Referral Type *</Label>
          <Select
            value={referralType}
            onValueChange={(value) => setValue('referralType', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lead">Lead</SelectItem>
              <SelectItem value="deal">Deal</SelectItem>
              <SelectItem value="contact">Contact</SelectItem>
              <SelectItem value="account">Account</SelectItem>
            </SelectContent>
          </Select>
          {errors.referralType && <p className="text-sm text-destructive">{errors.referralType.message}</p>}
        </div>
      </div>

      {referralType === 'lead' && (
        <div className="space-y-2">
          <Label htmlFor="leadId">Lead *</Label>
          <Select
            value={leadId || undefined}
            onValueChange={(value) => setValue('leadId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select lead" />
            </SelectTrigger>
            <SelectContent>
              {leads.map((lead) => (
                <SelectItem key={lead.id} value={lead.id}>
                  {lead.firstName} {lead.lastName} - {lead.companyName || 'No Company'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.leadId && <p className="text-sm text-destructive">{errors.leadId.message}</p>}
        </div>
      )}

      {referralType === 'deal' && (
        <div className="space-y-2">
          <Label htmlFor="dealId">Deal *</Label>
          <Select
            value={dealId || undefined}
            onValueChange={(value) => setValue('dealId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select deal" />
            </SelectTrigger>
            <SelectContent>
              {deals.map((deal) => (
                <SelectItem key={deal.id} value={deal.id}>
                  {deal.title} - {deal.value ? `${deal.currency} ${deal.value}` : 'No Value'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.dealId && <p className="text-sm text-destructive">{errors.dealId.message}</p>}
        </div>
      )}

      {referralType === 'contact' && (
        <div className="space-y-2">
          <Label htmlFor="contactId">Contact *</Label>
          <Select
            value={contactId || undefined}
            onValueChange={(value) => setValue('contactId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select contact" />
            </SelectTrigger>
            <SelectContent>
              {contacts.map((contact) => (
                <SelectItem key={contact.id} value={contact.id}>
                  {contact.firstName} {contact.lastName} - {contact.companyName || 'No Company'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.contactId && <p className="text-sm text-destructive">{errors.contactId.message}</p>}
        </div>
      )}

      {referralType === 'account' && (
        <div className="space-y-2">
          <Label htmlFor="accountId">Account *</Label>
          <Select
            value={accountId || undefined}
            onValueChange={(value) => setValue('accountId', value, { shouldValidate: true })}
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
      )}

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
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Currency *</Label>
          <Select
            value={watch('currency')}
            onValueChange={(value) => setValue('currency', value, { shouldValidate: true })}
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
        <Label htmlFor="commissionAmount">Commission Amount</Label>
        <Input
          id="commissionAmount"
          type="number"
          step="0.01"
          min="0"
          {...register('commissionAmount', { valueAsNumber: true })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : partnerReferral ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

