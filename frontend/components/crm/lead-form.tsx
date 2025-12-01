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
import { DatePicker } from '@/components/ui/date-picker';
import { crmApi } from '@/lib/api/crm';
import { Lead } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCurrency } from '@/lib/contexts/currency-context';
import { LeadFollowupList } from './lead-followup-list';

// Helper to validate URL only if not empty
const optionalUrl = z
  .string()
  .optional()
  .or(z.literal(''))
  .refine(
    (val) => {
      // Allow empty strings and undefined
      if (!val || val === '') return true;
      // Only validate URL format if value is provided
      try {
        new URL(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: 'Invalid URL format' }
  );

const leadSchema = z.object({
  // Required fields only
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  
  // All other fields are optional
  phone: z.string().optional().or(z.literal('')),
  companyName: z.string().optional().or(z.literal('')),
  jobTitle: z.string().optional().or(z.literal('')),
  source: z.string().optional().or(z.literal('')),
  status: z.string().optional().or(z.literal('')),
  value: z.any().optional(), // Accept any type, will be cleaned in onSubmit
  currency: z.string().optional().or(z.literal('')), // Currency field
  notes: z.string().optional().or(z.literal('')),
  // Enterprise CRM fields
  score: z.any().optional(), // Accept any type, will be cleaned in onSubmit
  budget: z.any().optional(), // Accept any type, will be cleaned in onSubmit
  authority: z.boolean().optional(),
  need: z.string().optional().or(z.literal('')),
  timeline: z.string().optional().or(z.literal('')),
  linkedinUrl: optionalUrl,
  twitterUrl: optionalUrl,
  facebookUrl: optionalUrl,
  website: optionalUrl,
  leadSource: z.string().optional().or(z.literal('')),
  campaignId: z.string().optional().or(z.literal('')),
  lastContactedAt: z.string().optional().or(z.literal('')),
  nextFollowUpDate: z.string().optional().or(z.literal('')),
}).superRefine((data, ctx) => {
  // Validate score only if provided (not empty, not NaN, not null)
  const score = data.score;
  
  // Skip validation if score is empty/undefined/null
  if (score === undefined || score === '' || score === null) {
    return; // Allow empty score
  }
  
  // Convert to number if it's a string
  const scoreNum = typeof score === 'number' ? score : parseFloat(String(score));
  
  // Skip validation if it's NaN (empty number input)
  if (isNaN(scoreNum)) {
    return; // Treat NaN as empty, allow it
  }
  
  // Only validate range if we have a valid number
  if (scoreNum < 0 || scoreNum > 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Score must be between 0 and 100',
      path: ['score'],
    });
  }
});

type LeadFormData = z.infer<typeof leadSchema>;

interface LeadFormProps {
  lead?: Lead | null;
  onSuccess: () => void;
}

