'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { socialCrmApi, SocialProfile } from '@/lib/api/social-crm';
import toast from 'react-hot-toast';
import { useState } from 'react';

const profileSchema = z.object({
  entityType: z.string().min(1, 'Entity type is required'),
  entityId: z.string().min(1, 'Entity ID is required'),
  platform: z.string().min(1, 'Platform is required'),
  profileUrl: z.string().url('Must be a valid URL'),
  profileId: z.string().optional().or(z.literal('')),
  username: z.string().optional().or(z.literal('')),
  followers: z.number().min(0).optional().or(z.literal('')),
  following: z.number().min(0).optional().or(z.literal('')),
  posts: z.number().min(0).optional().or(z.literal('')),
  isVerified: z.boolean(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface SocialProfileFormProps {
  profile?: SocialProfile | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function SocialProfileForm({ profile, onSuccess, onCancel }: SocialProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      entityType: profile?.entityType || 'contact',
      entityId: profile?.entityId || '',
      platform: profile?.platform || 'linkedin',
      profileUrl: profile?.profileUrl || '',
      profileId: profile?.profileId || '',
      username: profile?.username || '',
      followers: profile?.followers ?? undefined,
      following: profile?.following ?? undefined,
      posts: profile?.posts ?? undefined,
      isVerified: profile?.isVerified ?? false,
    },
  });

  const entityType = watch('entityType');
  const platform = watch('platform');
  const isVerified = watch('isVerified');

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        profileId: data.profileId || undefined,
        username: data.username || undefined,
        followers: data.followers || undefined,
        following: data.following || undefined,
        posts: data.posts || undefined,
      };

      if (profile) {
        await socialCrmApi.updateSocialProfile(profile.id, submitData);
        toast.success('Social profile updated successfully');
      } else {
        await socialCrmApi.createSocialProfile(submitData);
        toast.success('Social profile created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save social profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="entityType">Entity Type *</Label>
          <Select
            value={entityType}
            onValueChange={(value) => setValue('entityType', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lead">Lead</SelectItem>
              <SelectItem value="contact">Contact</SelectItem>
              <SelectItem value="account">Account</SelectItem>
            </SelectContent>
          </Select>
          {errors.entityType && <p className="text-sm text-destructive">{errors.entityType.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="platform">Platform *</Label>
          <Select
            value={platform}
            onValueChange={(value) => setValue('platform', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
              <SelectItem value="twitter">Twitter</SelectItem>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
              <SelectItem value="youtube">YouTube</SelectItem>
            </SelectContent>
          </Select>
          {errors.platform && <p className="text-sm text-destructive">{errors.platform.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="entityId">Entity ID *</Label>
        <Input id="entityId" {...register('entityId')} placeholder="Enter entity ID" />
        {errors.entityId && <p className="text-sm text-destructive">{errors.entityId.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="profileUrl">Profile URL *</Label>
        <Input id="profileUrl" {...register('profileUrl')} type="url" placeholder="https://..." />
        {errors.profileUrl && <p className="text-sm text-destructive">{errors.profileUrl.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" {...register('username')} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="profileId">Profile ID</Label>
          <Input id="profileId" {...register('profileId')} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="followers">Followers</Label>
          <Input
            id="followers"
            type="number"
            {...register('followers', { valueAsNumber: true })}
            min={0}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="following">Following</Label>
          <Input
            id="following"
            type="number"
            {...register('following', { valueAsNumber: true })}
            min={0}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="posts">Posts</Label>
          <Input
            id="posts"
            type="number"
            {...register('posts', { valueAsNumber: true })}
            min={0}
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isVerified"
          checked={isVerified}
          onCheckedChange={(checked) => setValue('isVerified', checked)}
        />
        <Label htmlFor="isVerified">Verified Account</Label>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : profile ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

