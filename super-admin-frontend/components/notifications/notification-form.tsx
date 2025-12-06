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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { notificationApi, Notification } from '@/lib/api/notification';
import { Company } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';

const notificationSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  type: z.enum(['info', 'success', 'warning', 'error']).optional(),
  category: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
  isGlobal: z.boolean().optional(),
  targetCompanyId: z.string().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
}).refine((data) => {
  // If not global, targetCompanyId is required
  if (!data.isGlobal && !data.targetCompanyId) {
    return false;
  }
  return true;
}, {
  message: 'Target company is required when notification is not global',
  path: ['targetCompanyId'],
});

type NotificationFormData = z.infer<typeof notificationSchema>;

interface NotificationFormProps {
  notification?: Notification | null;
  companies: Company[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function NotificationForm({ notification, companies, onSuccess, onCancel }: NotificationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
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
          type: notification.type as 'info' | 'success' | 'warning' | 'error',
          category: notification.category,
          priority: notification.priority as 'low' | 'normal' | 'high' | 'urgent',
          isGlobal: notification.isGlobal,
          targetCompanyId: notification.targetCompanyId || '',
          startDate: notification.startDate
            ? formatDateToLocalString(new Date(notification.startDate))
            : '',
          endDate: notification.endDate
            ? formatDateToLocalString(new Date(notification.endDate))
            : '',
        }
      : {
          type: 'info',
          priority: 'normal',
          isGlobal: false,
        },
  });

  const isGlobal = watch('isGlobal');

  const onSubmit = async (data: NotificationFormData) => {
    setIsLoading(true);
    try {
      const submitData: any = {
        ...data,
        // Only set targetCompanyId if not global and company is selected
        targetCompanyId: data.isGlobal ? undefined : (data.targetCompanyId || undefined),
        startDate: data.startDate || undefined,
        endDate: data.endDate || undefined,
      };

      if (notification) {
        await notificationApi.updateNotification(notification.id, submitData);
        toast.success('Notification updated successfully');
      } else {
        await notificationApi.createNotification(submitData);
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={watch('type')}
            onValueChange={(value) => setValue('type', value as 'info' | 'success' | 'warning' | 'error')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select
            value={watch('priority')}
            onValueChange={(value) => setValue('priority', value as 'low' | 'normal' | 'high' | 'urgent')}
          >
            <SelectTrigger>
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

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Input id="category" {...register('category')} placeholder="e.g., system, maintenance, update" />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isGlobal"
          checked={watch('isGlobal') || false}
          onCheckedChange={(checked: boolean) => {
            setValue('isGlobal', checked);
            // Clear targetCompanyId when switching to global
            if (checked) {
              setValue('targetCompanyId', '', { shouldValidate: true });
            }
          }}
        />
        <Label htmlFor="isGlobal">Global Notification (All Companies)</Label>
      </div>

      {!isGlobal && (
        <div className="space-y-2">
          <Label htmlFor="targetCompanyId">Target Company *</Label>
          <Select
            value={watch('targetCompanyId') || ''}
            onValueChange={(value) => setValue('targetCompanyId', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select company" />
            </SelectTrigger>
            <SelectContent>
              {companies.map((company) => (
                <SelectItem key={company.id} value={company.id}>
                  {company.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.targetCompanyId && (
            <p className="text-sm text-destructive mt-1">{errors.targetCompanyId.message}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date (Optional)</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="startDate"
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !watch('startDate') && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {watch('startDate') ? (
                  format(parseLocalDateString(watch('startDate')!), "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={watch('startDate') ? parseLocalDateString(watch('startDate')!) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('startDate', formatDateToLocalString(date), { shouldValidate: true });
                  } else {
                    setValue('startDate', '', { shouldValidate: true });
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.startDate && (
            <p className="text-sm text-destructive mt-1">{errors.startDate.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">End Date (Optional)</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="endDate"
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !watch('endDate') && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {watch('endDate') ? (
                  format(parseLocalDateString(watch('endDate')!), "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={watch('endDate') ? parseLocalDateString(watch('endDate')!) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('endDate', formatDateToLocalString(date), { shouldValidate: true });
                  } else {
                    setValue('endDate', '', { shouldValidate: true });
                  }
                }}
                disabled={(date) => {
                  const startDate = watch('startDate');
                  if (startDate) {
                    return date < parseLocalDateString(startDate);
                  }
                  return false;
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.endDate && (
            <p className="text-sm text-destructive mt-1">{errors.endDate.message}</p>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : notification ? 'Update Notification' : 'Create Notification'}
        </Button>
      </div>
    </form>
  );
}

