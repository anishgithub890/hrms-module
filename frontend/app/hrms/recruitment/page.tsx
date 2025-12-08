'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Briefcase, Users, FileText } from 'lucide-react';
import { recruitmentApi, JobRequisition, Candidate, Application } from '@/lib/api/recruitment';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { JobRequisitionForm } from '@/components/hrms/job-requisition-form';
import { CandidateForm } from '@/components/hrms/candidate-form';
import { ApplicationForm } from '@/components/hrms/application-form';
import { usePermissionStore } from '@/lib/store/permission-store';

export default function RecruitmentPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'requisitions' | 'candidates' | 'applications'>('requisitions');
  
  // Determine initial tab based on permissions
  useEffect(() => {
    if (hasPermission('hrms:job_requisitions:view')) {
      setActiveTab('requisitions');
    } else if (hasPermission('hrms:candidates:view')) {
      setActiveTab('candidates');
    } else if (hasPermission('hrms:applications:view')) {
      setActiveTab('applications');
    }
  }, [hasPermission]);
  const [requisitions, setRequisitions] = useState<JobRequisition[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRequisition, setSelectedRequisition] = useState<JobRequisition | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'requisition' | 'candidate' | 'application'; id: string; name: string } | null>(null);

  const fetchRequisitions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await recruitmentApi.getJobRequisitions({
        page,
        limit: 10,
        search: search || undefined,
      });
      setRequisitions(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch job requisitions');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const response = await recruitmentApi.getCandidates({
        page,
        limit: 10,
        search: search || undefined,
      });
      setCandidates(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const response = await recruitmentApi.getApplications({
        page,
        limit: 10,
      });
      setApplications(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (activeTab === 'requisitions' && hasPermission('hrms:job_requisitions:view')) {
      fetchRequisitions();
    } else if (activeTab === 'candidates' && hasPermission('hrms:candidates:view')) {
      fetchCandidates();
    } else if (activeTab === 'applications' && hasPermission('hrms:applications:view')) {
      fetchApplications();
    }
  }, [activeTab, fetchRequisitions, fetchCandidates, fetchApplications, hasPermission]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeRequisitionCreated = subscribe('job_requisition.created', () => {
      if (activeTab === 'requisitions') fetchRequisitions();
    });
    const unsubscribeRequisitionUpdated = subscribe('job_requisition.updated', () => {
      if (activeTab === 'requisitions') fetchRequisitions();
    });
    const unsubscribeRequisitionDeleted = subscribe('job_requisition.deleted', () => {
      if (activeTab === 'requisitions') fetchRequisitions();
    });

    const unsubscribeCandidateCreated = subscribe('candidate.created', () => {
      if (activeTab === 'candidates') fetchCandidates();
    });
    const unsubscribeCandidateUpdated = subscribe('candidate.updated', () => {
      if (activeTab === 'candidates') fetchCandidates();
    });
    const unsubscribeCandidateDeleted = subscribe('candidate.deleted', () => {
      if (activeTab === 'candidates') fetchCandidates();
    });

    const unsubscribeApplicationCreated = subscribe('application.created', () => {
      if (activeTab === 'applications') fetchApplications();
    });
    const unsubscribeApplicationUpdated = subscribe('application.updated', () => {
      if (activeTab === 'applications') fetchApplications();
    });
    const unsubscribeApplicationDeleted = subscribe('application.deleted', () => {
      if (activeTab === 'applications') fetchApplications();
    });

    return () => {
      unsubscribeRequisitionCreated();
      unsubscribeRequisitionUpdated();
      unsubscribeRequisitionDeleted();
      unsubscribeCandidateCreated();
      unsubscribeCandidateUpdated();
      unsubscribeCandidateDeleted();
      unsubscribeApplicationCreated();
      unsubscribeApplicationUpdated();
      unsubscribeApplicationDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchRequisitions, fetchCandidates, fetchApplications]);

  const handleCreate = () => {
    if (activeTab === 'requisitions') {
      setSelectedRequisition(null);
    } else if (activeTab === 'candidates') {
      setSelectedCandidate(null);
    } else {
      setSelectedApplication(null);
    }
    setIsDialogOpen(true);
  };

  const handleEditRequisition = (requisition: JobRequisition) => {
    setSelectedRequisition(requisition);
    setIsDialogOpen(true);
  };

  const handleEditCandidate = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setIsDialogOpen(true);
  };

  const handleEditApplication = (application: Application) => {
    setSelectedApplication(application);
    setIsDialogOpen(true);
  };

  const handleDelete = (type: 'requisition' | 'candidate' | 'application', id: string, name: string) => {
    setItemToDelete({ type, id, name });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'requisition') {
        await recruitmentApi.deleteJobRequisition(itemToDelete.id);
      } else if (itemToDelete.type === 'candidate') {
        await recruitmentApi.deleteCandidate(itemToDelete.id);
      } else {
        await recruitmentApi.deleteApplication(itemToDelete.id);
      }
      toast.success(`${itemToDelete.type === 'requisition' ? 'Job Requisition' : itemToDelete.type === 'candidate' ? 'Candidate' : 'Application'} deleted successfully`);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
      if (activeTab === 'requisitions') {
        fetchRequisitions();
      } else if (activeTab === 'candidates') {
        fetchCandidates();
      } else {
        fetchApplications();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to delete ${itemToDelete.type}`);
    }
  };

  const getTabTitle = () => {
    if (activeTab === 'requisitions') return 'Job Requisition';
    if (activeTab === 'candidates') return 'Candidate';
    return 'Application';
  };

  const requisitionColumns = [
    {
      key: 'title',
      header: 'Title',
      render: (row: JobRequisition) => (
        <div>
          <div className="font-medium">{row.title}</div>
          {row.department && (
            <div className="text-sm text-muted-foreground">{row.department.name}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: JobRequisition) => (
        <Badge variant="outline">{row.status}</Badge>
      ),
    },
    {
      key: 'openings',
      header: 'Openings',
      render: (row: JobRequisition) => (
        <span className="text-sm">
          {row.filledPositions || 0} / {row.numberOfOpenings || 0}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: JobRequisition) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['hrms:job_requisitions:update']}>
              <DropdownMenuItem onClick={() => handleEditRequisition(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['hrms:job_requisitions:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('requisition', row.id, row.title)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const candidateColumns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: Candidate) => (
        <div>
          <div className="font-medium">{row.firstName} {row.lastName}</div>
          <div className="text-sm text-muted-foreground">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Candidate) => (
        <Badge variant="outline">{row.status || 'new'}</Badge>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (row: Candidate) => (
        row.source ? (
          <Badge variant="outline">{row.source}</Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Candidate) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['hrms:candidates:update']}>
              <DropdownMenuItem onClick={() => handleEditCandidate(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['hrms:candidates:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('candidate', row.id, `${row.firstName} ${row.lastName}`)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const applicationColumns = [
    {
      key: 'candidate',
      header: 'Candidate',
      render: (row: Application) => (
        <div>
          <div className="font-medium">
            {row.candidate?.firstName} {row.candidate?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">{row.candidate?.email}</div>
        </div>
      ),
    },
    {
      key: 'requisition',
      header: 'Position',
      render: (row: Application) => (
        <div>
          <div className="font-medium">{row.requisition?.title}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Application) => (
        <Badge variant="outline">{row.status || 'applied'}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Application) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['hrms:applications:update']}>
              <DropdownMenuItem onClick={() => handleEditApplication(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['hrms:applications:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('application', row.id, `${row.candidate?.firstName} ${row.candidate?.lastName}`)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  // Check if user has any recruitment permission
  const hasAnyRecruitmentPermission = 
    hasPermission('hrms:job_requisitions:view') ||
    hasPermission('hrms:candidates:view') ||
    hasPermission('hrms:applications:view');

  if (!hasAnyRecruitmentPermission) {
    return (
      <MainLayout>
        <div className="space-y-4">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to view recruitment data.</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Recruitment</h1>
            <p className="text-muted-foreground">Manage job requisitions, candidates, and applications</p>
          </div>
          <PermissionGuard requiredPermissions={
            activeTab === 'requisitions' ? ['hrms:job_requisitions:create'] :
            activeTab === 'candidates' ? ['hrms:candidates:create'] :
            ['hrms:applications:create']
          }>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              New {getTabTitle()}
            </Button>
          </PermissionGuard>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'requisitions' | 'candidates' | 'applications')}>
          <TabsList>
            {hasPermission('hrms:job_requisitions:view') && (
              <TabsTrigger value="requisitions">
                <Briefcase className="h-4 w-4 mr-2" />
                Job Requisitions
              </TabsTrigger>
            )}
            {hasPermission('hrms:candidates:view') && (
              <TabsTrigger value="candidates">
                <Users className="h-4 w-4 mr-2" />
                Candidates
              </TabsTrigger>
            )}
            {hasPermission('hrms:applications:view') && (
              <TabsTrigger value="applications">
                <FileText className="h-4 w-4 mr-2" />
                Applications
              </TabsTrigger>
            )}
          </TabsList>

          <PermissionGuard requiredPermissions={['hrms:job_requisitions:view']}>
            <TabsContent value="requisitions" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search job requisitions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={requisitionColumns}
                data={requisitions}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>
          </PermissionGuard>

          <PermissionGuard requiredPermissions={['hrms:candidates:view']}>
            <TabsContent value="candidates" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search candidates..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={candidateColumns}
                data={candidates}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>
          </PermissionGuard>

          <PermissionGuard requiredPermissions={['hrms:applications:view']}>
            <TabsContent value="applications" className="space-y-4">
              <DataTable
                columns={applicationColumns}
                data={applications}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>
          </PermissionGuard>
        </Tabs>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {activeTab === 'requisitions'
                    ? (selectedRequisition ? 'Edit Job Requisition' : 'Create Job Requisition')
                    : activeTab === 'candidates'
                    ? (selectedCandidate ? 'Edit Candidate' : 'Create Candidate')
                    : (selectedApplication ? 'Edit Application' : 'Create Application')}
                </DialogTitle>
                <DialogDescription>
                  {activeTab === 'requisitions'
                    ? (selectedRequisition ? 'Update the job requisition' : 'Create a new job requisition')
                    : activeTab === 'candidates'
                    ? (selectedCandidate ? 'Update the candidate' : 'Create a new candidate')
                    : (selectedApplication ? 'Update the application' : 'Create a new application')}
                </DialogDescription>
              </DialogHeader>
              {activeTab === 'requisitions' ? (
                <JobRequisitionForm
                  requisition={selectedRequisition}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedRequisition(null);
                    fetchRequisitions();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedRequisition(null);
                  }}
                />
              ) : activeTab === 'candidates' ? (
                <CandidateForm
                  candidate={selectedCandidate}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedCandidate(null);
                    fetchCandidates();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedCandidate(null);
                  }}
                />
              ) : (
                <ApplicationForm
                  application={selectedApplication}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedApplication(null);
                    fetchApplications();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedApplication(null);
                  }}
                />
              )}
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {itemToDelete?.type === 'requisition' ? 'Job Requisition' : itemToDelete?.type === 'candidate' ? 'Candidate' : 'Application'}</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{itemToDelete?.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
    </MainLayout>
  );
}

