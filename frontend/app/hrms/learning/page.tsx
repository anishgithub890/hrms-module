'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, BookOpen, Users } from 'lucide-react';
import { learningApi, Course, Enrollment } from '@/lib/api/learning';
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
import { CourseForm } from '@/components/hrms/course-form';
import { EnrollmentForm } from '@/components/hrms/enrollment-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';

export default function LearningPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'courses' | 'enrollments'>('courses');
  
  useEffect(() => {
    if (hasPermission('hrms:learning:view')) {
      setActiveTab('courses');
    }
  }, [hasPermission]);

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'course' | 'enrollment'; id: string; name: string } | null>(null);

  const fetchCourses = useCallback(async () => {
    if (!hasAnyPermission(['hrms:learning:view', 'hrms:learning:read'])) {
      setCourses([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await learningApi.getCourses({
        page,
        limit: 10,
        search: search || undefined,
      });
      setCourses(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  }, [page, search, hasAnyPermission]);

  const fetchEnrollments = useCallback(async () => {
    if (!hasAnyPermission(['hrms:learning:view', 'hrms:learning:read'])) {
      setEnrollments([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await learningApi.getEnrollments({
        page,
        limit: 10,
      });
      setEnrollments(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch enrollments');
    } finally {
      setLoading(false);
    }
  }, [page, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'courses') {
      fetchCourses();
    } else {
      fetchEnrollments();
    }
  }, [activeTab, fetchCourses, fetchEnrollments]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCourseCreated = subscribe('course.created', () => {
      if (activeTab === 'courses') fetchCourses();
    });
    const unsubscribeCourseUpdated = subscribe('course.updated', () => {
      if (activeTab === 'courses') fetchCourses();
    });
    const unsubscribeCourseDeleted = subscribe('course.deleted', () => {
      if (activeTab === 'courses') fetchCourses();
    });

    const unsubscribeEnrollmentCreated = subscribe('enrollment.created', () => {
      if (activeTab === 'enrollments') fetchEnrollments();
    });
    const unsubscribeEnrollmentUpdated = subscribe('enrollment.updated', () => {
      if (activeTab === 'enrollments') fetchEnrollments();
    });
    const unsubscribeEnrollmentDeleted = subscribe('enrollment.deleted', () => {
      if (activeTab === 'enrollments') fetchEnrollments();
    });

    return () => {
      unsubscribeCourseCreated();
      unsubscribeCourseUpdated();
      unsubscribeCourseDeleted();
      unsubscribeEnrollmentCreated();
      unsubscribeEnrollmentUpdated();
      unsubscribeEnrollmentDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchCourses, fetchEnrollments]);

  const handleCreate = () => {
    if (activeTab === 'courses') {
      setSelectedCourse(null);
      setIsDialogOpen(true);
    } else {
      setSelectedEnrollment(null);
      setIsDialogOpen(true);
    }
  };

  const handleEdit = (item: Course | Enrollment) => {
    if (activeTab === 'courses') {
      setSelectedCourse(item as Course);
      setIsDialogOpen(true);
    } else {
      setSelectedEnrollment(item as Enrollment);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (item: Course | Enrollment) => {
    if (activeTab === 'courses') {
      setItemToDelete({ type: 'course', id: item.id, name: (item as Course).title });
    } else {
      setItemToDelete({ type: 'enrollment', id: item.id, name: `${(item as Enrollment).course?.title} - ${(item as Enrollment).employee?.firstName} ${(item as Enrollment).employee?.lastName}` });
    }
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'course') {
        await learningApi.deleteCourse(itemToDelete.id);
        toast.success('Course deleted successfully');
        fetchCourses();
      } else {
        await learningApi.deleteEnrollment(itemToDelete.id);
        toast.success('Enrollment deleted successfully');
        fetchEnrollments();
      }
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      enrolled: 'secondary',
      in_progress: 'default',
      completed: 'default',
      failed: 'destructive',
      dropped: 'outline',
    };
    return <Badge variant={variants[status] || 'outline'}>{status.replace('_', ' ')}</Badge>;
  };

  const coursesColumns = [
    {
      key: 'title',
      header: 'Title',
      accessor: 'title',
      render: (row: Course) => (
        <div>
          <div className="font-medium">{row.title}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground truncate max-w-md">
              {row.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      accessor: 'category',
      render: (row: Course) => row.category || '-',
    },
    {
      key: 'level',
      header: 'Level',
      accessor: 'level',
      render: (row: Course) => (
        <Badge variant="outline">{row.level || 'beginner'}</Badge>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      accessor: 'duration',
      render: (row: Course) => row.duration ? `${row.duration} min` : '-',
    },
    {
      key: 'published',
      header: 'Published',
      accessor: 'isPublished',
      render: (row: Course) => (
        <Badge variant={row.isPublished ? 'default' : 'secondary'}>
          {row.isPublished ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'mandatory',
      header: 'Mandatory',
      accessor: 'isMandatory',
      render: (row: Course) => (
        <Badge variant={row.isMandatory ? 'destructive' : 'outline'}>
          {row.isMandatory ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'enrollments',
      header: 'Enrollments',
      accessor: '_count',
      render: (row: Course) => row._count?.enrollments || 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: Course) => (
        <PermissionGuard requiredPermissions={['hrms:learning:update', 'hrms:learning:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:learning:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:learning:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(row)}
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

  const enrollmentsColumns = [
    {
      key: 'course',
      header: 'Course',
      accessor: 'course',
      render: (row: Enrollment) => (
        <div className="font-medium">{row.course?.title || '-'}</div>
      ),
    },
    {
      key: 'employee',
      header: 'Employee',
      accessor: 'employee',
      render: (row: Enrollment) => (
        <div>
          <div className="font-medium">
            {row.employee?.firstName} {row.employee?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">{row.employee?.email}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: Enrollment) => getStatusBadge(row.status),
    },
    {
      key: 'progress',
      header: 'Progress',
      accessor: 'progress',
      render: (row: Enrollment) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full"
              style={{ width: `${row.progress}%` }}
            />
          </div>
          <span className="text-sm">{row.progress}%</span>
        </div>
      ),
    },
    {
      key: 'attempts',
      header: 'Attempts',
      accessor: 'attempts',
      render: (row: Enrollment) => row.attempts || 0,
    },
    {
      key: 'enrolledAt',
      header: 'Enrolled At',
      accessor: 'enrolledAt',
      render: (row: Enrollment) => row.enrolledAt ? new Date(row.enrolledAt).toLocaleDateString() : '-',
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: Enrollment) => (
        <PermissionGuard requiredPermissions={['hrms:learning:update', 'hrms:learning:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:learning:update']}>
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:learning:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(row)}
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

  const canAccess = hasAnyPermission([
    'hrms:learning:view',
    'hrms:learning:read',
  ]);

  if (!canAccess) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Learning Management</h1>
            <p className="text-muted-foreground">Manage courses and employee enrollments</p>
          </div>
          <PermissionGuard
            requiredPermissions={
              activeTab === 'courses'
                ? ['hrms:learning:create']
                : ['hrms:learning:create']
            }
          >
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              {activeTab === 'courses' ? 'Create Course' : 'Enroll Employee'}
            </Button>
          </PermissionGuard>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'courses' | 'enrollments')}>
          <TabsList>
            <TabsTrigger value="courses">
              <BookOpen className="mr-2 h-4 w-4" />
              Courses
            </TabsTrigger>
            <TabsTrigger value="enrollments">
              <Users className="mr-2 h-4 w-4" />
              Enrollments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search courses..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="max-w-sm"
              />
            </div>
            <PermissionGuard requiredPermissions={['hrms:learning:view']}>
              <DataTable
                data={courses}
                columns={coursesColumns}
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

          <TabsContent value="enrollments" className="space-y-4">
            <PermissionGuard requiredPermissions={['hrms:learning:view']}>
              <DataTable
                data={enrollments}
                columns={enrollmentsColumns}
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

        {activeTab === 'courses' && (
          <CourseForm
            course={selectedCourse}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedCourse(null);
            }}
            onSuccess={() => {
              fetchCourses();
              setIsDialogOpen(false);
              setSelectedCourse(null);
            }}
          />
        )}

        {activeTab === 'enrollments' && (
          <EnrollmentForm
            enrollment={selectedEnrollment}
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setSelectedEnrollment(null);
            }}
            onSuccess={() => {
              fetchEnrollments();
              setIsDialogOpen(false);
              setSelectedEnrollment(null);
            }}
          />
        )}

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the {itemToDelete?.type === 'course' ? 'course' : 'enrollment'} "{itemToDelete?.name}".
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

