'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { socialCrmApi, SocialInteraction } from '@/lib/api/social-crm';
import { socialCrmApi as socialApi } from '@/lib/api/social-crm';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';

const interactionSchema = z.object({
  socialProfileId: z.string().min(1, 'Social profile is required'),
  type: z.string().min(1, 'Type is required'),
  content: z.string().optional().or(z.literal('')),
  url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  postedAt: z.string().min(1, 'Posted date is required'),
  sentiment: z.string().optional().or(z.literal('')),
});

type InteractionFormData = z.infer<typeof interactionSchema>;

interface SocialInteractionFormProps {
  interaction?: SocialInteraction | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function SocialInteractionForm({ interaction, onSuccess, onCancel }: SocialInteractionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [profiles, setProfiles] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<InteractionFormData>({
    resolver: zodResolver(interactionSchema),
    defaultValues: {
      socialProfileId: interaction?.socialProfileId || '',
      type: interaction?.type || 'post',
      content: interaction?.content || '',
      url: interaction?.url || '',
      postedAt: interaction?.postedAt ? formatDateToLocalString(new Date(interaction.postedAt)) : formatDateToLocalString(new Date()),
      sentiment: interaction?.sentiment || '',
    },
  });

  const socialProfileId = watch('socialProfileId');
  const type = watch('type');
  const sentiment = watch('sentiment');

  useEffect(() => {
    socialApi.getSocialProfiles({ limit: 100 }).then((response) => {
      setProfiles(response.data || []);
    }).catch(() => {
      setProfiles([]);
    });
  }, []);

  const onSubmit = async (data: InteractionFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        content: data.content || undefined,
        url: data.url || undefined,
        postedAt: parseLocalDateString(data.postedAt).toISOString(),
        sentiment: data.sentiment || undefined,
      };

      if (interaction) {
        await socialCrmApi.updateSocialInteraction(interaction.id, submitData);
        toast.success('Social interaction updated successfully');
      } else {
        await socialCrmApi.createSocialInteraction(submitData);
        toast.success('Social interaction created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save social interaction');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="socialProfileId">Social Profile *</Label>
        <Select
          value={socialProfileId || undefined}
          onValueChange={(value) => setValue('socialProfileId', value, { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select social profile" />
          </SelectTrigger>
          <SelectContent>
            {profiles.map((profile) => (
              <SelectItem key={profile.id} value={profile.id}>
                {profile.platform} - {profile.username || profile.profileUrl}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.socialProfileId && <p className="text-sm text-destructive">{errors.socialProfileId.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type *</Label>
          <Select
            value={type}
            onValueChange={(value) => setValue('type', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="post">Post</SelectItem>
              <SelectItem value="comment">Comment</SelectItem>
              <SelectItem value="like">Like</SelectItem>
              <SelectItem value="share">Share</SelectItem>
              <SelectItem value="mention">Mention</SelectItem>
            </SelectContent>
          </Select>
          {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="sentiment">Sentiment</Label>
          <Select
            value={sentiment || undefined}
            onValueChange={(value) => setValue('sentiment', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select sentiment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="positive">Positive</SelectItem>
              <SelectItem value="negative">Negative</SelectItem>
              <SelectItem value="neutral">Neutral</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Content</Label>
        <Textarea id="content" {...register('content')} rows={4} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="url">URL</Label>
        <Input id="url" {...register('url')} type="url" placeholder="https://..." />
        {errors.url && <p className="text-sm text-destructive">{errors.url.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="postedAt">Posted At *</Label>
        <Input id="postedAt" {...register('postedAt')} type="date" />
        {errors.postedAt && <p className="text-sm text-destructive">{errors.postedAt.message}</p>}
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : interaction ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

