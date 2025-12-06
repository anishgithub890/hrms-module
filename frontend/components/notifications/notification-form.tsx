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
import { notificationApi, Notification } from '@/lib/api/notification';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';

const notificationSchema = z.object({
  title: z.string().min(2, 'Title is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  type: z.enum(['info', 'warning', 'error', 'maintenance', 'success']),
  category: z.enum(['general', 'backend_maintenance', 'frontend_maintenance', 'system_update']),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  isGlobal: z.boolean(),
  isActive: z.boolean(),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
  targetCompanyId: z.string().optional().or(z.literal('')),
});

type NotificationFormData = z.infer<typeof notificationSchema>;

interface NotificationFormProps {
  notification?: Notification | null;
  onSuccess: () => void;
}

export function NotificationForm({ notification, onSuccess }: NotificationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await companyApi.getCompanies({ limit: 1000 });
      setCompanies(response.data || []);
    } catch (error: any) {
      console.error('Failed to fetch companies:', error);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<NotificationFormData>({
    resolver: zodResolver(notificationSchema),
    defaultValues: notification
      ? {
          title: notification.title,
          message: notification.message,
          type: notification.type,
          category: notification.category,
          priority: notification.priority,
          isGlobal: notification.isGlobal,
          isActive: notification.isActive,
          startDate: notification.startDate
            ? formatDateToLocalString(new Date(notification.startDate))
            : undefined,
          endDate: notification.endDate
            ? formatDateToLocalString(new Date(notification.endDate))
            : undefined,
          targetCompanyId: notification.targetCompanyId || undefined,
        }
      : {
          type: 'info',
          category: 'general',
          priority: 'normal',
          isGlobal: true,
          isActive: true,
        },
  });

  const isGlobal = watch('isGlobal');

  const onSubmit = async (data: NotificationFormData) => {
    setIsLoading(true);
    try {
      const payload: any = {
        title: data.title,
        message: data.message,
        type: data.type,
        category: data.category,
        priority: data.priority,
        isGlobal: data.isGlobal,
        isActive: data.isActive,
      };

      if (data.startDate && data.startDate.trim()) {
        payload.startDate = new Date(data.startDate).toISOString();
      }
      if (data.endDate && data.endDate.trim()) {
        payload.endDate = new Date(data.endDate).toISOString();
      }
      if (!data.isGlobal && data.targetCompanyId && data.targetCompanyId.trim()) {
        payload.targetCompanyId = data.targetCompanyId.trim();
      }

      if (notification) {
        await notificationApi.updateNotification(notification.id, payload);
        toast.success('Notification updated successfully');
      } else {
        await notificationApi.createNotification(payload);
        toast.success('Notification created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save notification');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input id="title" {...register('title')} />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Message *</Label>
        <Textarea
          id="message"
          {...register('message')}
          rows={4}
          placeholder="Enter notification message..."
        />
        {errors.message && (
          <p className="text-sm text-destructive">{errors.message.message}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type *</Label>
          <Select
            value={watch('type')}
            onValueChange={(value) => setValue('type', value as any)}
          >
            <SelectTrigger id="type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="success">Success</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select
            value={watch('category')}
            onValueChange={(value) => setValue('category', value as any)}
          >
            <SelectTrigger id="category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">General</SelectItem>
              <SelectItem value="backend_maintenance">Backend Maintenance</SelectItem>
              <SelectItem value="frontend_maintenance">Frontend Maintenance</SelectItem>
              <SelectItem value="system_update">System Update</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority *</Label>
          <Select
            value={watch('priority')}
            onValueChange={(value) => setValue('priority', value as any)}
          >
            <SelectTrigger id="priority">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="isGlobal">Global Notification</Label>
            <p className="text-sm text-muted-foreground">
              Show to all users or specific company
            </p>
          </div>
          <Switch
            id="isGlobal"
            checked={isGlobal}
            onCheckedChange={(checked) => setValue('isGlobal', checked)}
          />
        </div>

        {!isGlobal && (
          <div className="space-y-2">
            <Label htmlFor="targetCompanyId">Target Company</Label>
            <Select
              value={watch('targetCompanyId') || 'none'}
              onValueChange={(value) =>
                setValue('targetCompanyId', value === 'none' ? undefined : value)
              }
            >
              <SelectTrigger id="targetCompanyId">
                <SelectValue placeholder="Select company" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="isActive">Active</Label>
            <p className="text-sm text-muted-foreground">
              Whether notification is currently active
            </p>
          </div>
          <Switch
            id="isActive"
            checked={watch('isActive')}
            onCheckedChange={(checked) => setValue('isActive', checked)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date (Optional)</Label>
          <DatePicker
            value={watch('startDate') ? parseLocalDateString(watch('startDate')!) : undefined}
            onChange={(date) => {
              setValue('startDate', date ? formatDateToLocalString(date) : undefined);
            }}
            placeholder="Select start date"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">End Date (Optional)</Label>
          <DatePicker
            value={watch('endDate') ? parseLocalDateString(watch('endDate')!) : undefined}
            onChange={(date) => {
              setValue('endDate', date ? formatDateToLocalString(date) : undefined);
            }}
            placeholder="Select end date"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : notification ? 'Update Notification' : 'Create Notification'}
        </Button>
      </div>
    </form>
  );
}

