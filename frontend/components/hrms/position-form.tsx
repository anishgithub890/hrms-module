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
import { Switch } from '@/components/ui/switch';
import { Position, organizationalManagementApi } from '@/lib/api/organizational-management';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { Employee, Department } from '@/lib/types';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const positionSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  title: z.string().min(1, 'Title is required'),
  jobProfileId: z.string().optional().or(z.literal('none')),
  departmentId: z.string().optional().or(z.literal('none')),
  costCenterId: z.string().optional().or(z.literal('none')),
  reportsToId: z.string().optional().or(z.literal('none')),
  employeeId: z.string().optional().or(z.literal('none')),
  status: z.string().optional(),
  isActive: z.boolean().optional(),
  startDate: z.date().optional().nullable(),
  endDate: z.date().optional().nullable(),
});

type PositionFormData = z.infer<typeof positionSchema>;

interface PositionFormProps {
  position?: Position | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function PositionForm({
  position,
  open,
  onOpenChange,
  onSuccess,
}: PositionFormProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<PositionFormData>({
    resolver: zodResolver(positionSchema),
    defaultValues: {
      code: position?.code || '',
      title: position?.title || '',
      jobProfileId: position?.jobProfileId || 'none',
      departmentId: position?.departmentId || 'none',
      costCenterId: position?.costCenterId || 'none',
      reportsToId: position?.reportsToId || 'none',
      employeeId: position?.employeeId || 'none',
      status: position?.status || 'vacant',
      isActive: position?.isActive ?? true,
      startDate: position?.startDate ? new Date(position.startDate) : null,
      endDate: position?.endDate ? new Date(position.endDate) : null,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        code: position?.code || '',
        title: position?.title || '',
        jobProfileId: position?.jobProfileId || 'none',
        departmentId: position?.departmentId || 'none',
        costCenterId: position?.costCenterId || 'none',
        reportsToId: position?.reportsToId || 'none',
        employeeId: position?.employeeId || 'none',
        status: position?.status || 'vacant',
        isActive: position?.isActive ?? true,
        startDate: position?.startDate ? new Date(position.startDate) : null,
        endDate: position?.endDate ? new Date(position.endDate) : null,
      });
      fetchData();
    }
  }, [open, position, reset]);

  const fetchData = async () => {
    try {
      const [deptsRes, employeesRes, positionsRes] = await Promise.all([
        hrmsApi.getDepartments({ limit: 100 }),
        hrmsApi.getEmployees({ limit: 100 }),
        organizationalManagementApi.getPositions({ limit: 100 }),
      ]);
      setDepartments(deptsRes.data || []);
      setEmployees(employeesRes.employees || []);
      setPositions(positionsRes.positions || []);
    } catch (error: any) {
      console.error('Failed to fetch data:', error);
    }
  };

  const onSubmit = async (data: PositionFormData) => {
    try {
      setLoading(true);

      const submitData: any = {
        code: data.code,
        title: data.title,
        status: data.status || 'vacant',
        isActive: data.isActive ?? true,
      };

      if (data.jobProfileId && data.jobProfileId !== 'none') {
        submitData.jobProfileId = data.jobProfileId;
      }
      if (data.departmentId && data.departmentId !== 'none') {
        submitData.departmentId = data.departmentId;
      }
      if (data.costCenterId && data.costCenterId !== 'none') {
        submitData.costCenterId = data.costCenterId;
      }
      if (data.reportsToId && data.reportsToId !== 'none') {
        submitData.reportsToId = data.reportsToId;
      }
      if (data.employeeId && data.employeeId !== 'none') {
        submitData.employeeId = data.employeeId;
      }
      if (data.startDate) {
        submitData.startDate = format(data.startDate, 'yyyy-MM-dd');
      }
      if (data.endDate) {
        submitData.endDate = format(data.endDate, 'yyyy-MM-dd');
      }

      if (position) {
        await organizationalManagementApi.updatePosition(position.id, submitData);
        toast.success('Position updated successfully');
      } else {
        await organizationalManagementApi.createPosition(submitData);
        toast.success('Position created successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save position');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {position ? 'Edit Position' : 'Create Position'}
          </DialogTitle>
          <DialogDescription>
            {position ? 'Update the position details.' : 'Create a new position in the organization.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="code">
                Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="code"
                {...register('code')}
                placeholder="POS-001"
              />
              {errors.code && (
                <p className="text-sm text-red-500">{errors.code.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="Senior Developer"
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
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
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status')}
                onValueChange={(value) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vacant">Vacant</SelectItem>
                  <SelectItem value="filled">Filled</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employeeId">Employee</Label>
              <Select
                value={watch('employeeId')}
                onValueChange={(value) => setValue('employeeId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reportsToId">Reports To</Label>
              <Select
                value={watch('reportsToId')}
                onValueChange={(value) => setValue('reportsToId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {positions
                    .filter((p) => p.id !== position?.id)
                    .map((pos) => (
                      <SelectItem key={pos.id} value={pos.id}>
                        {pos.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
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
                    selected={watch('startDate') || undefined}
                    onSelect={(d) => setValue('startDate', d || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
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

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={watch('isActive')}
              onCheckedChange={(checked) => setValue('isActive', checked)}
            />
            <Label htmlFor="isActive">Active</Label>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : position ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

