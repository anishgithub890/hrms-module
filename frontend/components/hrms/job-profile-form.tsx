'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { JobProfile, organizationalManagementApi } from '@/lib/api/organizational-management';
import toast from 'react-hot-toast';

const jobProfileSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().or(z.literal('')),
  requirements: z.string().optional().or(z.literal('')),
  responsibilities: z.string().optional().or(z.literal('')),
  qualifications: z.string().optional().or(z.literal('')),
  experienceLevel: z.string().optional().or(z.literal('')),
  salaryRangeMin: z.number().optional().or(z.literal('')),
  salaryRangeMax: z.number().optional().or(z.literal('')),
  currency: z.string().optional(),
  isActive: z.boolean().optional(),
});

type JobProfileFormData = z.infer<typeof jobProfileSchema>;

interface JobProfileFormProps {
  jobProfile?: JobProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function JobProfileForm({
  jobProfile,
  open,
  onOpenChange,
  onSuccess,
}: JobProfileFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<JobProfileFormData>({
    resolver: zodResolver(jobProfileSchema),
    defaultValues: {
      code: jobProfile?.code || '',
      title: jobProfile?.title || '',
      description: jobProfile?.description || '',
      requirements: jobProfile?.requirements || '',
      responsibilities: jobProfile?.responsibilities || '',
      qualifications: jobProfile?.qualifications || '',
      experienceLevel: jobProfile?.experienceLevel || '',
      salaryRangeMin: jobProfile?.salaryRangeMin ?? undefined,
      salaryRangeMax: jobProfile?.salaryRangeMax ?? undefined,
      currency: jobProfile?.currency || 'AED',
      isActive: jobProfile?.isActive ?? true,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        code: jobProfile?.code || '',
        title: jobProfile?.title || '',
        description: jobProfile?.description || '',
        requirements: jobProfile?.requirements || '',
        responsibilities: jobProfile?.responsibilities || '',
        qualifications: jobProfile?.qualifications || '',
        experienceLevel: jobProfile?.experienceLevel || '',
        salaryRangeMin: jobProfile?.salaryRangeMin ?? undefined,
        salaryRangeMax: jobProfile?.salaryRangeMax ?? undefined,
        currency: jobProfile?.currency || 'AED',
        isActive: jobProfile?.isActive ?? true,
      });
    }
  }, [open, jobProfile, reset]);

  const onSubmit = async (data: JobProfileFormData) => {
    try {
      setLoading(true);

      const submitData: any = {
        code: data.code,
        title: data.title,
        currency: data.currency || 'AED',
        isActive: data.isActive ?? true,
      };

      if (data.description) submitData.description = data.description;
      if (data.requirements) submitData.requirements = data.requirements;
      if (data.responsibilities) submitData.responsibilities = data.responsibilities;
      if (data.qualifications) submitData.qualifications = data.qualifications;
      if (data.experienceLevel) submitData.experienceLevel = data.experienceLevel;
      if (data.salaryRangeMin) submitData.salaryRangeMin = Number(data.salaryRangeMin);
      if (data.salaryRangeMax) submitData.salaryRangeMax = Number(data.salaryRangeMax);

      if (jobProfile) {
        await organizationalManagementApi.updateJobProfile(jobProfile.id, submitData);
        toast.success('Job profile updated successfully');
      } else {
        await organizationalManagementApi.createJobProfile(submitData);
        toast.success('Job profile created successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save job profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {jobProfile ? 'Edit Job Profile' : 'Create Job Profile'}
          </DialogTitle>
          <DialogDescription>
            {jobProfile ? 'Update the job profile details.' : 'Create a new job profile.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="code">
                Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="code"
                {...register('code')}
                placeholder="JP-001"
              />
              {errors.code && (
                <p className="text-sm text-red-500">{errors.code.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="Senior Developer"
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="experienceLevel">Experience Level</Label>
              <Select
                value={watch('experienceLevel') || 'none'}
                onValueChange={(value) => setValue('experienceLevel', value === 'none' ? '' : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="entry">Entry</SelectItem>
                  <SelectItem value="mid">Mid</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                  <SelectItem value="executive">Executive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                {...register('currency')}
                placeholder="AED"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="salaryRangeMin">Min Salary</Label>
              <Input
                id="salaryRangeMin"
                type="number"
                {...register('salaryRangeMin', { valueAsNumber: true })}
                placeholder="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="salaryRangeMax">Max Salary</Label>
              <Input
                id="salaryRangeMax"
                type="number"
                {...register('salaryRangeMax', { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Enter description"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements">Requirements</Label>
            <Textarea
              id="requirements"
              {...register('requirements')}
              placeholder="Enter requirements"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsibilities">Responsibilities</Label>
            <Textarea
              id="responsibilities"
              {...register('responsibilities')}
              placeholder="Enter responsibilities"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="qualifications">Qualifications</Label>
            <Textarea
              id="qualifications"
              {...register('qualifications')}
              placeholder="Enter qualifications"
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={watch('isActive')}
              onCheckedChange={(checked) => setValue('isActive', checked)}
            />
            <Label htmlFor="isActive">Active</Label>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : jobProfile ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

