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
import { Attendance, Employee } from '@/lib/types';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { DatePicker } from '@/components/ui/date-picker';

const attendanceSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  date: z.string().min(1, 'Date is required'),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  breakDuration: z.number().min(0, 'Break duration must be 0 or greater').optional(),
  status: z.enum(['present', 'absent', 'late', 'half-day', 'leave', 'holiday']),
  notes: z.string().optional(),
});

type AttendanceFormData = z.infer<typeof attendanceSchema>;

interface AttendanceFormProps {
  attendance?: Attendance | null;
  employees: Employee[];
  onSuccess: () => void;
}

export function AttendanceForm({ attendance, employees, onSuccess }: AttendanceFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: attendance
      ? {
          employeeId: attendance.employeeId,
          date: new Date(attendance.date).toISOString().split('T')[0],
          checkIn: attendance.checkIn
            ? new Date(attendance.checkIn).toISOString().slice(0, 16).replace('T', 'T')
            : undefined,
          checkOut: attendance.checkOut
            ? new Date(attendance.checkOut).toISOString().slice(0, 16).replace('T', 'T')
            : undefined,
          breakDuration: attendance.breakDuration || 0,
          status: attendance.status as any,
          notes: attendance.notes || '',
        }
      : {
          status: 'present',
          breakDuration: 0,
        },
  });

  const onSubmit = async (data: AttendanceFormData) => {
    setIsLoading(true);
    try {
      // Convert date strings to proper format
      const submitData: any = {
        ...data,
        date: new Date(data.date).toISOString().split('T')[0],
      };

      if (data.checkIn) {
        submitData.checkIn = new Date(data.checkIn).toISOString();
      }
      if (data.checkOut) {
        submitData.checkOut = new Date(data.checkOut).toISOString();
      }

      if (attendance) {
        await hrmsApi.updateAttendance(attendance.id, submitData);
        toast.success('Attendance updated successfully');
      } else {
        await hrmsApi.createAttendance(submitData);
        toast.success('Attendance created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save attendance');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="employeeId">Employee *</Label>
          <Select
            value={watch('employeeId') || ''}
            onValueChange={(value) => setValue('employeeId', value)}
            disabled={!!attendance}
          >
            <SelectTrigger>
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
          <Label>Date *</Label>
          <DatePicker
            value={watch('date') ? new Date(watch('date') as string) : undefined}
            onChange={(date) => {
              setValue('date', date ? date.toISOString().split('T')[0] : '', {
                shouldValidate: true,
              });
            }}
            placeholder="Select date"
            disabled={!!attendance}
          />
          {errors.date && (
            <p className="text-sm text-destructive">{errors.date.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="checkIn">Check In</Label>
          <Input
            id="checkIn"
            type="datetime-local"
            {...register('checkIn')}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="checkOut">Check Out</Label>
          <Input
            id="checkOut"
            type="datetime-local"
            {...register('checkOut')}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select
            value={watch('status')}
            onValueChange={(value) => setValue('status', value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="present">Present</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
              <SelectItem value="late">Late</SelectItem>
              <SelectItem value="half-day">Half Day</SelectItem>
              <SelectItem value="leave">Leave</SelectItem>
              <SelectItem value="holiday">Holiday</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && (
            <p className="text-sm text-destructive">{errors.status.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="breakDuration">Break Duration (minutes)</Label>
          <Input
            id="breakDuration"
            type="number"
            min="0"
            {...register('breakDuration', { valueAsNumber: true })}
          />
          {errors.breakDuration && (
            <p className="text-sm text-destructive">{errors.breakDuration.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : attendance ? 'Update Attendance' : 'Create Attendance'}
        </Button>
      </div>
    </form>
  );
}

