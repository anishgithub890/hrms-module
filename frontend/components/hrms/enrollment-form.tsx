'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
import { Input } from '@/components/ui/input';
import { Enrollment, learningApi } from '@/lib/api/learning';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { Employee, Course } from '@/lib/types';

const enrollmentSchema = z.object({
  courseId: z.string().min(1, 'Course is required'),
  employeeId: z.string().min(1, 'Employee is required'),
  status: z.string().optional(),
  progress: z.number().optional().or(z.literal('')),
});

type EnrollmentFormData = z.infer<typeof enrollmentSchema>;

interface EnrollmentFormProps {
  enrollment?: Enrollment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EnrollmentForm({
  enrollment,
  open,
  onOpenChange,
  onSuccess,
}: EnrollmentFormProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<EnrollmentFormData>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: {
      courseId: enrollment?.courseId || '',
      employeeId: enrollment?.employeeId || '',
      status: enrollment?.status || 'enrolled',
      progress: enrollment?.progress ?? undefined,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        courseId: enrollment?.courseId || '',
        employeeId: enrollment?.employeeId || '',
        status: enrollment?.status || 'enrolled',
        progress: enrollment?.progress ?? undefined,
      });
      fetchCourses();
      fetchEmployees();
    }
  }, [open, enrollment, reset]);

  const fetchCourses = async () => {
    try {
      const response = await learningApi.getCourses({ limit: 100 });
      setCourses(response.data || []);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await hrmsApi.getEmployees({ limit: 100 });
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const onSubmit = async (data: EnrollmentFormData) => {
    setLoading(true);
    try {
      if (enrollment) {
        const submitData: any = {
          status: data.status,
          progress: data.progress || undefined,
        };
        await learningApi.updateEnrollment(enrollment.id, submitData);
        toast.success('Enrollment updated successfully');
      } else {
        const submitData: any = {
          courseId: data.courseId,
          employeeId: data.employeeId,
        };
        await learningApi.enrollEmployee(submitData);
        toast.success('Employee enrolled successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save enrollment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{enrollment ? 'Edit Enrollment' : 'Enroll Employee'}</DialogTitle>
          <DialogDescription>
            {enrollment ? 'Update the enrollment details' : 'Enroll an employee in a course'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!enrollment && (
            <>
              <div className="space-y-2">
                <Label htmlFor="courseId">Course *</Label>
                <Select
                  value={watch('courseId')}
                  onValueChange={(value) => setValue('courseId', value, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.courseId && (
                  <p className="text-sm text-destructive">{errors.courseId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee *</Label>
                <Select
                  value={watch('employeeId')}
                  onValueChange={(value) => setValue('employeeId', value, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} ({emp.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.employeeId && (
                  <p className="text-sm text-destructive">{errors.employeeId.message}</p>
                )}
              </div>
            </>
          )}

          {enrollment && (
            <>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={watch('status') || 'enrolled'}
                  onValueChange={(value) => setValue('status', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="enrolled">Enrolled</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="dropped">Dropped</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="progress">Progress (%)</Label>
                <Input
                  id="progress"
                  type="number"
                  {...register('progress', { valueAsNumber: true })}
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : enrollment ? 'Update' : 'Enroll'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

