'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { recruitmentApi, Application, JobRequisition, Candidate } from '@/lib/api/recruitment';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';

const applicationSchema = z.object({
  requisitionId: z.string().min(1, 'Job requisition is required'),
  candidateId: z.string().min(1, 'Candidate is required'),
  status: z.string().optional(),
  stage: z.string().optional().or(z.literal('')),
  source: z.string().optional().or(z.literal('')),
  resumeUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  coverLetterUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  rating: z.number().min(0).max(5).optional().or(z.literal('')),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

interface ApplicationFormProps {
  application?: Application | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export function ApplicationForm({ application, onSuccess, onCancel }: ApplicationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [requisitions, setRequisitions] = useState<JobRequisition[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      requisitionId: application?.requisitionId || '',
      candidateId: application?.candidateId || '',
      status: application?.status || 'applied',
      stage: application?.stage || '',
      source: application?.source || '',
      resumeUrl: application?.resumeUrl || '',
      coverLetterUrl: application?.coverLetterUrl || '',
      notes: application?.notes || '',
      rating: application?.rating ?? undefined,
    },
  });

  useEffect(() => {
    recruitmentApi.getJobRequisitions({ limit: 100 }).then((response) => {
      setRequisitions(response.data || []);
    }).catch(() => {
      setRequisitions([]);
    });

    recruitmentApi.getCandidates({ limit: 100 }).then((response) => {
      setCandidates(response.data || []);
    }).catch(() => {
      setCandidates([]);
    });
  }, []);

  const onSubmit = async (data: ApplicationFormData) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        stage: data.stage || undefined,
        source: data.source || undefined,
        resumeUrl: data.resumeUrl || undefined,
        coverLetterUrl: data.coverLetterUrl || undefined,
        notes: data.notes || undefined,
        rating: data.rating || undefined,
      };

      if (application) {
        await recruitmentApi.updateApplication(application.id, submitData);
        toast.success('Application updated successfully');
      } else {
        await recruitmentApi.createApplication(submitData);
        toast.success('Application created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save application');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="requisitionId">Job Requisition *</Label>
          <Select
            value={watch('requisitionId') || undefined}
            onValueChange={(value) => setValue('requisitionId', value, { shouldValidate: true })}
            disabled={!!application}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select job requisition" />
            </SelectTrigger>
            <SelectContent>
              {requisitions.map((req) => (
                <SelectItem key={req.id} value={req.id}>
                  {req.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.requisitionId && <p className="text-sm text-destructive">{errors.requisitionId.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="candidateId">Candidate *</Label>
          <Select
            value={watch('candidateId') || undefined}
            onValueChange={(value) => setValue('candidateId', value, { shouldValidate: true })}
            disabled={!!application}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select candidate" />
            </SelectTrigger>
            <SelectContent>
              {candidates.map((candidate) => (
                <SelectItem key={candidate.id} value={candidate.id}>
                  {candidate.firstName} {candidate.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.candidateId && <p className="text-sm text-destructive">{errors.candidateId.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={watch('status') || 'applied'}
            onValueChange={(value) => setValue('status', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="applied">Applied</SelectItem>
              <SelectItem value="screening">Screening</SelectItem>
              <SelectItem value="interview">Interview</SelectItem>
              <SelectItem value="offer">Offer</SelectItem>
              <SelectItem value="hired">Hired</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="stage">Stage</Label>
          <Input id="stage" {...register('stage')} placeholder="e.g., Phone Screen, Technical Interview" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="source">Source</Label>
          <Select
            value={watch('source') || 'none'}
            onValueChange={(value) => setValue('source', value === 'none' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="website">Website</SelectItem>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
              <SelectItem value="referral">Referral</SelectItem>
              <SelectItem value="job-board">Job Board</SelectItem>
              <SelectItem value="agency">Agency</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="rating">Rating (0-5)</Label>
          <Input
            id="rating"
            type="number"
            {...register('rating', { valueAsNumber: true })}
            min={0}
            max={5}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="resumeUrl">Resume URL</Label>
          <Input id="resumeUrl" type="url" {...register('resumeUrl')} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="coverLetterUrl">Cover Letter URL</Label>
          <Input id="coverLetterUrl" type="url" {...register('coverLetterUrl')} />
        </div>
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
          {isLoading ? 'Saving...' : application ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

