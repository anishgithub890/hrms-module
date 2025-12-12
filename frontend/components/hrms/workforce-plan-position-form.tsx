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
import { WorkforcePlanPosition, workforcePlanningApi } from '@/lib/api/workforce-planning';
import { organizationalManagementApi } from '@/lib/api/organizational-management';
import { hrmsApi } from '@/lib/api/hrms';
import { Position, JobProfile, Department } from '@/lib/types';
import toast from 'react-hot-toast';

const positionSchema = z.object({
  positionId: z.string().optional(),
  jobProfileId: z.string().optional(),
  departmentId: z.string().optional(),
  currentHeadcount: z.number().min(0, 'Current headcount must be 0 or greater'),
  plannedHeadcount: z.number().min(0, 'Planned headcount must be 0 or greater'),
  quarter: z.number().min(1).max(4).optional().or(z.literal(undefined)),
  year: z.number().min(2000).max(2100),
  reason: z.string().optional().or(z.literal('')),
  priority: z.string().optional(),
});

type PositionFormData = z.infer<typeof positionSchema>;

interface WorkforcePlanPositionFormProps {
  position?: WorkforcePlanPosition | null;
  planId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function WorkforcePlanPositionForm({
  position,
  planId,
  open,
  onOpenChange,
  onSuccess,
}: WorkforcePlanPositionFormProps) {
  const [loading, setLoading] = useState(false);
  const [positions, setPositions] = useState<Position[]>([]);
  const [jobProfiles, setJobProfiles] = useState<JobProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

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
      positionId: position?.positionId || undefined,
      jobProfileId: position?.jobProfileId || undefined,
      departmentId: position?.departmentId || undefined,
      currentHeadcount: position?.currentHeadcount || 0,
      plannedHeadcount: position?.plannedHeadcount || 0,
      quarter: position?.quarter || undefined,
      year: position?.year || new Date().getFullYear(),
      reason: position?.reason || '',
      priority: position?.priority || 'medium',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        positionId: position?.positionId || undefined,
        jobProfileId: position?.jobProfileId || undefined,
        departmentId: position?.departmentId || undefined,
        currentHeadcount: position?.currentHeadcount || 0,
        plannedHeadcount: position?.plannedHeadcount || 0,
        quarter: position?.quarter || undefined,
        year: position?.year || new Date().getFullYear(),
        reason: position?.reason || '',
        priority: position?.priority || 'medium',
      });
    }
  }, [open, position, reset]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [positionsRes, jobProfilesRes, departmentsRes] = await Promise.all([
          organizationalManagementApi.getPositions({ limit: 1000 }),
          organizationalManagementApi.getJobProfiles({ limit: 1000 }),
          hrmsApi.getDepartments({ limit: 1000 }),
        ]);
        setPositions(positionsRes.positions || []);
        setJobProfiles(jobProfilesRes.jobProfiles || []);
        setDepartments(departmentsRes.departments || []);
      } catch (error: any) {
        toast.error('Failed to load dropdown data');
      }
    };
    if (open) {
      fetchData();
    }
  }, [open]);

  const onSubmit = async (data: PositionFormData) => {
    try {
      setLoading(true);

      const submitData: any = {
        currentHeadcount: data.currentHeadcount,
        plannedHeadcount: data.plannedHeadcount,
        year: data.year,
        priority: data.priority || 'medium',
      };

      if (data.positionId) submitData.positionId = data.positionId;
      if (data.jobProfileId) submitData.jobProfileId = data.jobProfileId;
      if (data.departmentId) submitData.departmentId = data.departmentId;
      if (data.quarter) submitData.quarter = data.quarter;
      if (data.reason) submitData.reason = data.reason;

      if (position) {
        await workforcePlanningApi.updatePosition(position.id, submitData);
        toast.success('Position updated successfully');
      } else {
        await workforcePlanningApi.addPosition(planId, submitData);
        toast.success('Position added successfully');
      }

      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save position');
    } finally {
      setLoading(false);
    }
  };

  const gap = (watch('plannedHeadcount') || 0) - (watch('currentHeadcount') || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {position ? 'Edit Position' : 'Add Position'}
          </DialogTitle>
          <DialogDescription>
            {position ? 'Update the position details.' : 'Add a new position to the workforce plan.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="positionId">Position</Label>
              <Select
                value={watch('positionId') || 'none'}
                onValueChange={(value) => setValue('positionId', value === 'none' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {positions.map((pos) => (
                    <SelectItem key={pos.id} value={pos.id}>
                      {pos.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobProfileId">Job Profile</Label>
              <Select
                value={watch('jobProfileId') || 'none'}
                onValueChange={(value) => setValue('jobProfileId', value === 'none' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select job profile" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {jobProfiles.map((profile) => (
                    <SelectItem key={profile.id} value={profile.id}>
                      {profile.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="departmentId">Department</Label>
            <Select
              value={watch('departmentId') || 'none'}
              onValueChange={(value) => setValue('departmentId', value === 'none' ? undefined : value)}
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentHeadcount">
                Current Headcount <span className="text-red-500">*</span>
              </Label>
              <Input
                id="currentHeadcount"
                type="number"
                min="0"
                {...register('currentHeadcount', { valueAsNumber: true })}
              />
              {errors.currentHeadcount && (
                <p className="text-sm text-red-500">{errors.currentHeadcount.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="plannedHeadcount">
                Planned Headcount <span className="text-red-500">*</span>
              </Label>
              <Input
                id="plannedHeadcount"
                type="number"
                min="0"
                {...register('plannedHeadcount', { valueAsNumber: true })}
              />
              {errors.plannedHeadcount && (
                <p className="text-sm text-red-500">{errors.plannedHeadcount.message}</p>
              )}
            </div>
          </div>

          {gap !== 0 && (
            <div className="p-3 bg-muted rounded-md">
              <div className="text-sm font-medium">
                Gap: <span className={gap > 0 ? 'text-green-600' : 'text-red-600'}>{gap > 0 ? '+' : ''}{gap}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">
                Year <span className="text-red-500">*</span>
              </Label>
              <Input
                id="year"
                type="number"
                min="2000"
                max="2100"
                {...register('year', { valueAsNumber: true })}
              />
              {errors.year && (
                <p className="text-sm text-red-500">{errors.year.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="quarter">Quarter</Label>
              <Select
                value={watch('quarter')?.toString() || 'none'}
                onValueChange={(value) => setValue('quarter', value === 'none' ? undefined : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select quarter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="1">Q1</SelectItem>
                  <SelectItem value="2">Q2</SelectItem>
                  <SelectItem value="3">Q3</SelectItem>
                  <SelectItem value="4">Q4</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={watch('priority') || 'medium'}
                onValueChange={(value) => setValue('priority', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              {...register('reason')}
              placeholder="Enter reason for this position change"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : position ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

