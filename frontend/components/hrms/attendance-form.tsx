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
import { Clock } from 'lucide-react';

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
            ? new Date(attendance.checkIn).toISOString()
            : undefined,
          checkOut: attendance.checkOut
            ? new Date(attendance.checkOut).toISOString()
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

      // Handle check-in: convert to ISO string if exists
      if (data.checkIn) {
        try {
          submitData.checkIn = new Date(data.checkIn).toISOString();
        } catch (e) {
          // If already in correct format, use as is
          submitData.checkIn = data.checkIn;
        }
      }

      // Handle check-out: convert to ISO string if exists
      if (data.checkOut) {
        try {
          submitData.checkOut = new Date(data.checkOut).toISOString();
        } catch (e) {
          // If already in correct format, use as is
          submitData.checkOut = data.checkOut;
        }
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

  // Helper function to parse datetime string
  const parseDateTime = (dateTimeStr: string | undefined) => {
    if (!dateTimeStr) return { date: undefined, time: undefined };
    try {
      const date = new Date(dateTimeStr);
      if (isNaN(date.getTime())) return { date: undefined, time: undefined };
      return {
        date: date.toISOString().split('T')[0],
        time: date.toTimeString().slice(0, 5), // HH:mm format
      };
    } catch {
      return { date: undefined, time: undefined };
    }
  };

  // Helper function to combine date and time
  const combineDateTime = (date: string | undefined, time: string | undefined) => {
    if (!date || !time) return undefined;
    try {
      // Create a date object in local timezone
      const [hours, minutes] = time.split(':');
      const dateObj = new Date(date);
      dateObj.setHours(parseInt(hours || '0', 10), parseInt(minutes || '0', 10), 0, 0);
      return dateObj.toISOString();
    } catch {
      return undefined;
    }
  };

  const checkInDateTime = parseDateTime(watch('checkIn'));
  const checkOutDateTime = parseDateTime(watch('checkOut'));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

      {/* Check In Section */}
      <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <Label className="text-base font-semibold">Check In</Label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="checkInDate" className="text-sm font-normal">Date</Label>
            <DatePicker
              value={checkInDateTime.date ? new Date(checkInDateTime.date) : undefined}
              onChange={(date) => {
                const newDate = date ? date.toISOString().split('T')[0] : undefined;
                const combined = combineDateTime(newDate, checkInDateTime.time);
                setValue('checkIn', combined || '');
              }}
              placeholder="Select check-in date"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="checkInTime" className="text-sm font-normal">Time</Label>
            <div className="relative">
              <Input
                id="checkInTime"
                type="time"
                value={checkInDateTime.time || ''}
                onChange={(e) => {
                  const newTime = e.target.value;
                  const date = checkInDateTime.date || watch('date') || new Date().toISOString().split('T')[0];
                  const combined = combineDateTime(date, newTime);
                  setValue('checkIn', combined || '');
                }}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Check Out Section */}
      <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <Label className="text-base font-semibold">Check Out</Label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="checkOutDate" className="text-sm font-normal">Date</Label>
            <DatePicker
              value={checkOutDateTime.date ? new Date(checkOutDateTime.date) : undefined}
              onChange={(date) => {
                const newDate = date ? date.toISOString().split('T')[0] : undefined;
                const combined = combineDateTime(newDate, checkOutDateTime.time);
                setValue('checkOut', combined || '');
              }}
              placeholder="Select check-out date"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="checkOutTime" className="text-sm font-normal">Time</Label>
            <div className="relative">
              <Input
                id="checkOutTime"
                type="time"
                value={checkOutDateTime.time || ''}
                onChange={(e) => {
                  const newTime = e.target.value;
                  const date = checkOutDateTime.date || watch('date') || new Date().toISOString().split('T')[0];
                  const combined = combineDateTime(date, newTime);
                  setValue('checkOut', combined || '');
                }}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            placeholder="0"
            {...register('breakDuration', { valueAsNumber: true })}
          />
          {errors.breakDuration && (
            <p className="text-sm text-destructive">{errors.breakDuration.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea 
          id="notes" 
          {...register('notes')} 
          rows={3}
          placeholder="Add any additional notes..."
        />
      </div>

      <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4 border-t">
        <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
          {isLoading ? 'Saving...' : attendance ? 'Update Attendance' : 'Create Attendance'}
        </Button>
      </div>
    </form>
  );
}

