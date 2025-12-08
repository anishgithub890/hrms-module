'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { salesOrderApi, SalesOrder } from '@/lib/api/sales-order';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { crmApi } from '@/lib/api/crm';
import { Account, Contact } from '@/lib/types';

const salesOrderSchema = z.object({
  orderNumber: z.string().min(1, 'Order number is required'),
  status: z.string().min(1, 'Status is required'),
  orderDate: z.string().min(1, 'Order date is required'),
  requiredDate: z.string().optional().or(z.literal('')),
  totalAmount: z.number().min(0),
  currency: z.string().min(1, 'Currency is required'),
  discount: z.number().min(0).max(100),
  tax: z.number().min(0),
  shippingCost: z.number().min(0),
  shippingAddress: z.string().optional().or(z.literal('')),
  billingAddress: z.string().optional().or(z.literal('')),
  paymentTerms: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  accountId: z.string().optional().or(z.literal('')),
  contactId: z.string().optional().or(z.literal('')),
});

type SalesOrderFormData = z.infer<typeof salesOrderSchema>;

interface SalesOrderFormProps {
  salesOrder?: SalesOrder | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function SalesOrderForm({ salesOrder, onSuccess, onCancel }: SalesOrderFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [orderDateOpen, setOrderDateOpen] = useState(false);
  const [requiredDateOpen, setRequiredDateOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<SalesOrderFormData>({
    resolver: zodResolver(salesOrderSchema),
    defaultValues: {
      orderNumber: salesOrder?.orderNumber || '',
      status: salesOrder?.status || 'draft',
      orderDate: salesOrder?.orderDate ? formatDateToLocalString(new Date(salesOrder.orderDate)) : formatDateToLocalString(new Date()),
      requiredDate: salesOrder?.requiredDate ? formatDateToLocalString(new Date(salesOrder.requiredDate)) : '',
      totalAmount: salesOrder?.totalAmount || 0,
      currency: salesOrder?.currency || 'AED',
      discount: salesOrder?.discount || 0,
      tax: salesOrder?.tax || 0,
      shippingCost: salesOrder?.shippingCost || 0,
      shippingAddress: salesOrder?.shippingAddress || '',
      billingAddress: salesOrder?.billingAddress || '',
      paymentTerms: salesOrder?.paymentTerms || '',
      notes: salesOrder?.notes || '',
      accountId: salesOrder?.accountId || '',
      contactId: salesOrder?.contactId || '',
    },
  });

  const orderDate = watch('orderDate');
  const requiredDate = watch('requiredDate');
  const totalAmount = watch('totalAmount');
  const discount = watch('discount');
  const tax = watch('tax');
  const shippingCost = watch('shippingCost');
  const accountId = watch('accountId');
  const contactId = watch('contactId');

  useEffect(() => {
    Promise.all([
      crmApi.getAccounts({ limit: 100 }).catch(() => ({ data: [] })),
      crmApi.getContacts({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([accountsRes, contactsRes]) => {
      setAccounts(accountsRes.data || []);
      setContacts(contactsRes.data || []);
    });
  }, []);

  const calculateFinalAmount = () => {
    const amount = totalAmount || 0;
    const disc = discount || 0;
    const taxAmount = tax || 0;
    const shipping = shippingCost || 0;
    return amount - (amount * disc / 100) + taxAmount + shipping;
  };

  const onSubmit = async (data: SalesOrderFormData) => {
    setIsLoading(true);
    try {
      const finalAmount = calculateFinalAmount();
      const submitData = {
        ...data,
        finalAmount,
        orderDate: parseLocalDateString(data.orderDate).toISOString(),
        requiredDate: data.requiredDate ? parseLocalDateString(data.requiredDate).toISOString() : undefined,
        accountId: data.accountId || undefined,
        contactId: data.contactId || undefined,
        shippingAddress: data.shippingAddress || undefined,
        billingAddress: data.billingAddress || undefined,
        paymentTerms: data.paymentTerms || undefined,
        notes: data.notes || undefined,
      };

      if (salesOrder) {
        await salesOrderApi.updateSalesOrder(salesOrder.id, submitData);
        toast.success('Sales order updated successfully');
      } else {
        await salesOrderApi.createSalesOrder(submitData);
        toast.success('Sales order created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save sales order');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="orderNumber">Order Number *</Label>
          <Input id="orderNumber" {...register('orderNumber')} />
          {errors.orderNumber && <p className="text-sm text-destructive">{errors.orderNumber.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select
            value={watch('status')}
            onValueChange={(value) => setValue('status', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="orderDate">Order Date *</Label>
          <Popover open={orderDateOpen} onOpenChange={setOrderDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {orderDate ? format(parseLocalDateString(orderDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={orderDate ? parseLocalDateString(orderDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('orderDate', formatDateToLocalString(date), { shouldValidate: true });
                    setOrderDateOpen(false);
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.orderDate && <p className="text-sm text-destructive">{errors.orderDate.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="requiredDate">Required Date</Label>
          <Popover open={requiredDateOpen} onOpenChange={setRequiredDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {requiredDate ? format(parseLocalDateString(requiredDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={requiredDate ? parseLocalDateString(requiredDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('requiredDate', formatDateToLocalString(date));
                    setRequiredDateOpen(false);
                  } else {
                    setValue('requiredDate', '');
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="totalAmount">Total Amount *</Label>
          <Input
            id="totalAmount"
            type="number"
            step="0.01"
            {...register('totalAmount', { valueAsNumber: true })}
          />
          {errors.totalAmount && <p className="text-sm text-destructive">{errors.totalAmount.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="discount">Discount (%)</Label>
          <Input
            id="discount"
            type="number"
            step="0.01"
            {...register('discount', { valueAsNumber: true })}
          />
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tax">Tax</Label>
          <Input
            id="tax"
            type="number"
            step="0.01"
            {...register('tax', { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="shippingCost">Shipping Cost</Label>
          <Input
            id="shippingCost"
            type="number"
            step="0.01"
            {...register('shippingCost', { valueAsNumber: true })}
          />
        </div>
      </div>

      <div className="bg-muted p-3 rounded-md">
        <div className="flex justify-between items-center">
          <span className="font-medium">Final Amount:</span>
          <span className="text-lg font-bold">{calculateFinalAmount().toFixed(2)} {watch('currency')}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accountId">Account</Label>
          <Select
            value={accountId || undefined}
            onValueChange={(value) => setValue('accountId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contactId">Contact</Label>
          <Select
            value={contactId || undefined}
            onValueChange={(value) => setValue('contactId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select contact" />
            </SelectTrigger>
            <SelectContent>
              {contacts.map((contact) => (
                <SelectItem key={contact.id} value={contact.id}>
                  {contact.firstName} {contact.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="shippingAddress">Shipping Address</Label>
        <Textarea id="shippingAddress" {...register('shippingAddress')} rows={2} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="billingAddress">Billing Address</Label>
        <Textarea id="billingAddress" {...register('billingAddress')} rows={2} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="paymentTerms">Payment Terms</Label>
        <Input id="paymentTerms" {...register('paymentTerms')} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : salesOrder ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

