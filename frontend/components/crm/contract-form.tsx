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
import { contractApi } from '@/lib/api/contract';
import { Contract } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { crmApi } from '@/lib/api/crm';
import { Account, Contact } from '@/lib/types';

const contractSchema = z.object({
  contractNumber: z.string().min(1, 'Contract number is required'),
  name: z.string().min(1, 'Name is required'),
  type: z.string().min(1, 'Type is required'),
  status: z.string().min(1, 'Status is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  renewalDate: z.string().optional().or(z.literal('')),
  value: z.number().min(0),
  currency: z.string().min(1, 'Currency is required'),
  terms: z.string().optional().or(z.literal('')),
  autoRenew: z.boolean(),
  renewalTerm: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
});

type ContractFormData = z.infer<typeof contractSchema>;

interface ContractFormProps {
  contract?: Contract | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function ContractForm({ contract, onSuccess, onCancel }: ContractFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [renewalDateOpen, setRenewalDateOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ContractFormData>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      contractNumber: contract?.contractNumber || '',
      name: contract?.name || '',
      type: contract?.type || 'customer',
      status: contract?.status || 'draft',
      startDate: contract?.startDate ? formatDateToLocalString(new Date(contract.startDate)) : '',
      endDate: contract?.endDate ? formatDateToLocalString(new Date(contract.endDate)) : '',
      renewalDate: contract?.renewalDate ? formatDateToLocalString(new Date(contract.renewalDate)) : '',
      value: contract?.value || 0,
      currency: contract?.currency || 'AED',
      terms: contract?.terms || '',
      autoRenew: contract?.autoRenew || false,
      renewalTerm: contract?.renewalTerm || '',
      accountId: contract?.accountId || '',
      contactId: contract?.contactId || '',
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const renewalDate = watch('renewalDate');
  const autoRenew = watch('autoRenew');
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

  const onSubmit = async (data: ContractFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        renewalDate: data.renewalDate ? parseLocalDateString(data.renewalDate).toISOString() : undefined,
        accountId: data.accountId || undefined,
        contactId: data.contactId || undefined,
        renewalTerm: data.renewalTerm || undefined,
        terms: data.terms || undefined,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: parseLocalDateString(data.endDate).toISOString(),
      };

      if (contract) {
        await contractApi.updateContract(contract.id, submitData);
        toast.success('Contract updated successfully');
      } else {
        await contractApi.createContract(submitData);
        toast.success('Contract created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save contract');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contractNumber">Contract Number *</Label>
          <Input id="contractNumber" {...register('contractNumber')} />
          {errors.contractNumber && <p className="text-sm text-destructive">{errors.contractNumber.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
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
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="partner">Partner</SelectItem>
              <SelectItem value="vendor">Vendor</SelectItem>
            </SelectContent>
          </Select>
          {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
        </div>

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
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="terminated">Terminated</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date *</Label>
          <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {startDate ? format(parseLocalDateString(startDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={startDate ? parseLocalDateString(startDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('startDate', formatDateToLocalString(date), { shouldValidate: true });
                    setStartDateOpen(false);
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.startDate && <p className="text-sm text-destructive">{errors.startDate.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">End Date *</Label>
          <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {endDate ? format(parseLocalDateString(endDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={endDate ? parseLocalDateString(endDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('endDate', formatDateToLocalString(date), { shouldValidate: true });
                    setEndDateOpen(false);
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.endDate && <p className="text-sm text-destructive">{errors.endDate.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="renewalDate">Renewal Date</Label>
          <Popover open={renewalDateOpen} onOpenChange={setRenewalDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {renewalDate ? format(parseLocalDateString(renewalDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={renewalDate ? parseLocalDateString(renewalDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('renewalDate', formatDateToLocalString(date));
                    setRenewalDateOpen(false);
                  } else {
                    setValue('renewalDate', '');
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="value">Value *</Label>
          <Input
            id="value"
            type="number"
            step="0.01"
            {...register('value', { valueAsNumber: true })}
          />
          {errors.value && <p className="text-sm text-destructive">{errors.value.message}</p>}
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

      <div className="flex items-center space-x-2">
        <Switch
          id="autoRenew"
          checked={autoRenew}
          onCheckedChange={(checked) => setValue('autoRenew', checked)}
        />
        <Label htmlFor="autoRenew">Auto Renew</Label>
      </div>

      {autoRenew && (
        <div className="space-y-2">
          <Label htmlFor="renewalTerm">Renewal Term</Label>
          <Select
            value={watch('renewalTerm') || undefined}
            onValueChange={(value) => setValue('renewalTerm', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select term" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="months">Months</SelectItem>
              <SelectItem value="years">Years</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="terms">Terms</Label>
        <Textarea id="terms" {...register('terms')} rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : contract ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

