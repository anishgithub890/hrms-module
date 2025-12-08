'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { salesForecastApi, SalesForecast } from '@/lib/api/sales-forecast';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';

const salesForecastSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  period: z.string().min(1, 'Period is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  forecastType: z.string().min(1, 'Forecast type is required'),
  target: z.number().min(0, 'Target must be greater than 0'),
  currency: z.string().min(1, 'Currency is required'),
});

type SalesForecastFormData = z.infer<typeof salesForecastSchema>;

interface SalesForecastFormProps {
  salesForecast?: SalesForecast | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function SalesForecastForm({ salesForecast, onSuccess, onCancel }: SalesForecastFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<SalesForecastFormData>({
    resolver: zodResolver(salesForecastSchema),
    defaultValues: {
      name: salesForecast?.name || '',
      period: salesForecast?.period || 'monthly',
      startDate: salesForecast?.startDate ? formatDateToLocalString(new Date(salesForecast.startDate)) : '',
      endDate: salesForecast?.endDate ? formatDateToLocalString(new Date(salesForecast.endDate)) : '',
      forecastType: salesForecast?.forecastType || 'revenue',
      target: salesForecast?.target || 0,
      currency: salesForecast?.currency || 'AED',
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  const onSubmit = async (data: SalesForecastFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: parseLocalDateString(data.endDate).toISOString(),
      };

      if (salesForecast) {
        await salesForecastApi.updateSalesForecast(salesForecast.id, submitData);
        toast.success('Sales forecast updated successfully');
      } else {
        await salesForecastApi.createSalesForecast(submitData);
        toast.success('Sales forecast created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save sales forecast');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" {...register('name')} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="period">Period *</Label>
          <Select
            value={watch('period')}
            onValueChange={(value) => setValue('period', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
          {errors.period && <p className="text-sm text-destructive">{errors.period.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="forecastType">Forecast Type *</Label>
          <Select
            value={watch('forecastType')}
            onValueChange={(value) => setValue('forecastType', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="revenue">Revenue</SelectItem>
              <SelectItem value="quantity">Quantity</SelectItem>
              <SelectItem value="units">Units</SelectItem>
            </SelectContent>
          </Select>
          {errors.forecastType && <p className="text-sm text-destructive">{errors.forecastType.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date *</Label>
          <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {startDate ? format(parseLocalDateString(startDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={startDate ? parseLocalDateString(startDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('startDate', formatDateToLocalString(date), { shouldValidate: true });
                    setStartDateOpen(false);
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.startDate && <p className="text-sm text-destructive">{errors.startDate.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">End Date *</Label>
          <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {endDate ? format(parseLocalDateString(endDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={endDate ? parseLocalDateString(endDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('endDate', formatDateToLocalString(date), { shouldValidate: true });
                    setEndDateOpen(false);
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.endDate && <p className="text-sm text-destructive">{errors.endDate.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="target">Target *</Label>
          <Input
            id="target"
            type="number"
            step="0.01"
            {...register('target', { valueAsNumber: true })}
          />
          {errors.target && <p className="text-sm text-destructive">{errors.target.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Currency *</Label>
          <Select
            value={watch('currency')}
            onValueChange={(value) => setValue('currency', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AED">AED</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
              <SelectItem value="GBP">GBP</SelectItem>
            </SelectContent>
          </Select>
          {errors.currency && <p className="text-sm text-destructive">{errors.currency.message}</p>}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : salesForecast ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

