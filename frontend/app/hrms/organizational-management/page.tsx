'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Building2, Briefcase } from 'lucide-react';
import { organizationalManagementApi } from '@/lib/api/organizational-management';
import { Position, JobProfile } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';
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
import { PositionForm } from '@/components/hrms/position-form';
import { JobProfileForm } from '@/components/hrms/job-profile-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { formatDateToLocalString } from '@/lib/utils/date';

export default function OrganizationalManagementPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'positions' | 'job-profiles' | 'cost-centers' | 'organizational-units'>('positions');
  
  const [positions, setPositions] = useState<Position[]>([]);
  const [jobProfiles, setJobProfiles] = useState<JobProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [selectedJobProfile, setSelectedJobProfile] = useState<JobProfile | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'position' | 'job-profile'; id: string; name: string } | null>(null);

  const fetchPositions = useCallback(async () => {
    if (!hasAnyPermission(['hrms:organizational:view', 'hrms:organizational:read'])) {
      setPositions([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await organizationalManagementApi.getPositions({
        page,
        limit: 10,
        search: search || undefined,
      });
      setPositions(response.positions || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch positions');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchJobProfiles = useCallback(async () => {
    if (!hasAnyPermission(['hrms:organizational:view', 'hrms:organizational:read'])) {
      setJobProfiles([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await organizationalManagementApi.getJobProfiles({
        page,
        limit: 10,
        search: search || undefined,
      });
      setJobProfiles(response.profiles || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch job profiles');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'positions') {
      fetchPositions();
    } else {
      fetchJobProfiles();
    }
  }, [activeTab, fetchPositions, fetchJobProfiles]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribePositionCreated = subscribe('position.created', () => {
      if (activeTab === 'positions') fetchPositions();
    });
    const unsubscribePositionUpdated = subscribe('position.updated', () => {
      if (activeTab === 'positions') fetchPositions();
    });
    const unsubscribePositionDeleted = subscribe('position.deleted', () => {
      if (activeTab === 'positions') fetchPositions();
    });

    const unsubscribeJobProfileCreated = subscribe('job_profile.created', () => {
      if (activeTab === 'job-profiles') fetchJobProfiles();
    });
    const unsubscribeJobProfileUpdated = subscribe('job_profile.updated', () => {
      if (activeTab === 'job-profiles') fetchJobProfiles();
    });
    const unsubscribeJobProfileDeleted = subscribe('job_profile.deleted', () => {
      if (activeTab === 'job-profiles') fetchJobProfiles();
    });

    return () => {
      unsubscribePositionCreated();
      unsubscribePositionUpdated();
      unsubscribePositionDeleted();
      unsubscribeJobProfileCreated();
      unsubscribeJobProfileUpdated();
      unsubscribeJobProfileDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchPositions, fetchJobProfiles]);

  const handleCreate = () => {
    if (activeTab === 'positions') {
      setSelectedPosition(null);
      setIsDialogOpen(true);
    } else {
      setSelectedJobProfile(null);
      setIsDialogOpen(true);
    }
  };

  const handleEdit = (item: Position | JobProfile) => {
    if (activeTab === 'positions') {
      setSelectedPosition(item as Position);
      setIsDialogOpen(true);
    } else {
      setSelectedJobProfile(item as JobProfile);
      setIsDialogOpen(true);
    }
  };

  const handleDelete = (item: Position | JobProfile) => {
    if (activeTab === 'positions') {
      setItemToDelete({
        type: 'position',
        id: item.id,
        name: (item as Position).title,
      });
    } else {
      setItemToDelete({
        type: 'job-profile',
        id: item.id,
        name: (item as JobProfile).title,
      });
    }
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'position') {
        await organizationalManagementApi.deletePosition(itemToDelete.id);
      } else {
        await organizationalManagementApi.deleteJobProfile(itemToDelete.id);
      }
      toast.success(`${itemToDelete.type === 'position' ? 'Position' : 'Job profile'} deleted successfully`);
      if (activeTab === 'positions') {
        fetchPositions();
      } else {
        fetchJobProfiles();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      vacant: 'outline',
      filled: 'default',
      on_hold: 'secondary',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const positionsColumns = [
    {
      key: 'code',
      header: 'Code',
      accessor: 'code',
      render: (row: Position) => <div className="font-medium">{row.code}</div>,
    },
    {
      key: 'title',
      header: 'Title',
      accessor: 'title',
      render: (row: Position) => <div className="font-medium">{row.title}</div>,
    },
    {
      key: 'department',
      header: 'Department',
      accessor: 'department',
      render: (row: Position) => row.department?.name || '-',
    },
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: Position) => row.employee ? `${row.employee.firstName} ${row.employee.lastName}` : '-',
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: Position) => getStatusBadge(row.status),
    },
    {
      key: 'isActive',
      header: 'Active',
      accessor: 'isActive',
      render: (row: Position) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: Position) => (
        <PermissionGuard requiredPermissions={['hrms:organizational:update', 'hrms:organizational:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:organizational:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:organizational:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDelete(row)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </PermissionGuard>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionGuard>
      ),
    },
  ];

  const jobProfilesColumns = [
    {
      key: 'code',
      header: 'Code',
      accessor: 'code',
      render: (row: JobProfile) => <div className="font-medium">{row.code}</div>,
    },
    {
      key: 'title',
      header: 'Title',
      accessor: 'title',
      render: (row: JobProfile) => <div className="font-medium">{row.title}</div>,
    },
    {
      key: 'experienceLevel',
      header: 'Experience Level',
      accessor: 'experienceLevel',
      render: (row: JobProfile) => row.experienceLevel || '-',
    },
    {
      key: 'salaryRange',
      header: 'Salary Range',
      accessor: 'salaryRange',
      render: (row: JobProfile) => {
        if (row.salaryRangeMin && row.salaryRangeMax) {
          return `${row.salaryRangeMin} - ${row.salaryRangeMax} ${row.currency}`;
        }
        return '-';
      },
    },
    {
      key: 'positions',
      header: 'Positions',
      accessor: '_count',
      render: (row: JobProfile) => row._count?.positions || 0,
    },
    {
      key: 'isActive',
      header: 'Active',
      accessor: 'isActive',
      render: (row: JobProfile) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: JobProfile) => (
        <PermissionGuard requiredPermissions={['hrms:organizational:update', 'hrms:organizational:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:organizational:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:organizational:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDelete(row)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </PermissionGuard>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionGuard>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Organizational Management</h1>
            <p className="text-muted-foreground">Manage positions and job profiles</p>
          </div>
          <PermissionGuard requiredPermissions={['hrms:organizational:create']}>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create {activeTab === 'positions' ? 'Position' : 'Job Profile'}
            </Button>
          </PermissionGuard>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'positions' | 'job-profiles')}>
          <TabsList>
            <TabsTrigger value="positions">
              <Building2 className="mr-2 h-4 w-4" />
              Positions
            </TabsTrigger>
            <TabsTrigger value="job-profiles">
              <Briefcase className="mr-2 h-4 w-4" />
              Job Profiles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="positions">
            <PermissionGuard requiredPermissions={['hrms:organizational:view', 'hrms:organizational:read']}>
              <DataTable
                columns={positionsColumns}
                data={positions}
                loading={loading}
                pagination={{
                  page,
                  limit: 10,
                  total,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </PermissionGuard>
          </TabsContent>

          <TabsContent value="job-profiles">
            <PermissionGuard requiredPermissions={['hrms:organizational:view', 'hrms:organizational:read']}>
              <DataTable
                columns={jobProfilesColumns}
                data={jobProfiles}
                loading={loading}
                pagination={{
                  page,
                  limit: 10,
                  total,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </PermissionGuard>
          </TabsContent>
        </Tabs>

        <PositionForm
          position={selectedPosition}
          open={isDialogOpen && activeTab === 'positions'}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setSelectedPosition(null);
          }}
          onSuccess={() => {
            fetchPositions();
            setIsDialogOpen(false);
            setSelectedPosition(null);
          }}
        />

        <JobProfileForm
          jobProfile={selectedJobProfile}
          open={isDialogOpen && activeTab === 'job-profiles'}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setSelectedJobProfile(null);
          }}
          onSuccess={() => {
            fetchJobProfiles();
            setIsDialogOpen(false);
            setSelectedJobProfile(null);
          }}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {itemToDelete?.type === 'position' ? 'Position' : 'Job Profile'}</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete <strong>{itemToDelete?.name}</strong>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

