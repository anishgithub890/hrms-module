'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { partnerApi, Partner } from '@/lib/api/partner';
import { crmApi } from '@/lib/api/crm';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { Account } from '@/lib/types';
import { partnerApi as partnerApiClient } from '@/lib/api/partner';
import { PartnerProgram } from '@/lib/api/partner';

const partnerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.string().optional().or(z.literal('')),
  tier: z.string().optional().or(z.literal('')),
  status: z.string().min(1, 'Status is required'),
  accountId: z.string().optional().or(z.literal('')),
  partnerProgramId: z.string().optional().or(z.literal('')),
  commissionRate: z.number().min(0).max(100).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
});

type PartnerFormData = z.infer<typeof partnerSchema>;

interface PartnerFormProps {
  partner?: Partner | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function PartnerForm({ partner, onSuccess, onCancel }: PartnerFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [programs, setPrograms] = useState<PartnerProgram[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PartnerFormData>({
    resolver: zodResolver(partnerSchema),
    defaultValues: {
      name: partner?.name || '',
      type: partner?.type || '',
      tier: partner?.tier || '',
      status: partner?.status || 'active',
      accountId: partner?.accountId || '',
      partnerProgramId: partner?.partnerProgramId || '',
      commissionRate: partner?.commissionRate || undefined,
      startDate: partner?.startDate ? formatDateToLocalString(new Date(partner.startDate)) : formatDateToLocalString(new Date()),
      endDate: partner?.endDate ? formatDateToLocalString(new Date(partner.endDate)) : '',
      notes: partner?.notes || '',
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const accountId = watch('accountId');
  const partnerProgramId = watch('partnerProgramId');

  // Convert empty string to "none" for Select component
  const accountIdValue = accountId || 'none';
  const partnerProgramIdValue = partnerProgramId || 'none';

  useEffect(() => {
    Promise.all([
      crmApi.getAccounts({ limit: 100 }).catch(() => ({ data: [] })),
      partnerApiClient.getPartnerPrograms({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([accountsRes, programsRes]) => {
      setAccounts(accountsRes.data || []);
      setPrograms(programsRes.data || []);
    });
  }, []);

  const onSubmit = async (data: PartnerFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        type: data.type || undefined,
        tier: data.tier || undefined,
        accountId: data.accountId || undefined,
        partnerProgramId: data.partnerProgramId || undefined,
        commissionRate: data.commissionRate || undefined,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: data.endDate ? parseLocalDateString(data.endDate).toISOString() : undefined,
        notes: data.notes || undefined,
      };

      if (partner) {
        await partnerApi.updatePartner(partner.id, submitData);
        toast.success('Partner updated successfully');
      } else {
        await partnerApi.createPartner(submitData);
        toast.success('Partner created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save partner');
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

      <div className="grid grid-cols-3 gap-4">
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
              <SelectItem value="reseller">Reseller</SelectItem>
              <SelectItem value="distributor">Distributor</SelectItem>
              <SelectItem value="integrator">Integrator</SelectItem>
              <SelectItem value="consultant">Consultant</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tier">Tier</Label>
          <Select
            value={watch('tier') || undefined}
            onValueChange={(value) => setValue('tier', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select tier" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bronze">Bronze</SelectItem>
              <SelectItem value="silver">Silver</SelectItem>
              <SelectItem value="gold">Gold</SelectItem>
              <SelectItem value="platinum">Platinum</SelectItem>
            </SelectContent>
          </Select>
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
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accountId">Account</Label>
          <Select
            value={accountIdValue}
            onValueChange={(value) => setValue('accountId', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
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
          <Label htmlFor="partnerProgramId">Partner Program</Label>
          <Select
            value={partnerProgramIdValue}
            onValueChange={(value) => setValue('partnerProgramId', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select program" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {programs.map((program) => (
                <SelectItem key={program.id} value={program.id}>
                  {program.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
          <Label htmlFor="endDate">End Date</Label>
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
                    setValue('endDate', formatDateToLocalString(date));
                    setEndDateOpen(false);
                  } else {
                    setValue('endDate', '');
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label htmlFor="commissionRate">Commission Rate (%)</Label>
          <Input
            id="commissionRate"
            type="number"
            step="0.01"
            min="0"
            max="100"
            {...register('commissionRate', { valueAsNumber: true })}
          />
        </div>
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
          {isLoading ? 'Saving...' : partner ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

