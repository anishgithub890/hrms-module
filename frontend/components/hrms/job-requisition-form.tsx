'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { recruitmentApi, JobRequisition } from '@/lib/api/recruitment';
import { hrmsApi } from '@/lib/api/hrms';
import { authApi } from '@/lib/api/auth';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { Department, Designation, User } from '@/lib/types';

const requisitionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  departmentId: z.string().optional().or(z.literal('')),
  designationId: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  requirements: z.string().optional().or(z.literal('')),
  responsibilities: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  employmentType: z.string().optional().or(z.literal('')),
  salaryRangeMin: z.number().min(0).optional().or(z.literal('')),
  salaryRangeMax: z.number().min(0).optional().or(z.literal('')),
  currency: z.string().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  numberOfOpenings: z.number().min(1).optional().or(z.literal('')),
  hiringManagerId: z.string().optional().or(z.literal('')),
  recruiterId: z.string().optional().or(z.literal('')),
});

type RequisitionFormData = z.infer<typeof requisitionSchema>;

interface JobRequisitionFormProps {
  requisition?: JobRequisition | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function JobRequisitionForm({ requisition, onSuccess, onCancel }: JobRequisitionFormProps) {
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
  } = useForm<RequisitionFormData>({
    resolver: zodResolver(requisitionSchema),
    defaultValues: {
      title: requisition?.title || '',
      departmentId: requisition?.departmentId || '',
      designationId: requisition?.designationId || '',
      description: requisition?.description || '',
      requirements: requisition?.requirements || '',
      responsibilities: requisition?.responsibilities || '',
      location: requisition?.location || '',
      employmentType: requisition?.employmentType || '',
      salaryRangeMin: requisition?.salaryRangeMin ?? undefined,
      salaryRangeMax: requisition?.salaryRangeMax ?? undefined,
      currency: requisition?.currency || 'AED',
      status: requisition?.status || 'draft',
      priority: requisition?.priority || 'normal',
      numberOfOpenings: requisition?.numberOfOpenings ?? 1,
      hiringManagerId: requisition?.hiringManagerId || '',
      recruiterId: requisition?.recruiterId || '',
    },
  });

  useEffect(() => {
    hrmsApi.getDepartments().then((response) => {
      setDepartments(response.data || []);
    }).catch(() => {
      setDepartments([]);
    });

    hrmsApi.getDesignations().then((response) => {
      setDesignations(response.data || []);
    }).catch(() => {
      setDesignations([]);
    });

    authApi.getCompanyUsers({ limit: 100 }).then((response) => {
      setUsers(response.data || []);
    }).catch(() => {
      setUsers([]);
    });
  }, []);

  const onSubmit = async (data: RequisitionFormData) => {
    setIsLoading(true);
    try {
      const submitData: any = {
        ...data,
        departmentId: data.departmentId || undefined,
        designationId: data.designationId || undefined,
        description: data.description || undefined,
        requirements: data.requirements || undefined,
        responsibilities: data.responsibilities || undefined,
        location: data.location || undefined,
        employmentType: data.employmentType || undefined,
        salaryRangeMin: data.salaryRangeMin || undefined,
        salaryRangeMax: data.salaryRangeMax || undefined,
        numberOfOpenings: typeof data.numberOfOpenings === 'number' ? data.numberOfOpenings : undefined,
        hiringManagerId: data.hiringManagerId || undefined,
        recruiterId: data.recruiterId || undefined,
      };

      if (requisition) {
        await recruitmentApi.updateJobRequisition(requisition.id, submitData);
        toast.success('Job requisition updated successfully');
      } else {
        await recruitmentApi.createJobRequisition(submitData);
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
        <Label htmlFor="title">Title *</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="departmentId">Department</Label>
          <Select
            value={watch('departmentId') || 'none'}
            onValueChange={(value) => setValue('departmentId', value === 'none' ? '' : value)}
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
            value={watch('designationId') || 'none'}
            onValueChange={(value) => setValue('designationId', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select designation" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {designations.map((desig) => (
                <SelectItem key={desig.id} value={desig.id}>
                  {desig.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} rows={3} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="requirements">Requirements</Label>
        <Textarea id="requirements" {...register('requirements')} rows={3} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="responsibilities">Responsibilities</Label>
        <Textarea id="responsibilities" {...register('responsibilities')} rows={3} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...register('location')} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="employmentType">Employment Type</Label>
          <Select
            value={watch('employmentType') || 'none'}
            onValueChange={(value) => setValue('employmentType', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="full-time">Full-time</SelectItem>
              <SelectItem value="part-time">Part-time</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="internship">Internship</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="salaryRangeMin">Min Salary</Label>
          <Input
            id="salaryRangeMin"
            type="number"
            {...register('salaryRangeMin', { valueAsNumber: true })}
            min={0}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="salaryRangeMax">Max Salary</Label>
          <Input
            id="salaryRangeMax"
            type="number"
            {...register('salaryRangeMax', { valueAsNumber: true })}
            min={0}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Select
            value={watch('currency') || 'AED'}
            onValueChange={(value) => setValue('currency', value)}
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

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={watch('status') || 'draft'}
            onValueChange={(value) => setValue('status', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select
            value={watch('priority') || 'normal'}
            onValueChange={(value) => setValue('priority', value)}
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
        </div>

        <div className="space-y-2">
          <Label htmlFor="numberOfOpenings">Number of Openings</Label>
          <Input
            id="numberOfOpenings"
            type="number"
            {...register('numberOfOpenings', { valueAsNumber: true })}
            min={1}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="hiringManagerId">Hiring Manager</Label>
          <Select
            value={watch('hiringManagerId') || 'none'}
            onValueChange={(value) => setValue('hiringManagerId', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select hiring manager" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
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
            value={watch('recruiterId') || 'none'}
            onValueChange={(value) => setValue('recruiterId', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select recruiter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : requisition ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}
