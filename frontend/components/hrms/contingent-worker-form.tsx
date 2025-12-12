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
import { contingentWorkforceApi } from '@/lib/api/contingent-workforce';
import { ContingentWorker, Department, Designation } from '@/lib/types';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const contingentWorkerSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional().or(z.literal('')),
  workerType: z.string().optional(),
  companyName: z.string().optional().or(z.literal('')),
  startDate: z.date({ message: 'Start date is required' }),
  endDate: z.date().optional().nullable(),
  status: z.string().optional(),
  hourlyRate: z.number().optional().or(z.literal('')),
  currency: z.string().optional(),
  departmentId: z.string().optional().or(z.literal('none')),
  designationId: z.string().optional().or(z.literal('none')),
  notes: z.string().optional().or(z.literal('')),
});

type ContingentWorkerFormData = z.infer<typeof contingentWorkerSchema>;

interface ContingentWorkerFormProps {
  worker?: ContingentWorker | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function ContingentWorkerForm({
  worker,
  open,
  onOpenChange,
  onSuccess,
}: ContingentWorkerFormProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ContingentWorkerFormData>({
    resolver: zodResolver(contingentWorkerSchema),
    defaultValues: {
      firstName: worker?.firstName || '',
      lastName: worker?.lastName || '',
      email: worker?.email || '',
      phone: worker?.phone || '',
      workerType: worker?.workerType || 'contractor',
      companyName: worker?.companyName || '',
      startDate: worker?.startDate ? new Date(worker.startDate) : new Date(),
      endDate: worker?.endDate ? new Date(worker.endDate) : null,
      status: worker?.status || 'active',
      hourlyRate: worker?.hourlyRate ?? undefined,
      currency: worker?.currency || 'AED',
      departmentId: worker?.departmentId || 'none',
      designationId: worker?.designationId || 'none',
      notes: worker?.notes || '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        firstName: worker?.firstName || '',
        lastName: worker?.lastName || '',
        email: worker?.email || '',
        phone: worker?.phone || '',
        workerType: worker?.workerType || 'contractor',
        companyName: worker?.companyName || '',
        startDate: worker?.startDate ? new Date(worker.startDate) : new Date(),
        endDate: worker?.endDate ? new Date(worker.endDate) : null,
        status: worker?.status || 'active',
        hourlyRate: worker?.hourlyRate ?? undefined,
        currency: worker?.currency || 'AED',
        departmentId: worker?.departmentId || 'none',
        designationId: worker?.designationId || 'none',
        notes: worker?.notes || '',
      });
      fetchData();
    }
  }, [open, worker, reset]);

  const fetchData = async () => {
    try {
      const [deptsRes, designationsRes] = await Promise.all([
        hrmsApi.getDepartments({ limit: 100 }),
        hrmsApi.getDesignations(),
      ]);
      setDepartments(deptsRes.data || []);
      setDesignations(designationsRes.data || []);
    } catch (error: any) {
      console.error('Failed to fetch data:', error);
    }
  };

  const onSubmit = async (data: ContingentWorkerFormData) => {
    try {
      setLoading(true);

      const submitData: any = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        workerType: data.workerType || 'contractor',
        startDate: format(data.startDate, 'yyyy-MM-dd'),
        status: data.status || 'active',
        currency: data.currency || 'AED',
      };

      if (data.phone) submitData.phone = data.phone;
      if (data.companyName) submitData.companyName = data.companyName;
      if (data.endDate) submitData.endDate = format(data.endDate, 'yyyy-MM-dd');
      if (data.hourlyRate) submitData.hourlyRate = Number(data.hourlyRate);
      if (data.departmentId && data.departmentId !== 'none') submitData.departmentId = data.departmentId;
      if (data.designationId && data.designationId !== 'none') submitData.designationId = data.designationId;
      if (data.notes) submitData.notes = data.notes;

      if (worker) {
        await contingentWorkforceApi.updateWorker(worker.id, submitData);
        toast.success('Contingent worker updated successfully');
      } else {
        await contingentWorkforceApi.createWorker(submitData);
        toast.success('Contingent worker created successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save contingent worker');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {worker ? 'Edit Contingent Worker' : 'Create Contingent Worker'}
          </DialogTitle>
          <DialogDescription>
            {worker ? 'Update the contingent worker details.' : 'Add a new contingent worker to the system.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">
                First Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="firstName"
                {...register('firstName')}
                placeholder="John"
              />
              {errors.firstName && (
                <p className="text-sm text-red-500">{errors.firstName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">
                Last Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="lastName"
                {...register('lastName')}
                placeholder="Doe"
              />
              {errors.lastName && (
                <p className="text-sm text-red-500">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="john.doe@example.com"
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                {...register('phone')}
                placeholder="+1234567890"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workerType">Worker Type</Label>
              <Select
                value={watch('workerType')}
                onValueChange={(value) => setValue('workerType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contractor">Contractor</SelectItem>
                  <SelectItem value="consultant">Consultant</SelectItem>
                  <SelectItem value="freelancer">Freelancer</SelectItem>
                  <SelectItem value="temp">Temp</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status')}
                onValueChange={(value) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">
                Start Date <span className="text-red-500">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !watch('startDate') && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {watch('startDate') ? format(watch('startDate')!, 'PPP') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={watch('startDate')}
                    onSelect={(d) => d && setValue('startDate', d)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.startDate && (
                <p className="text-sm text-red-500">{errors.startDate.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !watch('endDate') && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {watch('endDate') ? format(watch('endDate')!, 'PPP') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={watch('endDate') || undefined}
                    onSelect={(d) => setValue('endDate', d || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="departmentId">Department</Label>
              <Select
                value={watch('departmentId')}
                onValueChange={(value) => setValue('departmentId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="designationId">Designation</Label>
              <Select
                value={watch('designationId')}
                onValueChange={(value) => setValue('designationId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select designation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {designations.map((des) => (
                    <SelectItem key={des.id} value={des.id}>
                      {des.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="hourlyRate">Hourly Rate</Label>
              <Input
                id="hourlyRate"
                type="number"
                step="0.01"
                {...register('hourlyRate', { valueAsNumber: true })}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                {...register('currency')}
                placeholder="AED"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              {...register('companyName')}
              placeholder="Agency or company name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Additional notes"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : worker ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

