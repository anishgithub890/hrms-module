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
import { Course, learningApi } from '@/lib/api/learning';
import toast from 'react-hot-toast';

const courseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  category: z.string().optional().or(z.literal('')),
  level: z.string().optional(),
  duration: z.number().optional().or(z.literal('')),
  language: z.string().optional(),
  thumbnailUrl: z.string().optional().or(z.literal('')),
  isPublished: z.boolean().optional(),
  isMandatory: z.boolean().optional(),
  passingScore: z.number().optional().or(z.literal('')),
  maxAttempts: z.number().optional().or(z.literal('')),
});

type CourseFormData = z.infer<typeof courseSchema>;

interface CourseFormProps {
  course?: Course | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CourseForm({
  course,
  open,
  onOpenChange,
  onSuccess,
}: CourseFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: course?.title || '',
      description: course?.description || '',
      category: course?.category || '',
      level: course?.level || 'beginner',
      duration: course?.duration ?? undefined,
      language: course?.language || 'en',
      thumbnailUrl: course?.thumbnailUrl || '',
      isPublished: course?.isPublished || false,
      isMandatory: course?.isMandatory || false,
      passingScore: course?.passingScore ?? undefined,
      maxAttempts: course?.maxAttempts ?? undefined,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: course?.title || '',
        description: course?.description || '',
        category: course?.category || '',
        level: course?.level || 'beginner',
        duration: course?.duration ?? undefined,
        language: course?.language || 'en',
        thumbnailUrl: course?.thumbnailUrl || '',
        isPublished: course?.isPublished || false,
        isMandatory: course?.isMandatory || false,
        passingScore: course?.passingScore ?? undefined,
        maxAttempts: course?.maxAttempts ?? undefined,
      });
    }
  }, [open, course, reset]);

  const onSubmit = async (data: CourseFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        duration: data.duration || undefined,
        passingScore: data.passingScore || undefined,
        maxAttempts: data.maxAttempts || undefined,
        category: data.category || undefined,
        thumbnailUrl: data.thumbnailUrl || undefined,
      };

      if (course) {
        await learningApi.updateCourse(course.id, submitData);
        toast.success('Course updated successfully');
      } else {
        await learningApi.createCourse(submitData);
        toast.success('Course created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  const isPublished = watch('isPublished');
  const isMandatory = watch('isMandatory');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{course ? 'Edit Course' : 'Create Course'}</DialogTitle>
          <DialogDescription>
            {course ? 'Update the course details' : 'Create a new learning course'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              {...register('title')}
              placeholder="e.g., Introduction to React"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Describe the course..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                {...register('category')}
                placeholder="e.g., Technology, Leadership"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">Level</Label>
              <Select
                value={watch('level') || 'beginner'}
                onValueChange={(value) => setValue('level', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                {...register('duration', { valueAsNumber: true })}
                placeholder="60"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select
                value={watch('language') || 'en'}
                onValueChange={(value) => setValue('language', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="de">German</SelectItem>
                  <SelectItem value="ar">Arabic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="passingScore">Passing Score (%)</Label>
              <Input
                id="passingScore"
                type="number"
                {...register('passingScore', { valueAsNumber: true })}
                placeholder="70"
                min="0"
                max="100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxAttempts">Max Attempts</Label>
              <Input
                id="maxAttempts"
                type="number"
                {...register('maxAttempts', { valueAsNumber: true })}
                placeholder="3"
                min="1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
              <Input
                id="thumbnailUrl"
                {...register('thumbnailUrl')}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="isPublished"
                checked={isPublished}
                onCheckedChange={(checked) => setValue('isPublished', checked)}
              />
              <Label htmlFor="isPublished" className="font-normal">
                Publish this course
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isMandatory"
                checked={isMandatory}
                onCheckedChange={(checked) => setValue('isMandatory', checked)}
              />
              <Label htmlFor="isMandatory" className="font-normal">
                Make this course mandatory
              </Label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : course ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

