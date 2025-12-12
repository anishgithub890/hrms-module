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
import { Payroll, Employee, PayrollTransaction, LeaveRequest } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState, useEffect, useRef } from 'react';
import { useCurrency } from '@/lib/contexts/currency-context';
import { SUPPORTED_CURRENCIES, getCurrencySymbol } from '@/lib/utils/currency';
import { Badge } from '@/components/ui/badge';
import { X, Link2, Unlink, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { Switch } from '@/components/ui/switch';
import { DatePicker } from '@/components/ui/date-picker';

const payrollSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  month: z.number().min(1).max(12, 'Month must be between 1 and 12'),
  year: z.number().min(2000).max(2100, 'Year must be between 2000 and 2100'),
  basicSalary: z.number().min(0, 'Basic salary must be greater than or equal to 0'),
  // Optional fields - use z.any() to allow any value, we'll validate in onSubmit
  allowances: z.any().optional(),
  deductions: z.any().optional(),
  // Advanced fields
  overtimeHours: z.any().optional(),
  overtimePay: z.any().optional(),
  bonus: z.any().optional(),
  commission: z.any().optional(),
  housingAllowance: z.any().optional(),
  transportAllowance: z.any().optional(),
  medicalAllowance: z.any().optional(),
  otherAllowances: z.any().optional(),
  taxAmount: z.any().optional(),
  insuranceAmount: z.any().optional(),
  otherDeductions: z.any().optional(),
  currency: z.string().optional().nullable(),
  status: z.enum(['draft', 'processed', 'paid']).optional(),
  notes: z.string().optional().nullable(),
  payrollTemplateId: z.string().optional().nullable(),
  countryCode: z.string().optional().nullable(),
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
  const [linkedTransactions, setLinkedTransactions] = useState<PayrollTransaction[]>([]);
  const [availableLeaveRequests, setAvailableLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(payroll?.employeeId || '');
  const [isScheduled, setIsScheduled] = useState<boolean>(payroll?.isScheduled || false);
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>(
    payroll?.scheduledAt ? new Date(payroll.scheduledAt) : undefined
  );
  const [scheduledTime, setScheduledTime] = useState<string>(
    payroll?.scheduledAt ? format(new Date(payroll.scheduledAt), 'HH:mm') : '09:00'
  );
  const [isScheduling, setIsScheduling] = useState(false);
  const [isPaymentScheduled, setIsPaymentScheduled] = useState<boolean>(payroll?.isPaymentScheduled || false);
  const [paymentScheduledDate, setPaymentScheduledDate] = useState<Date | undefined>(
    payroll?.paymentScheduledAt ? new Date(payroll.paymentScheduledAt) : undefined
  );
  const [paymentScheduledTime, setPaymentScheduledTime] = useState<string>(
    payroll?.paymentScheduledAt ? format(new Date(payroll.paymentScheduledAt), 'HH:mm') : '09:00'
  );
  const [isSchedulingPayment, setIsSchedulingPayment] = useState(false);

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
          overtimeHours: payroll.overtimeHours ? Number(payroll.overtimeHours) : undefined,
          overtimePay: payroll.overtimePay ? Number(payroll.overtimePay) : undefined,
          bonus: payroll.bonus ? Number(payroll.bonus) : undefined,
          commission: payroll.commission ? Number(payroll.commission) : undefined,
          housingAllowance: payroll.housingAllowance ? Number(payroll.housingAllowance) : undefined,
          transportAllowance: payroll.transportAllowance ? Number(payroll.transportAllowance) : undefined,
          medicalAllowance: payroll.medicalAllowance ? Number(payroll.medicalAllowance) : undefined,
          otherAllowances: payroll.otherAllowances ? Number(payroll.otherAllowances) : undefined,
          taxAmount: payroll.taxAmount ? Number(payroll.taxAmount) : undefined,
          insuranceAmount: payroll.insuranceAmount ? Number(payroll.insuranceAmount) : undefined,
          otherDeductions: payroll.otherDeductions ? Number(payroll.otherDeductions) : undefined,
          currency: payroll.currency,
          status: payroll.status,
          notes: payroll.notes || '',
          payrollTemplateId: payroll.payrollTemplateId || undefined,
          countryCode: payroll.countryCode || undefined,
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
  const overtimeHours = watch('overtimeHours') || 0;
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
  const employeeId = watch('employeeId');

  // Calculate totals
  const totalAllowances = Number(allowances) + Number(housingAllowance) + Number(transportAllowance) + Number(medicalAllowance) + Number(otherAllowances);
  const totalDeductions = Number(deductions) + Number(taxAmount) + Number(insuranceAmount) + Number(otherDeductions);
  const calculatedGross = Number(basicSalary) + totalAllowances + Number(overtimePay) + Number(bonus) + Number(commission);
  const calculatedNet = calculatedGross - totalDeductions;

  useEffect(() => {
    setGrossSalary(calculatedGross >= 0 ? calculatedGross : 0);
    setNetSalary(calculatedNet >= 0 ? calculatedNet : 0);
  }, [basicSalary, allowances, deductions, overtimeHours, overtimePay, bonus, commission, housingAllowance, transportAllowance, medicalAllowance, otherAllowances, taxAmount, insuranceAmount, otherDeductions, calculatedGross, calculatedNet]);

  // Update selected employee ID when form changes
  useEffect(() => {
    if (employeeId) {
      setSelectedEmployeeId(employeeId);
    }
  }, [employeeId]);

  // Fetch linked transactions when payroll exists
  useEffect(() => {
    if (payroll?.id) {
      fetchLinkedTransactions();
    }
  }, [payroll?.id]);

  // Fetch available leave requests for the selected employee
  useEffect(() => {
    if (selectedEmployeeId) {
      fetchAvailableLeaveRequests();
    }
  }, [selectedEmployeeId]);

  // Check if selected employee has a linked user
  const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);
  const hasEmployeeUserLink = (payroll?.employee?.userId && payroll?.employee?.user) || (selectedEmployee?.userId && selectedEmployee?.user);

  const fetchLinkedTransactions = async () => {
    if (!payroll?.id) return;
    setIsLoadingTransactions(true);
    try {
      const response = await hrmsApi.getPayrollTransactions(payroll.id);
      setLinkedTransactions(response.data || []);
    } catch (error: any) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const fetchAvailableLeaveRequests = async () => {
    if (!selectedEmployeeId) return;
    try {
      const response = await hrmsApi.getLeaveRequests({
        employeeId: selectedEmployeeId,
        status: 'approved',
        limit: 100,
      });
      // Filter out already linked leave requests
      const linkedLeaveRequestIds = linkedTransactions
        .filter(tx => tx.transactionType === 'leave_request')
        .map(tx => tx.transactionId);
      const available = (response.data || []).filter(
        lr => !linkedLeaveRequestIds.includes(lr.id)
      );
      setAvailableLeaveRequests(available);
    } catch (error: any) {
      console.error('Failed to fetch leave requests:', error);
    }
  };

  const handleLinkTransaction = async (transactionType: string, transactionId: string) => {
    if (!payroll?.id) {
      toast.error('Please save the payroll first before linking transactions');
      return;
    }
    try {
      await hrmsApi.linkTransactionToPayroll(payroll.id, transactionType, transactionId);
      toast.success('Transaction linked successfully');
      fetchLinkedTransactions();
      fetchAvailableLeaveRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to link transaction');
    }
  };

  const handleUnlinkTransaction = async (transactionType: string, transactionId: string) => {
    if (!payroll?.id) return;
    try {
      await hrmsApi.unlinkTransactionFromPayroll(payroll.id, transactionType, transactionId);
      toast.success('Transaction unlinked successfully');
      fetchLinkedTransactions();
      fetchAvailableLeaveRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to unlink transaction');
    }
  };

  const handleSchedulePayroll = async (dateTime?: Date) => {
    if (!payroll?.id) return;
    
    setIsScheduling(true);
    try {
      const scheduleDateTime = dateTime || (() => {
        const dt = scheduledDate || new Date();
        const [hours, minutes] = scheduledTime.split(':');
        dt.setHours(parseInt(hours), parseInt(minutes));
        return dt;
      })();

      if (scheduleDateTime <= new Date()) {
        toast.error('Scheduled time must be in the future');
        setIsScheduling(false);
        return;
      }

      await hrmsApi.schedulePayroll(payroll.id, scheduleDateTime.toISOString());
      setIsScheduled(true);
      setScheduledDate(scheduleDateTime);
      setScheduledTime(format(scheduleDateTime, 'HH:mm'));
      toast.success('Payroll scheduled successfully');
      onSuccess(); // Refresh to get updated payroll data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to schedule payroll');
    } finally {
      setIsScheduling(false);
    }
  };

  const handleCancelSchedule = async () => {
    if (!payroll?.id) return;
    
    setIsScheduling(true);
    try {
      await hrmsApi.cancelScheduledPayroll(payroll.id);
      setIsScheduled(false);
      setScheduledDate(undefined);
      toast.success('Scheduled payroll cancelled successfully');
      onSuccess(); // Refresh to get updated payroll data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel scheduled payroll');
    } finally {
      setIsScheduling(false);
    }
  };

  const handleSchedulePayment = async (dateTime?: Date) => {
    if (!payroll?.id) return;
    
    setIsSchedulingPayment(true);
    try {
      const scheduleDateTime = dateTime || (() => {
        const dt = paymentScheduledDate || new Date();
        const [hours, minutes] = paymentScheduledTime.split(':');
        dt.setHours(parseInt(hours), parseInt(minutes));
        return dt;
      })();

      if (scheduleDateTime <= new Date()) {
        toast.error('Scheduled time must be in the future');
        setIsSchedulingPayment(false);
        return;
      }

      await hrmsApi.schedulePayment(payroll.id, scheduleDateTime.toISOString());
      setIsPaymentScheduled(true);
      setPaymentScheduledDate(scheduleDateTime);
      setPaymentScheduledTime(format(scheduleDateTime, 'HH:mm'));
      toast.success('Payment scheduled successfully');
      onSuccess(); // Refresh to get updated payroll data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to schedule payment');
    } finally {
      setIsSchedulingPayment(false);
    }
  };

  const handleCancelSchedulePayment = async () => {
    if (!payroll?.id) return;
    
    setIsSchedulingPayment(true);
    try {
      await hrmsApi.cancelScheduledPayment(payroll.id);
      setIsPaymentScheduled(false);
      setPaymentScheduledDate(undefined);
      toast.success('Scheduled payment cancelled successfully');
      onSuccess(); // Refresh to get updated payroll data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel scheduled payment');
    } finally {
      setIsSchedulingPayment(false);
    }
  };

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
        'overtimeHours',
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

  // Helper to parse optional number field
  const parseOptionalNumber = (val: any): number | undefined => {
    if (val === '' || val === null || val === undefined) return undefined;
    if (typeof val === 'number') return isNaN(val) ? undefined : (val >= 0 ? val : undefined);
    if (typeof val === 'string') {
      const num = parseFloat(val);
      return isNaN(num) ? undefined : (num >= 0 ? num : undefined);
    }
    return undefined;
  };

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      // Clean up the payload - parse and validate optional number fields
      const payload: any = {
        employeeId: data.employeeId,
        month: data.month,
        year: data.year,
        basicSalary: data.basicSalary,
        currency: selectedCurrency,
      };

      // Parse and include optional fields only if they have valid values
      const allowances = parseOptionalNumber(data.allowances);
      if (allowances !== undefined) payload.allowances = allowances;

      const deductions = parseOptionalNumber(data.deductions);
      if (deductions !== undefined) payload.deductions = deductions;

      const overtimeHours = parseOptionalNumber(data.overtimeHours);
      if (overtimeHours !== undefined) payload.overtimeHours = overtimeHours;

      const overtimePay = parseOptionalNumber(data.overtimePay);
      if (overtimePay !== undefined) payload.overtimePay = overtimePay;

      const bonus = parseOptionalNumber(data.bonus);
      if (bonus !== undefined) payload.bonus = bonus;

      const commission = parseOptionalNumber(data.commission);
      if (commission !== undefined) payload.commission = commission;

      const housingAllowance = parseOptionalNumber(data.housingAllowance);
      if (housingAllowance !== undefined) payload.housingAllowance = housingAllowance;

      const transportAllowance = parseOptionalNumber(data.transportAllowance);
      if (transportAllowance !== undefined) payload.transportAllowance = transportAllowance;

      const medicalAllowance = parseOptionalNumber(data.medicalAllowance);
      if (medicalAllowance !== undefined) payload.medicalAllowance = medicalAllowance;

      const otherAllowances = parseOptionalNumber(data.otherAllowances);
      if (otherAllowances !== undefined) payload.otherAllowances = otherAllowances;

      const taxAmount = parseOptionalNumber(data.taxAmount);
      if (taxAmount !== undefined) payload.taxAmount = taxAmount;

      const insuranceAmount = parseOptionalNumber(data.insuranceAmount);
      if (insuranceAmount !== undefined) payload.insuranceAmount = insuranceAmount;

      const otherDeductions = parseOptionalNumber(data.otherDeductions);
      if (otherDeductions !== undefined) payload.otherDeductions = otherDeductions;

      if (data.status) payload.status = data.status;
      if (data.notes && data.notes.trim()) payload.notes = data.notes.trim();
      if (data.payrollTemplateId && data.payrollTemplateId.trim()) payload.payrollTemplateId = data.payrollTemplateId.trim();
      if (data.countryCode && data.countryCode.trim()) payload.countryCode = data.countryCode.trim();
      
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
            value={watch('employeeId') || undefined}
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
            value={watch('month')?.toString() || undefined}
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
                  <span className="flex items-center gap-2">
                    <span className="font-semibold">{curr.code}</span>
                    <span className="text-muted-foreground">- {curr.name}</span>
                    <span className="font-medium">({curr.symbol})</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedCurrency && (
            <div className="px-3 py-2 bg-muted rounded-md border min-w-[80px] text-center">
              <span className="text-lg font-semibold">{getCurrencySymbol(selectedCurrency)}</span>
            </div>
          )}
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
          <Label htmlFor="basicSalary">
            Basic Salary <span className="text-destructive">*</span>
            {selectedCurrency && (
              <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
            )}
          </Label>
          <div className="relative">
            {selectedCurrency && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                {getCurrencySymbol(selectedCurrency)}
              </span>
            )}
            <Input
              id="basicSalary"
              type="number"
              step="0.01"
              {...register('basicSalary', { valueAsNumber: true })}
              min="0"
              className={selectedCurrency ? 'pl-8' : ''}
            />
          </div>
          {errors.basicSalary && (
            <p className="text-sm text-destructive">{errors.basicSalary.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="allowances">
            Allowances
            {selectedCurrency && (
              <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
            )}
          </Label>
          <div className="relative">
            {selectedCurrency && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                {getCurrencySymbol(selectedCurrency)}
              </span>
            )}
            <Input
              id="allowances"
              type="number"
              step="0.01"
              {...register('allowances', { valueAsNumber: true })}
              min="0"
              className={selectedCurrency ? 'pl-8' : ''}
            />
          </div>
          {errors.allowances && (
            <p className="text-sm text-destructive">{String(errors.allowances.message || 'Invalid value')}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="deductions">
            Deductions
            {selectedCurrency && (
              <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
            )}
          </Label>
          <div className="relative">
            {selectedCurrency && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                {getCurrencySymbol(selectedCurrency)}
              </span>
            )}
            <Input
              id="deductions"
              type="number"
              step="0.01"
              {...register('deductions', { valueAsNumber: true })}
              min="0"
              className={selectedCurrency ? 'pl-8' : ''}
            />
          </div>
          {errors.deductions && (
            <p className="text-sm text-destructive">{String(errors.deductions.message || 'Invalid value')}</p>
          )}
        </div>
      </div>

      {/* Advanced Fields - Overtime */}
      <div className="space-y-3 border-t pt-4">
        <h3 className="text-lg font-semibold">Overtime</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="overtimeHours">Overtime Hours</Label>
            <Input
              id="overtimeHours"
              type="number"
              step="0.01"
              {...register('overtimeHours', { valueAsNumber: true })}
              min="0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="overtimePay">
              Overtime Pay
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="overtimePay"
                type="number"
                step="0.01"
                {...register('overtimePay', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Additional Earnings */}
      <div className="space-y-3 border-t pt-4">
        <h3 className="text-lg font-semibold">Additional Earnings</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bonus">
              Bonus
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="bonus"
                type="number"
                step="0.01"
                {...register('bonus', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="commission">
              Commission
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="commission"
                type="number"
                step="0.01"
                {...register('commission', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Allowance Breakdown */}
      <div className="space-y-3 border-t pt-4">
        <h3 className="text-lg font-semibold">Allowance Breakdown</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="housingAllowance">
              Housing Allowance
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="housingAllowance"
                type="number"
                step="0.01"
                {...register('housingAllowance', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="transportAllowance">
              Transport Allowance
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="transportAllowance"
                type="number"
                step="0.01"
                {...register('transportAllowance', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="medicalAllowance">
              Medical Allowance
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="medicalAllowance"
                type="number"
                step="0.01"
                {...register('medicalAllowance', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="otherAllowances">
              Other Allowances
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="otherAllowances"
                type="number"
                step="0.01"
                {...register('otherAllowances', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Deduction Breakdown */}
      <div className="space-y-3 border-t pt-4">
        <h3 className="text-lg font-semibold">Deduction Breakdown</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="taxAmount">
              Tax Amount
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="taxAmount"
                type="number"
                step="0.01"
                {...register('taxAmount', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="insuranceAmount">
              Insurance Amount
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="insuranceAmount"
                type="number"
                step="0.01"
                {...register('insuranceAmount', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="otherDeductions">
              Other Deductions
              {selectedCurrency && (
                <span className="text-muted-foreground ml-2">({getCurrencySymbol(selectedCurrency)})</span>
              )}
            </Label>
            <div className="relative">
              {selectedCurrency && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
              )}
              <Input
                id="otherDeductions"
                type="number"
                step="0.01"
                {...register('otherDeductions', { valueAsNumber: true })}
                min="0"
                className={selectedCurrency ? 'pl-8' : ''}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Payroll Configuration */}
      <div className="space-y-3 border-t pt-4">
        <h3 className="text-lg font-semibold">Payroll Configuration</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="countryCode">Country Code</Label>
            <Input
              id="countryCode"
              {...register('countryCode')}
              placeholder="e.g., AE, US, IN"
            />
            <p className="text-xs text-muted-foreground">
              Country code for payroll rules (e.g., AE for UAE, US for United States)
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="payrollTemplateId">Payroll Template</Label>
            <Input
              id="payrollTemplateId"
              {...register('payrollTemplateId')}
              placeholder="Template ID (optional)"
            />
            <p className="text-xs text-muted-foreground">
              Optional: Reference to a payroll template
            </p>
          </div>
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

      {/* Linked Transactions */}
      <div className="space-y-3 border-t pt-4">
        <h3 className="text-lg font-semibold">Linked Transactions</h3>

        {payroll?.id ? (
          <>
            {isLoadingTransactions ? (
              <p className="text-sm text-muted-foreground">Loading transactions...</p>
            ) : linkedTransactions.length > 0 ? (
              <div className="space-y-2">
                {linkedTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 bg-muted/50 border rounded-md"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{tx.transactionType}</Badge>
                        {tx.transactionType === 'leave_request' && tx.transactionDetails && (
                          <span className="text-sm">
                            {tx.transactionDetails.type} - {tx.transactionDetails.days} days
                            {tx.transactionDetails.startDate && (
                              <span className="text-muted-foreground ml-2">
                                ({format(new Date(tx.transactionDetails.startDate), 'MMM dd')} -{' '}
                                {format(new Date(tx.transactionDetails.endDate), 'MMM dd')})
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      {tx.notes && (
                        <p className="text-xs text-muted-foreground mt-1">{tx.notes}</p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUnlinkTransaction(tx.transactionType, tx.transactionId)}
                    >
                      <Unlink className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No transactions linked</p>
            )}

            {/* Link Leave Requests */}
            {selectedEmployeeId && hasEmployeeUserLink && availableLeaveRequests.length > 0 && (
              <div className="space-y-2">
                <Label>Link Leave Request</Label>
                <div className="space-y-2">
                  {availableLeaveRequests.map((lr) => (
                    <div
                      key={lr.id}
                      className="flex items-center justify-between p-2 bg-muted/30 border rounded-md"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{lr.type}</Badge>
                          <span className="text-sm">
                            {lr.days} days - {format(new Date(lr.startDate), 'MMM dd')} to{' '}
                            {format(new Date(lr.endDate), 'MMM dd')}
                          </span>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleLinkTransaction('leave_request', lr.id)}
                      >
                        <Link2 className="h-4 w-4 mr-1" />
                        Link
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {selectedEmployeeId && !hasEmployeeUserLink && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-md mt-4">
                <p className="text-sm text-blue-800">
                  <strong>Transaction Linking:</strong> To link transactions (like leave requests) to this payroll, 
                  the employee must first be linked to a user account. 
                  Please link the employee to a user in the employee management section.
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Save the payroll first to link transactions
          </p>
        )}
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

      {/* Auto Payroll Scheduling - Only for saved payrolls */}
      {payroll?.id && (
        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Auto Payroll Scheduling
              </Label>
              <p className="text-sm text-muted-foreground">
                Schedule this payroll to be automatically processed at a specific date and time
              </p>
            </div>
            <Switch
              checked={isScheduled}
              onCheckedChange={async (checked) => {
                if (!payroll?.id) return;
                
                if (checked) {
                  // Enable scheduling UI - show date/time pickers
                  setIsScheduled(true);
                  // Set default date if not set
                  if (!scheduledDate) {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    setScheduledDate(tomorrow);
                  }
                } else {
                  // Cancel scheduling
                  await handleCancelSchedule();
                }
              }}
              disabled={isScheduling || payroll?.isAutoProcessed}
            />
          </div>

          {isScheduled && (
            <div className="p-4 bg-muted/50 border rounded-md space-y-4">
              {payroll?.isAutoProcessed ? (
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="default" className="bg-green-600">
                    Auto Processed
                  </Badge>
                  <span className="text-muted-foreground">
                    This payroll was automatically processed on{' '}
                    {payroll.autoProcessedAt && format(new Date(payroll.autoProcessedAt), 'MMM dd, yyyy HH:mm')}
                  </span>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="scheduleDate">Scheduled Date <span className="text-destructive">*</span></Label>
                      <DatePicker
                        value={scheduledDate}
                        onChange={(date) => {
                          setScheduledDate(date);
                          if (date && payroll?.id && payroll?.isScheduled) {
                            // Auto-update schedule if already scheduled
                            const newDateTime = new Date(date);
                            const [hours, minutes] = scheduledTime.split(':');
                            newDateTime.setHours(parseInt(hours), parseInt(minutes));
                            handleSchedulePayroll(newDateTime);
                          }
                        }}
                        disabled={isScheduling || payroll?.isAutoProcessed}
                        placeholder="Select date"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="scheduleTime">Scheduled Time <span className="text-destructive">*</span></Label>
                      <Input
                        id="scheduleTime"
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => {
                          setScheduledTime(e.target.value);
                          if (scheduledDate && payroll?.id && payroll?.isScheduled) {
                            // Auto-update schedule if already scheduled
                            const newDateTime = new Date(scheduledDate);
                            const [hours, minutes] = e.target.value.split(':');
                            newDateTime.setHours(parseInt(hours), parseInt(minutes));
                            handleSchedulePayroll(newDateTime);
                          }
                        }}
                        disabled={isScheduling || payroll?.isAutoProcessed}
                      />
                    </div>
                  </div>
                  {!payroll?.isScheduled && (
                    <Button
                      type="button"
                      onClick={async () => {
                        if (!scheduledDate) {
                          toast.error('Please select a date for scheduling');
                          return;
                        }
                        if (!scheduledTime) {
                          toast.error('Please select a time for scheduling');
                          return;
                        }
                        await handleSchedulePayroll();
                      }}
                      disabled={isScheduling || !scheduledDate || !scheduledTime}
                      className="w-full"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Schedule Payroll
                    </Button>
                  )}
                  {payroll?.scheduledAt && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>
                        Scheduled for: {format(new Date(payroll.scheduledAt), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Auto Payment Scheduling - Only for processed or paid payrolls */}
      {payroll?.id && (payroll?.status === 'processed' || payroll?.status === 'paid') && (() => {
        const isPaid = payroll.status === 'paid';
        return (
        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Auto Payment Scheduling
              </Label>
              <p className="text-sm text-muted-foreground">
                Schedule this payroll to be automatically marked as paid at a specific date and time
              </p>
            </div>
            <Switch
              checked={isPaymentScheduled}
              onCheckedChange={async (checked) => {
                if (!payroll?.id) return;
                
                if (checked) {
                  // Enable scheduling UI - show date/time pickers
                  setIsPaymentScheduled(true);
                  // Set default date if not set
                  if (!paymentScheduledDate) {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    setPaymentScheduledDate(tomorrow);
                  }
                } else {
                  // Cancel scheduling
                  await handleCancelSchedulePayment();
                }
              }}
              disabled={isSchedulingPayment || payroll?.isAutoPaid || isPaid}
            />
          </div>

          {isPaymentScheduled && (
            <div className="p-4 bg-muted/50 border rounded-md space-y-4">
              {payroll?.isAutoPaid ? (
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="default" className="bg-green-600">
                    Auto Paid
                  </Badge>
                  <span className="text-muted-foreground">
                    This payroll was automatically marked as paid on{' '}
                    {payroll.autoPaidAt && format(new Date(payroll.autoPaidAt), 'MMM dd, yyyy HH:mm')}
                  </span>
                </div>
              ) : isPaid ? (
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="default" className="bg-green-600">
                    Paid
                  </Badge>
                  <span className="text-muted-foreground">
                    This payroll was marked as paid on{' '}
                    {payroll.paidAt && format(new Date(payroll.paidAt), 'MMM dd, yyyy HH:mm')}
                  </span>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="paymentScheduleDate">Scheduled Date <span className="text-destructive">*</span></Label>
                      <DatePicker
                        value={paymentScheduledDate}
                        onChange={(date) => {
                          setPaymentScheduledDate(date);
                          if (date && payroll?.id && payroll?.isPaymentScheduled) {
                            // Auto-update schedule if already scheduled
                            const newDateTime = new Date(date);
                            const [hours, minutes] = paymentScheduledTime.split(':');
                            newDateTime.setHours(parseInt(hours), parseInt(minutes));
                            handleSchedulePayment(newDateTime);
                          }
                        }}
                        disabled={isSchedulingPayment || payroll?.isAutoPaid || isPaid}
                        placeholder="Select date"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentScheduleTime">Scheduled Time <span className="text-destructive">*</span></Label>
                      <Input
                        id="paymentScheduleTime"
                        type="time"
                        value={paymentScheduledTime}
                        onChange={(e) => {
                          setPaymentScheduledTime(e.target.value);
                          if (paymentScheduledDate && payroll?.id && payroll?.isPaymentScheduled) {
                            // Auto-update schedule if already scheduled
                            const newDateTime = new Date(paymentScheduledDate);
                            const [hours, minutes] = e.target.value.split(':');
                            newDateTime.setHours(parseInt(hours), parseInt(minutes));
                            handleSchedulePayment(newDateTime);
                          }
                        }}
                        disabled={isSchedulingPayment || payroll?.isAutoPaid || isPaid}
                      />
                    </div>
                  </div>
                  {!payroll?.isPaymentScheduled && (
                    <Button
                      type="button"
                      onClick={async () => {
                        if (!paymentScheduledDate) {
                          toast.error('Please select a date for scheduling');
                          return;
                        }
                        if (!paymentScheduledTime) {
                          toast.error('Please select a time for scheduling');
                          return;
                        }
                        await handleSchedulePayment();
                      }}
                      disabled={isSchedulingPayment || !paymentScheduledDate || !paymentScheduledTime}
                      className="w-full"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Schedule Payment
                    </Button>
                  )}
                  {payroll?.paymentScheduledAt && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>
                        Payment scheduled for: {format(new Date(payroll.paymentScheduledAt), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        );
      })()}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : payroll ? 'Update Payroll' : 'Create Payroll'}
        </Button>
      </div>
    </form>
  );
}

