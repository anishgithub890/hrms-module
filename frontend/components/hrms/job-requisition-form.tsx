'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { jobRequisitionApi, JobRequisition } from '@/lib/api/job-requisition';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { hrmsApi } from '@/lib/api/hrms';
import { Department, Designation } from '@/lib/types';
import { authApi } from '@/lib/api/auth';
import { User } from '@/lib/types';

const jobRequisitionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  departmentId: z.string().optional().or(z.literal('')),
  designationId: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  requirements: z.string().optional().or(z.literal('')),
  responsibilities: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  employmentType: z.string().optional().or(z.literal('')),
  salaryRangeMin: z.number().min(0).optional(),
  salaryRangeMax: z.number().min(0).optional(),
  currency: z.string().min(1, 'Currency is required'),
  status: z.string().min(1, 'Status is required'),
  priority: z.string().min(1, 'Priority is required'),
  numberOfOpenings: z.number().min(1, 'Number of openings must be at least 1'),
  hiringManagerId: z.string().optional().or(z.literal('')),
  recruiterId: z.string().optional().or(z.literal('')),
});

type JobRequisitionFormData = z.infer<typeof jobRequisitionSchema>;

interface JobRequisitionFormProps {
  jobRequisition?: JobRequisition | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function JobRequisitionForm({ jobRequisition, onSuccess, onCancel }: JobRequisitionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<JobRequisitionFormData>({
    resolver: zodResolver(jobRequisitionSchema),
    defaultValues: {
      title: jobRequisition?.title || '',
      departmentId: jobRequisition?.departmentId || '',
      designationId: jobRequisition?.designationId || '',
      description: jobRequisition?.description || '',
      requirements: jobRequisition?.requirements || '',
      responsibilities: jobRequisition?.responsibilities || '',
      location: jobRequisition?.location || '',
      employmentType: jobRequisition?.employmentType || '',
      salaryRangeMin: jobRequisition?.salaryRangeMin || undefined,
      salaryRangeMax: jobRequisition?.salaryRangeMax || undefined,
      currency: jobRequisition?.currency || 'AED',
      status: jobRequisition?.status || 'draft',
      priority: jobRequisition?.priority || 'normal',
      numberOfOpenings: jobRequisition?.numberOfOpenings || 1,
      hiringManagerId: jobRequisition?.hiringManagerId || '',
      recruiterId: jobRequisition?.recruiterId || '',
    },
  });

  const departmentId = watch('departmentId');
  const designationId = watch('designationId');
  const hiringManagerId = watch('hiringManagerId');
  const recruiterId = watch('recruiterId');

  useEffect(() => {
    Promise.all([
      hrmsApi.getDepartments().catch(() => ({ data: [] })),
      hrmsApi.getDesignations().catch(() => ({ data: [] })),
      authApi.getCompanyUsers({ page: 1, limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([departmentsRes, designationsRes, usersRes]) => {
      setDepartments(departmentsRes.data || []);
      setDesignations(designationsRes.data || []);
      setUsers(usersRes.data || []);
    });
  }, []);

  const onSubmit = async (data: JobRequisitionFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        departmentId: data.departmentId || undefined,
        designationId: data.designationId || undefined,
        hiringManagerId: data.hiringManagerId || undefined,
        recruiterId: data.recruiterId || undefined,
        description: data.description || undefined,
        requirements: data.requirements || undefined,
        responsibilities: data.responsibilities || undefined,
        location: data.location || undefined,
        employmentType: data.employmentType || undefined,
        salaryRangeMin: data.salaryRangeMin || undefined,
        salaryRangeMax: data.salaryRangeMax || undefined,
      };

      if (jobRequisition) {
        await jobRequisitionApi.updateJobRequisition(jobRequisition.id, submitData);
        toast.success('Job requisition updated successfully');
      } else {
        await jobRequisitionApi.createJobRequisition(submitData);
        toast.success('Job requisition created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save job requisition');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Job Title *</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="departmentId">Department</Label>
          <Select
            value={departmentId || undefined}
            onValueChange={(value) => setValue('departmentId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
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
            value={designationId || undefined}
            onValueChange={(value) => setValue('designationId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select designation" />
            </SelectTrigger>
            <SelectContent>
              {designations.map((designation) => (
                <SelectItem key={designation.id} value={designation.id}>
                  {designation.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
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
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="filled">Filled</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-destructive">{errors.status.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority *</Label>
          <Select
            value={watch('priority')}
            onValueChange={(value) => setValue('priority', value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
          {errors.priority && <p className="text-sm text-destructive">{errors.priority.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="numberOfOpenings">Number of Openings *</Label>
          <Input
            id="numberOfOpenings"
            type="number"
            min="1"
            {...register('numberOfOpenings', { valueAsNumber: true })}
          />
          {errors.numberOfOpenings && <p className="text-sm text-destructive">{errors.numberOfOpenings.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="employmentType">Employment Type</Label>
          <Select
            value={watch('employmentType') || undefined}
            onValueChange={(value) => setValue('employmentType', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="full-time">Full-time</SelectItem>
              <SelectItem value="part-time">Part-time</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="temporary">Temporary</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...register('location')} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="salaryRangeMin">Min Salary</Label>
          <Input
            id="salaryRangeMin"
            type="number"
            step="0.01"
            {...register('salaryRangeMin', { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="salaryRangeMax">Max Salary</Label>
          <Input
            id="salaryRangeMax"
            type="number"
            step="0.01"
            {...register('salaryRangeMax', { valueAsNumber: true })}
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
          <Label htmlFor="hiringManagerId">Hiring Manager</Label>
          <Select
            value={hiringManagerId || undefined}
            onValueChange={(value) => setValue('hiringManagerId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select hiring manager" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="recruiterId">Recruiter</Label>
          <Select
            value={recruiterId || undefined}
            onValueChange={(value) => setValue('recruiterId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select recruiter" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Job Description</Label>
        <Textarea id="description" {...register('description')} rows={4} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="requirements">Requirements</Label>
        <Textarea id="requirements" {...register('requirements')} rows={4} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="responsibilities">Responsibilities</Label>
        <Textarea id="responsibilities" {...register('responsibilities')} rows={4} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : jobRequisition ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

