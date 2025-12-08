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
import { accountContactRelationshipsApi, ContactRelationship } from '@/lib/api/account-contact-relationships';
import { crmApi } from '@/lib/api/crm';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Contact } from '@/lib/types';

const contactRelationshipSchema = z.object({
  contactId: z.string().min(1, 'Contact is required'),
  relatedContactId: z.string().min(1, 'Related contact is required'),
  relationshipType: z.string().min(1, 'Relationship type is required'),
  description: z.string().optional().or(z.literal('')),
  isActive: z.boolean(),
}).refine((data) => data.contactId !== data.relatedContactId, {
  message: 'Contact cannot be related to itself',
  path: ['relatedContactId'],
});

type ContactRelationshipFormData = z.infer<typeof contactRelationshipSchema>;

interface ContactRelationshipFormProps {
  relationship?: ContactRelationship | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function ContactRelationshipForm({ relationship, onSuccess, onCancel }: ContactRelationshipFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ContactRelationshipFormData>({
    resolver: zodResolver(contactRelationshipSchema),
    defaultValues: {
      contactId: relationship?.contactId || '',
      relatedContactId: relationship?.relatedContactId || '',
      relationshipType: relationship?.relationshipType || 'colleague',
      description: relationship?.description || '',
      isActive: relationship?.isActive ?? true,
    },
  });

  const contactId = watch('contactId');
  const relatedContactId = watch('relatedContactId');
  const isActive = watch('isActive');

  useEffect(() => {
    crmApi.getContacts({ limit: 100 }).then((response) => {
      setContacts(response.data || []);
    }).catch(() => {
      setContacts([]);
    });
  }, []);

  // Filter out selected contact from related contacts
  const availableRelatedContacts = contacts.filter(c => c.id !== contactId);

  const onSubmit = async (data: ContactRelationshipFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        description: data.description || undefined,
      };

      if (relationship) {
        await accountContactRelationshipsApi.updateContactRelationship(relationship.id, submitData);
        toast.success('Contact relationship updated successfully');
      } else {
        await accountContactRelationshipsApi.createContactRelationship(submitData);
        toast.success('Contact relationship created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save contact relationship');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contactId">Contact *</Label>
          <Select
            value={contactId || undefined}
            onValueChange={(value) => setValue('contactId', value, { shouldValidate: true })}
            disabled={!!relationship}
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
          {errors.contactId && <p className="text-sm text-destructive">{errors.contactId.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="relatedContactId">Related Contact *</Label>
          <Select
            value={relatedContactId || undefined}
            onValueChange={(value) => setValue('relatedContactId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select related contact" />
            </SelectTrigger>
            <SelectContent>
              {availableRelatedContacts.map((contact) => (
                <SelectItem key={contact.id} value={contact.id}>
                  {contact.firstName} {contact.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.relatedContactId && <p className="text-sm text-destructive">{errors.relatedContactId.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="relationshipType">Relationship Type *</Label>
        <Select
          value={watch('relationshipType')}
          onValueChange={(value) => setValue('relationshipType', value, { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="colleague">Colleague</SelectItem>
            <SelectItem value="manager">Manager</SelectItem>
            <SelectItem value="direct_report">Direct Report</SelectItem>
            <SelectItem value="peer">Peer</SelectItem>
            <SelectItem value="partner">Partner</SelectItem>
            <SelectItem value="assistant">Assistant</SelectItem>
            <SelectItem value="referrer">Referrer</SelectItem>
            <SelectItem value="influencer">Influencer</SelectItem>
          </SelectContent>
        </Select>
        {errors.relationshipType && <p className="text-sm text-destructive">{errors.relationshipType.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={isActive}
          onCheckedChange={(checked) => setValue('isActive', checked)}
        />
        <Label htmlFor="isActive">Active</Label>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : relationship ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

