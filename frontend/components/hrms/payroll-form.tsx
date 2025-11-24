'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { hrmsApi } from '@/lib/api/hrms';
import { Payroll, Employee } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';

const payrollSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  month: z.number().min(1).max(12, 'Month must be between 1 and 12'),
  year: z.number().min(2000).max(2100, 'Year must be between 2000 and 2100'),
  basicSalary: z.number().min(0, 'Basic salary must be greater than or equal to 0'),
  allowances: z.number().min(0, 'Allowances must be greater than or equal to 0').optional(),
  deductions: z.number().min(0, 'Deductions must be greater than or equal to 0').optional(),
  status: z.enum(['draft', 'processed', 'paid']).optional(),
  notes: z.string().optional(),
});

type PayrollFormData = z.infer<typeof payrollSchema>;

interface PayrollFormProps {
  payroll?: Payroll | null;
  employees: Employee[];
  onSuccess: () => void;
}

export function PayrollForm({ payroll, employees, onSuccess }: PayrollFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [netSalary, setNetSalary] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PayrollFormData>({
    resolver: zodResolver(payrollSchema),
    defaultValues: payroll
      ? {
          employeeId: payroll.employeeId,
          month: payroll.month,
          year: payroll.year,
          basicSalary: Number(payroll.basicSalary),
          allowances: Number(payroll.allowances),
          deductions: Number(payroll.deductions),
          status: payroll.status,
          notes: payroll.notes || '',
        }
      : {
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          basicSalary: 0,
          allowances: 0,
          deductions: 0,
          status: 'draft',
        },
  });

  const basicSalary = watch('basicSalary') || 0;
  const allowances = watch('allowances') || 0;
  const deductions = watch('deductions') || 0;

  useEffect(() => {
    const calculated = Number(basicSalary) + Number(allowances) - Number(deductions);
    setNetSalary(calculated >= 0 ? calculated : 0);
  }, [basicSalary, allowances, deductions]);

  const getMonthName = (month: number) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[month - 1] || '';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const onSubmit = async (data: PayrollFormData) => {
    setIsLoading(true);
    try {
      if (payroll) {
        await hrmsApi.updatePayroll(payroll.id, data);
        toast.success('Payroll updated successfully');
      } else {
        await hrmsApi.createPayroll(data);
        toast.success('Payroll created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save payroll');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="employeeId">Employee <span className="text-destructive">*</span></Label>
          <Select
            value={watch('employeeId') || ''}
            onValueChange={(value) => setValue('employeeId', value)}
          >
            <SelectTrigger id="employeeId">
              <SelectValue placeholder="Select employee" />
            </SelectTrigger>
            <SelectContent>
              {employees.map((emp) => (
                <SelectItem key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.employeeId})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.employeeId && (
            <p className="text-sm text-destructive">{errors.employeeId.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={watch('status') || 'draft'}
            onValueChange={(value) => setValue('status', value as any)}
          >
            <SelectTrigger id="status">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="processed">Processed</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="month">Month <span className="text-destructive">*</span></Label>
          <Select
            value={watch('month')?.toString() || ''}
            onValueChange={(value) => setValue('month', parseInt(value))}
          >
            <SelectTrigger id="month">
              <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                <SelectItem key={month} value={month.toString()}>
                  {getMonthName(month)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.month && (
            <p className="text-sm text-destructive">{errors.month.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="year">Year <span className="text-destructive">*</span></Label>
          <Input
            id="year"
            type="number"
            {...register('year', { valueAsNumber: true })}
            min="2000"
            max="2100"
          />
          {errors.year && (
            <p className="text-sm text-destructive">{errors.year.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="basicSalary">Basic Salary <span className="text-destructive">*</span></Label>
          <Input
            id="basicSalary"
            type="number"
            step="0.01"
            {...register('basicSalary', { valueAsNumber: true })}
            min="0"
          />
          {errors.basicSalary && (
            <p className="text-sm text-destructive">{errors.basicSalary.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="allowances">Allowances</Label>
          <Input
            id="allowances"
            type="number"
            step="0.01"
            {...register('allowances', { valueAsNumber: true })}
            min="0"
          />
          {errors.allowances && (
            <p className="text-sm text-destructive">{errors.allowances.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="deductions">Deductions</Label>
          <Input
            id="deductions"
            type="number"
            step="0.01"
            {...register('deductions', { valueAsNumber: true })}
            min="0"
          />
          {errors.deductions && (
            <p className="text-sm text-destructive">{errors.deductions.message}</p>
          )}
        </div>
      </div>

      <div className="p-4 bg-muted/50 border rounded-md">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Net Salary</Label>
          <span className="text-2xl font-bold text-green-600">
            {formatCurrency(netSalary)}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Calculated as: Basic Salary + Allowances - Deductions
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          {...register('notes')}
          rows={3}
          placeholder="Additional notes about this payroll..."
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : payroll ? 'Update Payroll' : 'Create Payroll'}
        </Button>
      </div>
    </form>
  );
}