export function LeadForm({ lead, onSuccess }: LeadFormProps) {
  const { currency: defaultCurrency } = useCurrency();
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: lead
      ? {
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
          companyName: lead.companyName,
          jobTitle: lead.jobTitle,
          source: lead.source,
          status: lead.status,
          value: lead.value,
          currency: lead.currency || defaultCurrency, // Use lead's currency or default
          notes: lead.notes,
          score: lead.score,
          budget: lead.budget,
          authority: lead.authority,
          need: lead.need,
          timeline: lead.timeline,
          linkedinUrl: lead.linkedinUrl,
          twitterUrl: lead.twitterUrl,
          facebookUrl: lead.facebookUrl,
          website: lead.website,
          leadSource: lead.leadSource,
          campaignId: lead.campaignId,
          lastContactedAt: lead.lastContactedAt,
          nextFollowUpDate: lead.nextFollowUpDate,
        }
      : {
          status: 'new', // Default to 'new' for new leads
          currency: defaultCurrency, // Use company's default currency for new leads
        },
  });

  const onSubmit = async (data: LeadFormData) => {
    setIsLoading(true);
    try {
      // Clean up empty strings to undefined for optional fields
      // Also handle NaN values for number fields (value, score, budget)
      const cleanData = Object.fromEntries(
        Object.entries(data).map(([key, value]) => {
          // Required fields: firstName, lastName, email - keep as is
          if (['firstName', 'lastName', 'email'].includes(key)) {
            return [key, value];
          }
          
          // Handle currency - use default currency if not provided
          if (key === 'currency') {
            return [key, value || defaultCurrency];
          }
          
          // Handle empty strings and null for optional fields
          if (value === '' || value === null) {
            return [key, undefined];
          }
          
          // Handle NaN for number fields
          if (typeof value === 'number' && isNaN(value)) {
            return [key, undefined];
          }
          
          // Handle number fields that might be strings
          if (['value', 'score', 'budget'].includes(key)) {
            if (value === undefined || value === '' || value === null) {
              return [key, undefined];
            }
            const num = typeof value === 'number' ? value : parseFloat(String(value));
            return [key, isNaN(num) ? undefined : num];
          }
          
          // Handle boolean fields
          if (key === 'authority' && value === undefined) {
            return [key, undefined];
          }
          
          return [key, value];
        })
      ) as LeadFormData;
      
      // ALWAYS use company's default currency - this ensures consistency
      // The backend will also enforce this, but we set it here for clarity
      cleanData.currency = defaultCurrency;

      if (lead) {
        await crmApi.updateLead(lead.id, cleanData);
        toast.success('Lead updated successfully');
      } else {
        await crmApi.createLead(cleanData);
        toast.success('Lead created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save lead');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-1 h-auto">
          <TabsTrigger value="basic" className="text-xs md:text-sm py-2">Basic Info</TabsTrigger>
          <TabsTrigger value="bant" className="text-xs md:text-sm py-2">BANT</TabsTrigger>
          <TabsTrigger value="social" className="text-xs md:text-sm py-2">Social & Links</TabsTrigger>
          <TabsTrigger value="followup" className="text-xs md:text-sm py-2">Follow-up</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input id="firstName" {...register('firstName')} />
              {errors.firstName && (
                <p className="text-sm text-destructive">{errors.firstName.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input id="lastName" {...register('lastName')} />
              {errors.lastName && (
                <p className="text-sm text-destructive">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input id="companyName" {...register('companyName')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobTitle">Job Title</Label>
              <Input id="jobTitle" {...register('jobTitle')} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Select
                value={watch('source') || ''}
                onValueChange={(value) => setValue('source', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="social">Social Media</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status') || (lead ? '' : 'new')}
                onValueChange={(value) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {lead ? (
                    // When updating existing lead: show all statuses
                    <>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="qualified">Qualified</SelectItem>
                      <SelectItem value="converted">Converted</SelectItem>
                      <SelectItem value="lost">Lost</SelectItem>
                    </>
                  ) : (
                    // When creating new lead: show new, contacted, qualified (default: new)
                    <>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="qualified">Qualified</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="value">Value ($)</Label>
              <Input
                id="value"
                type="number"
                step="0.01"
                {...register('value', { 
                  valueAsNumber: true,
                  setValueAs: (v) => {
                    if (v === '' || v === null || v === undefined) return undefined;
                    const num = typeof v === 'number' ? v : parseFloat(String(v));
                    return isNaN(num) ? undefined : num;
                  }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="score">Lead Score (0-100)</Label>
              <Input
                id="score"
                type="number"
                min="0"
                max="100"
                {...register('score', { 
                  valueAsNumber: true,
                  setValueAs: (v) => {
                    if (v === '' || v === null || v === undefined) return undefined;
                    const num = typeof v === 'number' ? v : parseFloat(String(v));
                    return isNaN(num) ? undefined : num;
                  }
                })}
              />
              {errors.score && (
                <p className="text-sm text-destructive">
                  {typeof errors.score === 'object' && 'message' in errors.score 
                    ? String(errors.score.message) 
                    : 'Invalid score'}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register('notes')} rows={4} />
          </div>
        </TabsContent>

        <TabsContent value="bant" className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label htmlFor="budget">Budget (BANT)</Label>
            <Input
              id="budget"
              type="number"
              step="0.01"
              placeholder="Expected budget"
              {...register('budget', { 
                valueAsNumber: true,
                setValueAs: (v) => {
                  if (v === '' || v === null || v === undefined) return undefined;
                  const num = typeof v === 'number' ? v : parseFloat(String(v));
                  return isNaN(num) ? undefined : num;
                }
              })}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="authority"
              checked={watch('authority') || false}
              onCheckedChange={(checked) => setValue('authority', checked)}
            />
            <Label htmlFor="authority">Has Decision Authority (BANT)</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="need">Need (BANT)</Label>
            <Textarea
              id="need"
              placeholder="Describe the lead's need or pain point"
              {...register('need')}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeline">Timeline (BANT)</Label>
            <Input
              id="timeline"
              placeholder="e.g., Q1 2025, Within 30 days"
              {...register('timeline')}
            />
          </div>
        </TabsContent>

        <TabsContent value="social" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://example.com"
                {...register('website')}
              />
              {errors.website && (
                <p className="text-sm text-destructive">{errors.website.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
              <Input
                id="linkedinUrl"
                type="url"
                placeholder="https://linkedin.com/in/username"
                {...register('linkedinUrl')}
              />
              {errors.linkedinUrl && (
                <p className="text-sm text-destructive">{errors.linkedinUrl.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="twitterUrl">Twitter URL</Label>
              <Input
                id="twitterUrl"
                type="url"
                placeholder="https://twitter.com/username"
                {...register('twitterUrl')}
              />
              {errors.twitterUrl && (
                <p className="text-sm text-destructive">{errors.twitterUrl.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="facebookUrl">Facebook URL</Label>
              <Input
                id="facebookUrl"
                type="url"
                placeholder="https://facebook.com/username"
                {...register('facebookUrl')}
              />
              {errors.facebookUrl && (
                <p className="text-sm text-destructive">{errors.facebookUrl.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="leadSource">Lead Source</Label>
              <Input
                id="leadSource"
                placeholder="UTM source, campaign tracking"
                {...register('leadSource')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="campaignId">Campaign ID</Label>
              <Input
                id="campaignId"
                placeholder="Marketing campaign ID"
                {...register('campaignId')}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="followup" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="lastContactedAt">Last Contacted</Label>
              <DatePicker
                value={watch('lastContactedAt') ? new Date(watch('lastContactedAt')!) : undefined}
                onChange={(date) => setValue('lastContactedAt', date ? date.toISOString() : '')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nextFollowUpDate">Next Follow-up Date</Label>
              <DatePicker
                value={watch('nextFollowUpDate') ? new Date(watch('nextFollowUpDate')!) : undefined}
                onChange={(date) => setValue('nextFollowUpDate', date ? date.toISOString() : '')}
              />
            </div>
          </div>
          {lead && (
            <div className="border-t pt-4">
              <LeadFollowupList
                leadId={lead.id}
                followups={lead.followups || []}
                onUpdate={onSuccess}
              />
            </div>
          )}
        </TabsContent>
      </Tabs>

      <div className="flex flex-col sm:flex-row justify-end gap-2 pt-6 border-t">
        <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
          {isLoading ? 'Saving...' : lead ? 'Update Lead' : 'Create Lead'}
        </Button>
      </div>
    </form>
  );
}

