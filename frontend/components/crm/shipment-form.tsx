'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { shipmentApi, Shipment } from '@/lib/api/shipment';
import { salesOrderApi } from '@/lib/api/sales-order';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { SalesOrder } from '@/lib/api/sales-order';

const shipmentSchema = z.object({
  orderId: z.string().min(1, 'Sales order is required'),
  shipmentNumber: z.string().min(1, 'Shipment number is required'),
  carrier: z.string().optional().or(z.literal('')),
  trackingNumber: z.string().optional().or(z.literal('')),
  status: z.string().min(1, 'Status is required'),
  shippedDate: z.string().optional().or(z.literal('')),
  shippingAddress: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
});

type ShipmentFormData = z.infer<typeof shipmentSchema>;

interface ShipmentFormProps {
  shipment?: Shipment | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function ShipmentForm({ shipment, onSuccess, onCancel }: ShipmentFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [shippedDateOpen, setShippedDateOpen] = useState(false);
  const [orders, setOrders] = useState<SalesOrder[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ShipmentFormData>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      orderId: shipment?.orderId || '',
      shipmentNumber: shipment?.shipmentNumber || '',
      carrier: shipment?.carrier || '',
      trackingNumber: shipment?.trackingNumber || '',
      status: shipment?.status || 'pending',
      shippedDate: shipment?.shippedDate ? formatDateToLocalString(new Date(shipment.shippedDate)) : '',
      shippingAddress: shipment?.shippingAddress || '',
      notes: shipment?.notes || '',
    },
  });

  const orderId = watch('orderId');
  const shippedDate = watch('shippedDate');
  const status = watch('status');

  useEffect(() => {
    salesOrderApi.getSalesOrders({ limit: 100 }).then((response) => {
      setOrders(response.data || []);
    }).catch(() => {
      setOrders([]);
    });
  }, []);

  const onSubmit = async (data: ShipmentFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        shippedDate: data.shippedDate ? parseLocalDateString(data.shippedDate).toISOString() : undefined,
        carrier: data.carrier || undefined,
        trackingNumber: data.trackingNumber || undefined,
        shippingAddress: data.shippingAddress || undefined,
        notes: data.notes || undefined,
      };

      if (shipment) {
        await shipmentApi.updateShipment(shipment.id, submitData);
        toast.success('Shipment updated successfully');
      } else {
        await shipmentApi.createShipment(submitData);
        toast.success('Shipment created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save shipment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="orderId">Sales Order *</Label>
          <Select
            value={orderId || undefined}
            onValueChange={(value) => setValue('orderId', value, { shouldValidate: true })}
            disabled={!!shipment}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select sales order" />
            </SelectTrigger>
            <SelectContent>
              {orders.map((order) => (
                <SelectItem key={order.id} value={order.id}>
                  {order.orderNumber} - {order.account?.name || 'No Account'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.orderId && <p className="text-sm text-destructive">{errors.orderId.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="shipmentNumber">Shipment Number *</Label>
          <Input id="shipmentNumber" {...register('shipmentNumber')} />
          {errors.shipmentNumber && <p className="text-sm text-destructive">{errors.shipmentNumber.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select
            value={status}
            onValueChange={(value) => setValue('status', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="shippedDate">Shipped Date</Label>
          <Popover open={shippedDateOpen} onOpenChange={setShippedDateOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                {shippedDate ? format(parseLocalDateString(shippedDate), 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={shippedDate ? parseLocalDateString(shippedDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    setValue('shippedDate', formatDateToLocalString(date));
                    setShippedDateOpen(false);
                  } else {
                    setValue('shippedDate', '');
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="carrier">Carrier</Label>
          <Input id="carrier" {...register('carrier')} placeholder="e.g., FedEx, UPS, DHL" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="trackingNumber">Tracking Number</Label>
          <Input id="trackingNumber" {...register('trackingNumber')} placeholder="Tracking number" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="shippingAddress">Shipping Address</Label>
        <Textarea id="shippingAddress" {...register('shippingAddress')} rows={3} />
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
          {isLoading ? 'Saving...' : shipment ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

