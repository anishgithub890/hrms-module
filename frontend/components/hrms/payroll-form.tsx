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
import { useState, useEffect, useRef } from 'react';
import { useCurrency } from '@/lib/contexts/currency-context';
import { SUPPORTED_CURRENCIES } from '@/lib/utils/currency';

const payrollSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  month: z.number().min(1).max(12, 'Month must be between 1 and 12'),
  year: z.number().min(2000).max(2100, 'Year must be between 2000 and 2100'),
  basicSalary: z.number().min(0, 'Basic salary must be greater than or equal to 0'),
  allowances: z.number().min(0, 'Allowances must be greater than or equal to 0').optional(),
  deductions: z.number().min(0, 'Deductions must be greater than or equal to 0').optional(),
  // Advanced fields
  overtimeHours: z.number().min(0).optional(),
  overtimePay: z.number().min(0).optional(),
  bonus: z.number().min(0).optional(),
  commission: z.number().min(0).optional(),
  housingAllowance: z.number().min(0).optional(),
  transportAllowance: z.number().min(0).optional(),
  medicalAllowance: z.number().min(0).optional(),
  otherAllowances: z.number().min(0).optional(),
  taxAmount: z.number().min(0).optional(),
  insuranceAmount: z.number().min(0).optional(),
  otherDeductions: z.number().min(0).optional(),
  currency: z.string().optional(),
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
  const [grossSalary, setGrossSalary] = useState(0);
  const { formatCurrency, currency, currencies, convertCurrency, getExchangeRate } = useCurrency();
  const [selectedCurrency, setSelectedCurrency] = useState<string>(payroll?.currency || currency);
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const previousCurrencyRef = useRef<string>(selectedCurrency);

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
  const overtimePay = watch('overtimePay') || 0;
  const bonus = watch('bonus') || 0;
  const commission = watch('commission') || 0;
  const housingAllowance = watch('housingAllowance') || 0;
  const transportAllowance = watch('transportAllowance') || 0;
  const medicalAllowance = watch('medicalAllowance') || 0;
  const otherAllowances = watch('otherAllowances') || 0;
  const taxAmount = watch('taxAmount') || 0;
  const insuranceAmount = watch('insuranceAmount') || 0;
  const otherDeductions = watch('otherDeductions') || 0;

  // Calculate totals
  const totalAllowances = Number(allowances) + Number(housingAllowance) + Number(transportAllowance) + Number(medicalAllowance) + Number(otherAllowances);
  const totalDeductions = Number(deductions) + Number(taxAmount) + Number(insuranceAmount) + Number(otherDeductions);
  const calculatedGross = Number(basicSalary) + totalAllowances + Number(overtimePay) + Number(bonus) + Number(commission);
  const calculatedNet = calculatedGross - totalDeductions;

  useEffect(() => {
    setGrossSalary(calculatedGross >= 0 ? calculatedGross : 0);
    setNetSalary(calculatedNet >= 0 ? calculatedNet : 0);
  }, [basicSalary, allowances, deductions, overtimePay, bonus, commission, housingAllowance, transportAllowance, medicalAllowance, otherAllowances, taxAmount, insuranceAmount, otherDeductions, calculatedGross, calculatedNet]);

  // Fetch exchange rate when currency changes
  useEffect(() => {
    const fetchExchangeRate = async () => {
      if (selectedCurrency !== currency && previousCurrencyRef.current !== selectedCurrency) {
        try {
          setIsConverting(true);
          const rate = await getExchangeRate(currency, selectedCurrency);
          setExchangeRate(rate);
          previousCurrencyRef.current = selectedCurrency;
        } catch (error) {
          console.error('Failed to fetch exchange rate:', error);
          setExchangeRate(null);
        } finally {
          setIsConverting(false);
        }
      } else if (selectedCurrency === currency) {
        setExchangeRate(null);
      }
    };

    fetchExchangeRate();
  }, [selectedCurrency, currency, getExchangeRate]);

  // Handle currency change with conversion
  const handleCurrencyChange = async (newCurrency: string) => {
    if (newCurrency === selectedCurrency) return;

    const oldCurrency = selectedCurrency;
    setIsConverting(true);

    try {
      // Get exchange rate
      const rate = await getExchangeRate(oldCurrency, newCurrency);

      // Convert all amount fields
      const fieldsToConvert = [
        'basicSalary',
        'allowances',
        'overtimePay',
        'bonus',
        'commission',
        'housingAllowance',
        'transportAllowance',
        'medicalAllowance',
        'otherAllowances',
        'taxAmount',
        'insuranceAmount',
        'otherDeductions',
        'deductions',
      ];

      for (const field of fieldsToConvert) {
        const currentValue = watch(field as any) || 0;
        if (currentValue > 0) {
          const convertedValue = currentValue * rate;
          setValue(field as any, parseFloat(convertedValue.toFixed(2)));
        }
      }

      setSelectedCurrency(newCurrency);
      setExchangeRate(rate);
      previousCurrencyRef.current = newCurrency;
      toast.success(`Amounts converted from ${oldCurrency} to ${newCurrency} (Rate: ${rate.toFixed(4)})`);
    } catch (error: any) {
      console.error('Currency conversion failed:', error);
      toast.error(error.response?.data?.message || 'Failed to convert currency. Please check exchange rates.');
    } finally {
      setIsConverting(false);
    }
  };

  const getMonthName = (month: number) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[month - 1] || '';
  };

  const onSubmit = async (data: PayrollFormData) => {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        currency: selectedCurrency,
      };
      
      if (payroll) {
        await hrmsApi.updatePayroll(payroll.id, payload);
        toast.success('Payroll updated successfully');
      } else {
        await hrmsApi.createPayroll(payload);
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

      {/* Currency Selector */}
      <div className="space-y-2">
        <Label htmlFor="currency">Currency</Label>
        <div className="flex items-center gap-2">
          <Select
            value={selectedCurrency}
            onValueChange={handleCurrencyChange}
            disabled={isConverting}
          >
            <SelectTrigger id="currency" className="w-full">
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent>
              {(currencies.length > 0 ? currencies : SUPPORTED_CURRENCIES.map((c) => ({
                id: c.code,
                code: c.code,
                name: c.name,
                symbol: c.symbol,
                country: c.country,
                countryCode: c.countryCode,
                isEnabled: true,
              }))).map((curr) => (
                <SelectItem key={curr.code} value={curr.code}>
                  {curr.code} - {curr.name} ({curr.symbol}){curr.country ? ` - ${curr.country}` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isConverting && (
            <span className="text-sm text-muted-foreground">Converting...</span>
          )}
          {exchangeRate && exchangeRate !== 1 && (
            <span className="text-sm text-muted-foreground">
              Rate: {exchangeRate.toFixed(4)}
            </span>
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

      {/* Salary Summary */}
      <div className="space-y-3">
        <div className="p-4 bg-muted/50 border rounded-md">
          <div className="flex items-center justify-between mb-2">
            <Label className="text-base font-semibold">Gross Salary</Label>
            <span className="text-xl font-bold text-blue-600">
              {formatCurrency(grossSalary, selectedCurrency)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Basic + All Allowances + Overtime + Bonus + Commission
          </p>
        </div>

        <div className="p-4 bg-muted/50 border rounded-md">
          <div className="flex items-center justify-between mb-2">
            <Label className="text-base font-semibold">Total Deductions</Label>
            <span className="text-xl font-bold text-red-600">
              {formatCurrency(totalDeductions, selectedCurrency)}
            </span>
          </div>
        </div>

        <div className="p-4 bg-green-50 border-2 border-green-200 rounded-md">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Net Salary</Label>
            <span className="text-2xl font-bold text-green-600">
              {formatCurrency(netSalary, selectedCurrency)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Gross Salary - Total Deductions
          </p>
          {exchangeRate && exchangeRate !== 1 && (
            <p className="text-xs text-muted-foreground mt-1">
              Exchange Rate: {exchangeRate.toFixed(4)} ({currency} → {selectedCurrency})
            </p>
          )}
        </div>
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

