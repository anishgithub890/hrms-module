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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { formatDateToLocalString, parseLocalDateString } from '@/lib/utils/date';
import { Goal, performanceGoalsApi } from '@/lib/api/performance-goals';
import { hrmsApi } from '@/lib/api/hrms';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Employee } from '@/lib/types';
import { Switch } from '@/components/ui/switch';

const goalSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  type: z.string().optional(),
  category: z.string().optional().or(z.literal('')),
  targetValue: z.number().optional().or(z.literal('')),
  currentValue: z.number().optional().or(z.literal('')),
  unit: z.string().optional().or(z.literal('')),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  status: z.string().optional(),
  priority: z.string().optional(),
  isPublic: z.boolean().optional(),
  employeeId: z.string().optional().or(z.literal('none')),
  cycleId: z.string().optional().or(z.literal('none')),
  parentGoalId: z.string().optional().or(z.literal('none')),
});

type GoalFormData = z.infer<typeof goalSchema>;

interface GoalFormProps {
  goal?: Goal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function GoalForm({
  goal,
  open,
  onOpenChange,
  onSuccess,
}: GoalFormProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [cycles, setCycles] = useState<any[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<GoalFormData>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      title: goal?.title || '',
      description: goal?.description || '',
      type: goal?.type || 'individual',
      category: goal?.category || '',
      targetValue: goal?.targetValue ?? undefined,
      currentValue: goal?.currentValue ?? undefined,
      unit: goal?.unit || '',
      startDate: goal?.startDate ? formatDateToLocalString(new Date(goal.startDate)) : formatDateToLocalString(new Date()),
      endDate: goal?.endDate ? formatDateToLocalString(new Date(goal.endDate)) : formatDateToLocalString(new Date()),
      status: goal?.status || 'not_started',
      priority: goal?.priority || 'medium',
      isPublic: goal?.isPublic || false,
      employeeId: goal?.employeeId || 'none',
      cycleId: goal?.cycleId || 'none',
      parentGoalId: goal?.parentGoalId || 'none',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: goal?.title || '',
        description: goal?.description || '',
        type: goal?.type || 'individual',
        category: goal?.category || '',
        targetValue: goal?.targetValue ?? undefined,
        currentValue: goal?.currentValue ?? undefined,
        unit: goal?.unit || '',
        startDate: goal?.startDate ? formatDateToLocalString(new Date(goal.startDate)) : formatDateToLocalString(new Date()),
        endDate: goal?.endDate ? formatDateToLocalString(new Date(goal.endDate)) : formatDateToLocalString(new Date()),
        status: goal?.status || 'not_started',
        priority: goal?.priority || 'medium',
        isPublic: goal?.isPublic || false,
        employeeId: goal?.employeeId || 'none',
        cycleId: goal?.cycleId || 'none',
        parentGoalId: goal?.parentGoalId || 'none',
      });
      fetchEmployees();
      fetchCycles();
      fetchGoals();
    }
  }, [open, goal, reset]);

  const fetchEmployees = async () => {
    try {
      const response = await hrmsApi.getEmployees({ limit: 100 });
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const fetchCycles = async () => {
    try {
      const response = await performanceGoalsApi.getPerformanceCycles({ limit: 100 });
      setCycles(response.data || []);
    } catch (error) {
      console.error('Failed to fetch performance cycles:', error);
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await performanceGoalsApi.getGoals({ limit: 100 });
      setGoals(response.data || []);
    } catch (error) {
      console.error('Failed to fetch goals:', error);
    }
  };

  const onSubmit = async (data: GoalFormData) => {
    setLoading(true);
    try {
      const submitData: any = {
        ...data,
        startDate: parseLocalDateString(data.startDate).toISOString(),
        endDate: parseLocalDateString(data.endDate).toISOString(),
        targetValue: data.targetValue || undefined,
        currentValue: data.currentValue || undefined,
        category: data.category || undefined,
        unit: data.unit || undefined,
        employeeId: data.employeeId === 'none' ? undefined : data.employeeId,
        cycleId: data.cycleId === 'none' ? undefined : data.cycleId,
        parentGoalId: data.parentGoalId === 'none' ? undefined : data.parentGoalId,
      };

      if (goal) {
        await performanceGoalsApi.updateGoal(goal.id, submitData);
        toast.success('Goal updated successfully');
      } else {
        await performanceGoalsApi.createGoal(submitData);
        toast.success('Goal created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save goal');
    } finally {
      setLoading(false);
    }
  };

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const isPublic = watch('isPublic');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{goal ? 'Edit Goal' : 'Create Goal'}</DialogTitle>
          <DialogDescription>
            {goal ? 'Update the goal details' : 'Create a new goal'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              {...register('title')}
              placeholder="e.g., Increase sales by 20%"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Describe the goal..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={watch('type') || 'individual'}
                onValueChange={(value) => setValue('type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="team">Team</SelectItem>
                  <SelectItem value="company">Company</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                {...register('category')}
                placeholder="e.g., Sales, Development"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetValue">Target Value</Label>
              <Input
                id="targetValue"
                type="number"
                {...register('targetValue', { valueAsNumber: true })}
                placeholder="100"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currentValue">Current Value</Label>
              <Input
                id="currentValue"
                type="number"
                {...register('currentValue', { valueAsNumber: true })}
                placeholder="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Input
                id="unit"
                {...register('unit')}
                placeholder="e.g., %, $, units"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(parseLocalDateString(startDate), 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={startDate ? parseLocalDateString(startDate) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        setValue('startDate', formatDateToLocalString(date), { shouldValidate: true });
                        setStartDateOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.startDate && (
                <p className="text-sm text-destructive">{errors.startDate.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(parseLocalDateString(endDate), 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={endDate ? parseLocalDateString(endDate) : undefined}
                    onSelect={(date) => {
                      if (date) {
                        setValue('endDate', formatDateToLocalString(date), { shouldValidate: true });
                        setEndDateOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.endDate && (
                <p className="text-sm text-destructive">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status') || 'not_started'}
                onValueChange={(value) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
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

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employeeId">Employee</Label>
              <Select
                value={watch('employeeId') || 'none'}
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
              <Label htmlFor="cycleId">Performance Cycle</Label>
              <Select
                value={watch('cycleId') || 'none'}
                onValueChange={(value) => setValue('cycleId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select cycle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {cycles.map((cycle) => (
                    <SelectItem key={cycle.id} value={cycle.id}>
                      {cycle.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="parentGoalId">Parent Goal</Label>
              <Select
                value={watch('parentGoalId') || 'none'}
                onValueChange={(value) => setValue('parentGoalId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parent goal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {goals.filter(g => g.id !== goal?.id).map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isPublic"
              checked={isPublic}
              onCheckedChange={(checked) => setValue('isPublic', checked)}
            />
            <Label htmlFor="isPublic" className="font-normal">
              Make this goal public
            </Label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : goal ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

