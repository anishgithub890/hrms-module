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
import { Activity, Lead, Contact, Account, Deal } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';

const activitySchema = z.object({
  type: z.enum(['call', 'email', 'meeting', 'task', 'note']),
  subject: z.string().min(2, 'Subject is required'),
  description: z.string().optional().or(z.literal('')),
  dueDate: z.string().optional().or(z.literal('')),
  status: z.enum(['pending', 'completed', 'cancelled']),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  source: z.string().optional().or(z.literal('')),
  leadId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  dealId: z.string().optional().or(z.literal('')),
});

type ActivityFormData = z.infer<typeof activitySchema>;

interface ActivityFormProps {
  activity?: Activity | null;
  onSuccess: () => void;
  relatedToType?: 'lead' | 'contact' | 'account' | 'deal';
  relatedToId?: string;
}

export function ActivityForm({ activity, onSuccess, relatedToType, relatedToId }: ActivityFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);

  useEffect(() => {
    // Fetch related entities for dropdowns
    Promise.all([
      crmApi.getLeads({ limit: 1000 }).then((res) => setLeads(res.data || [])).catch(() => {}),
      crmApi.getContacts({ limit: 1000 }).then((res) => setContacts(res.data || [])).catch(() => {}),
      crmApi.getAccounts({ limit: 1000 }).then((res) => setAccounts(res.data || [])).catch(() => {}),
      crmApi.getDeals({ limit: 1000 }).then((res) => setDeals(res.data || [])).catch(() => {}),
    ]);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ActivityFormData>({
    resolver: zodResolver(activitySchema),
    defaultValues: activity
      ? {
          type: activity.type,
          subject: activity.subject,
          description: activity.description,
          dueDate: activity.dueDate,
          status: activity.status || 'pending',
          priority: activity.priority,
          source: activity.source,
          leadId: activity.leadId,
          contactId: activity.contactId,
          accountId: activity.accountId,
          dealId: activity.dealId,
        }
      : {
          type: 'task',
          status: 'pending',
          priority: 'medium',
          ...(relatedToType === 'lead' && { leadId: relatedToId }),
          ...(relatedToType === 'contact' && { contactId: relatedToId }),
          ...(relatedToType === 'account' && { accountId: relatedToId }),
          ...(relatedToType === 'deal' && { dealId: relatedToId }),
        },
  });

  const onSubmit = async (data: ActivityFormData) => {
    setIsLoading(true);
    try {
      // Clean up empty strings to undefined for optional fields
      const cleanData = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [
          key,
          value === '' || value === null ? undefined : value,
        ])
      ) as ActivityFormData;

      if (activity) {
        await crmApi.updateActivity(activity.id, cleanData);
        toast.success('Activity updated successfully');
      } else {
        await crmApi.createActivity(cleanData);
        toast.success('Activity created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save activity');
    } finally {
      setIsLoading(false);
    }
  };

  const activityType = watch('type');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Activity Information */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Information</CardTitle>
          <CardDescription>Basic activity details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Activity Type <span className="text-destructive">*</span></Label>
              <Select
                value={watch('type') || 'task'}
                onValueChange={(value: any) => setValue('type', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="call">Call</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="meeting">Meeting</SelectItem>
                  <SelectItem value="task">Task</SelectItem>
                  <SelectItem value="note">Note</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status') || 'pending'}
                onValueChange={(value: any) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject <span className="text-destructive">*</span></Label>
            <Input id="subject" {...register('subject')} placeholder="Enter activity subject" />
            {errors.subject && (
              <p className="text-sm text-destructive">{errors.subject.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <DatePicker
                value={watch('dueDate') ? new Date(watch('dueDate')!) : undefined}
                onChange={(date) => setValue('dueDate', date ? date.toISOString() : undefined)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={watch('priority') || 'medium'}
                onValueChange={(value: any) => setValue('priority', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              rows={4}
              placeholder="Enter activity description..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="source">Source</Label>
            <Input id="source" {...register('source')} placeholder="e.g., Phone call, Email, Meeting" />
          </div>
        </CardContent>
      </Card>

      {/* Related To */}
      <Card>
        <CardHeader>
          <CardTitle>Related To</CardTitle>
          <CardDescription>Link this activity to a lead, contact, account, or deal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="leadId">Lead</Label>
              <Select
                value={watch('leadId') || 'none'}
                onValueChange={(value) => setValue('leadId', value === 'none' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a lead (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {leads.map((lead) => (
                    <SelectItem key={lead.id} value={lead.id}>
                      {lead.firstName} {lead.lastName}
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
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a contact (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {contacts.map((contact) => (
                    <SelectItem key={contact.id} value={contact.id}>
                      {contact.firstName} {contact.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="accountId">Account</Label>
              <Select
                value={watch('accountId') || 'none'}
                onValueChange={(value) => setValue('accountId', value === 'none' ? undefined : value)}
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
              <Label htmlFor="dealId">Deal</Label>
              <Select
                value={watch('dealId') || 'none'}
                onValueChange={(value) => setValue('dealId', value === 'none' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a deal (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {deals.map((deal) => (
                    <SelectItem key={deal.id} value={deal.id}>
                      {deal.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading} className="min-w-[120px]">
          {isLoading ? 'Saving...' : activity ? 'Update Activity' : 'Create Activity'}
        </Button>
      </div>
    </form>
  );
}

