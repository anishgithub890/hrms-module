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
import { priceBookApi, PriceBook } from '@/lib/api/price-book';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';

const priceBookSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().or(z.literal('')),
  currency: z.string().min(1, 'Currency is required'),
  isActive: z.boolean(),
  isStandard: z.boolean(),
  validFrom: z.string().optional().or(z.literal('')),
  validTo: z.string().optional().or(z.literal('')),
});

type PriceBookFormData = z.infer<typeof priceBookSchema>;

interface PriceBookFormProps {
  priceBook?: PriceBook | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function PriceBookForm({ priceBook, onSuccess, onCancel }: PriceBookFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [validFromOpen, setValidFromOpen] = useState(false);
  const [validToOpen, setValidToOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PriceBookFormData>({
    resolver: zodResolver(priceBookSchema),
    defaultValues: {
      name: priceBook?.name || '',
      description: priceBook?.description || '',
      currency: priceBook?.currency || 'AED',
      isActive: priceBook?.isActive ?? true,
      isStandard: priceBook?.isStandard ?? false,
      validFrom: priceBook?.validFrom ? formatDateToLocalString(new Date(priceBook.validFrom)) : '',
      validTo: priceBook?.validTo ? formatDateToLocalString(new Date(priceBook.validTo)) : '',
    },
  });

  const validFrom = watch('validFrom');
  const validTo = watch('validTo');
  const isActive = watch('isActive');
  const isStandard = watch('isStandard');

  const onSubmit = async (data: PriceBookFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        description: data.description || undefined,
        validFrom: data.validFrom ? parseLocalDateString(data.validFrom).toISOString() : undefined,
        validTo: data.validTo ? parseLocalDateString(data.validTo).toISOString() : undefined,
      };

      if (priceBook) {
        await priceBookApi.updatePriceBook(priceBook.id, submitData);
        toast.success('Price book updated successfully');
      } else {
        await priceBookApi.createPriceBook(submitData);
        toast.success('Price book created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save price book');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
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
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="validFrom">Valid From</Label>
          <Popover open={validFromOpen} onOpenChange={setValidFromOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {validFrom ? format(parseLocalDateString(validFrom), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={validFrom ? parseLocalDateString(validFrom) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('validFrom', formatDateToLocalString(date));
                    setValidFromOpen(false);
                  } else {
                    setValue('validFrom', '');
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label htmlFor="validTo">Valid To</Label>
          <Popover open={validToOpen} onOpenChange={setValidToOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {validTo ? format(parseLocalDateString(validTo), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={validTo ? parseLocalDateString(validTo) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('validTo', formatDateToLocalString(date));
                    setValidToOpen(false);
                  } else {
                    setValue('validTo', '');
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="isActive"
            checked={isActive}
            onCheckedChange={(checked) => setValue('isActive', checked)}
          />
          <Label htmlFor="isActive">Active</Label>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="isStandard"
            checked={isStandard}
            onCheckedChange={(checked) => setValue('isStandard', checked)}
          />
          <Label htmlFor="isStandard">Standard Price Book</Label>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : priceBook ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

