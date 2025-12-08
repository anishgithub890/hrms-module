'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { caseApi, Case } from '@/lib/api/case';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { crmApi } from '@/lib/api/crm';
import { Account, Contact } from '@/lib/types';
import { authApi } from '@/lib/api/auth';
import { User } from '@/lib/types';

const caseSchema = z.object({
  caseNumber: z.string().min(1, 'Case number is required'),
  subject: z.string().min(1, 'Subject is required'),
  description: z.string().optional().or(z.literal('')),
  type: z.string().optional().or(z.literal('')),
  priority: z.string().min(1, 'Priority is required'),
  status: z.string().min(1, 'Status is required'),
  origin: z.string().optional().or(z.literal('')),
  reason: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
  assignedToId: z.string().optional().or(z.literal('')),
});

type CaseFormData = z.infer<typeof caseSchema>;

interface CaseFormProps {
  caseItem?: Case | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function CaseForm({ caseItem, onSuccess, onCancel }: CaseFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CaseFormData>({
    resolver: zodResolver(caseSchema),
    defaultValues: {
      caseNumber: caseItem?.caseNumber || '',
      subject: caseItem?.subject || '',
      description: caseItem?.description || '',
      type: caseItem?.type || '',
      priority: caseItem?.priority || 'medium',
      status: caseItem?.status || 'new',
      origin: caseItem?.origin || '',
      reason: caseItem?.reason || '',
      accountId: caseItem?.accountId || '',
      contactId: caseItem?.contactId || '',
      assignedToId: caseItem?.assignedToId || '',
    },
  });

  const accountId = watch('accountId');
  const contactId = watch('contactId');
  const assignedToId = watch('assignedToId');

  useEffect(() => {
    Promise.all([
      crmApi.getAccounts({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getContacts({ limit: 100 }).catch(() => ({ data: [] })),
      authApi.getCompanyUsers({ page: 1, limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([accountsRes, contactsRes, usersRes]) => {
      setAccounts(accountsRes.data || []);
      setContacts(contactsRes.data || []);
      setUsers(usersRes.data || []);
    });
  }, []);

  const onSubmit = async (data: CaseFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        accountId: data.accountId || undefined,
        contactId: data.contactId || undefined,
        assignedToId: data.assignedToId || undefined,
        description: data.description || undefined,
        type: data.type || undefined,
        origin: data.origin || undefined,
        reason: data.reason || undefined,
      };

      if (caseItem) {
        await caseApi.updateCase(caseItem.id, submitData);
        toast.success('Case updated successfully');
      } else {
        await caseApi.createCase(submitData);
        toast.success('Case created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save case');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="caseNumber">Case Number *</Label>
          <Input id="caseNumber" {...register('caseNumber')} />
          {errors.caseNumber && <p className="text-sm text-destructive">{errors.caseNumber.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject">Subject *</Label>
          <Input id="subject" {...register('subject')} />
          {errors.subject && <p className="text-sm text-destructive">{errors.subject.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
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
              <SelectItem value="question">Question</SelectItem>
              <SelectItem value="problem">Problem</SelectItem>
              <SelectItem value="feature_request">Feature Request</SelectItem>
              <SelectItem value="complaint">Complaint</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority *</Label>
          <Select
            value={watch('priority')}
            onValueChange={(value) => setValue('priority', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
          {errors.priority && <p className="text-sm text-destructive">{errors.priority.message}</p>}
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
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="waiting">Waiting</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="origin">Origin</Label>
          <Select
            value={watch('origin') || undefined}
            onValueChange={(value) => setValue('origin', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select origin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="phone">Phone</SelectItem>
              <SelectItem value="web">Web</SelectItem>
              <SelectItem value="chat">Chat</SelectItem>
              <SelectItem value="social">Social</SelectItem>
            </SelectContent>
          </Select>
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
          <Label htmlFor="assignedToId">Assigned To</Label>
          <Select
            value={assignedToId || undefined}
            onValueChange={(value) => setValue('assignedToId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select user" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reason">Reason</Label>
        <Input id="reason" {...register('reason')} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : caseItem ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

