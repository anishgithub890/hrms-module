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
import { workforcePlanningApi } from '@/lib/api/workforce-planning';
import { WorkforceBudget } from '@/lib/types';
import toast from 'react-hot-toast';

const budgetSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  amount: z.number().min(0, 'Amount must be 0 or greater'),
  currency: z.string().optional(),
  quarter: z.number().min(1).max(4).optional().or(z.literal(undefined)),
  year: z.number().min(2000).max(2100),
  notes: z.string().optional().or(z.literal('')),
});

type BudgetFormData = z.infer<typeof budgetSchema>;

interface WorkforceBudgetFormProps {
  budget?: WorkforceBudget | null;
  planId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const budgetCategories = [
  'salary',
  'benefits',
  'training',
  'recruitment',
  'retention',
  'technology',
  'facilities',
  'other',
];

const currencies = ['AED', 'USD', 'EUR', 'GBP', 'INR'];

export function WorkforceBudgetForm({
  budget,
  planId,
  open,
  onOpenChange,
  onSuccess,
}: WorkforceBudgetFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category: budget?.category || '',
      amount: budget?.amount || 0,
      currency: budget?.currency || 'AED',
      quarter: budget?.quarter || undefined,
      year: budget?.year || new Date().getFullYear(),
      notes: budget?.notes || '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        category: budget?.category || '',
        amount: budget?.amount || 0,
        currency: budget?.currency || 'AED',
        quarter: budget?.quarter || undefined,
        year: budget?.year || new Date().getFullYear(),
        notes: budget?.notes || '',
      });
    }
  }, [open, budget, reset]);

  const onSubmit = async (data: BudgetFormData) => {
    try {
      setLoading(true);

      const submitData: any = {
        category: data.category,
        amount: data.amount,
        currency: data.currency || 'AED',
        year: data.year,
      };

      if (data.quarter) submitData.quarter = data.quarter;
      if (data.notes) submitData.notes = data.notes;

      if (budget) {
        await workforcePlanningApi.updateBudget(budget.id, submitData);
        toast.success('Budget updated successfully');
      } else {
        await workforcePlanningApi.addBudget(planId, submitData);
        toast.success('Budget added successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save budget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {budget ? 'Edit Budget' : 'Add Budget'}
          </DialogTitle>
          <DialogDescription>
            {budget ? 'Update the budget details.' : 'Add a new budget to the workforce plan.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">
                Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={watch('category')}
                onValueChange={(value) => setValue('category', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {budgetCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={watch('currency') || 'AED'}
                onValueChange={(value) => setValue('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((curr) => (
                    <SelectItem key={curr} value={curr}>
                      {curr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">
              Amount <span className="text-red-500">*</span>
            </Label>
            <Input
              id="amount"
              type="number"
              min="0"
              step="0.01"
              {...register('amount', { valueAsNumber: true })}
            />
            {errors.amount && (
              <p className="text-sm text-red-500">{errors.amount.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">
                Year <span className="text-red-500">*</span>
              </Label>
              <Input
                id="year"
                type="number"
                min="2000"
                max="2100"
                {...register('year', { valueAsNumber: true })}
              />
              {errors.year && (
                <p className="text-sm text-red-500">{errors.year.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="quarter">Quarter</Label>
              <Select
                value={watch('quarter')?.toString() || 'none'}
                onValueChange={(value) => setValue('quarter', value === 'none' ? undefined : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select quarter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="1">Q1</SelectItem>
                  <SelectItem value="2">Q2</SelectItem>
                  <SelectItem value="3">Q3</SelectItem>
                  <SelectItem value="4">Q4</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Enter additional notes"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : budget ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

