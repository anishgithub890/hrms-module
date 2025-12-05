'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { hrmsApi } from '@/lib/api/hrms';
import { Department } from '@/lib/types';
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
import { DepartmentForm } from '@/components/hrms/department-form';
import { useAuth } from '@/hooks/use-auth';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function DepartmentsPage() {
  const { isCompanyAdmin, isSuperAdmin } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);

  // Check if user can manage departments (Company Admin or Super Admin)
  const canManageDepartments = isCompanyAdmin() || isSuperAdmin();

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await hrmsApi.getDepartments();
      setDepartments(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleDeleteClick = (department: Department) => {
    if (!canManageDepartments) {
      toast.error('You do not have permission to delete departments');
      return;
    }
    setDepartmentToDelete(department);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!departmentToDelete) return;

    try {
      await hrmsApi.deleteDepartment(departmentToDelete.id);
      toast.success('Department deleted successfully');
      setDeleteDialogOpen(false);
      setDepartmentToDelete(null);
      fetchDepartments();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete department');
    }
  };

  const handleEdit = (department: Department) => {
    if (!canManageDepartments) {
      toast.error('You do not have permission to edit departments');
      return;
    }
    setSelectedDepartment(department);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    if (!canManageDepartments) {
      toast.error('You do not have permission to create departments');
      return;
    }
    setSelectedDepartment(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedDepartment(null);
    fetchDepartments();
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
    },
    {
      key: 'code',
      header: 'Code',
      render: (row: Department) => (
        <Badge variant="outline">{row.code || 'N/A'}</Badge>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (row: Department) => (
        <span className="text-muted-foreground">
          {row.description || 'No description'}
        </span>
      ),
    },
    {
      key: 'employees',
      header: 'Employees',
      render: (row: Department) => (
        <Badge variant="secondary">
          {row._count?.employees || 0} employees
        </Badge>
      ),
    },
  ];

  return (
    <PermissionGuard requiredPermissions={['hrms:departments:view', 'hrms:departments:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Departments</h1>
            <p className="text-muted-foreground">Manage your departments</p>
          </div>
          {canManageDepartments && (
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Department
            </Button>
          )}
        </div>

        <DataTable
          data={departments}
          columns={columns}
          loading={loading}
          onEdit={canManageDepartments ? handleEdit : undefined}
          onDelete={canManageDepartments ? handleDeleteClick : undefined}
          searchPlaceholder="Search departments..."
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the department
                {departmentToDelete && ` "${departmentToDelete.name}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDepartmentToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {canManageDepartments && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {selectedDepartment ? 'Edit Department' : 'Create New Department'}
                </DialogTitle>
                <DialogDescription>
                  {selectedDepartment
                    ? 'Update department information'
                    : 'Add a new department to your organization'}
                </DialogDescription>
              </DialogHeader>
              <DepartmentForm department={selectedDepartment} onSuccess={handleDialogClose} />
            </DialogContent>
          </Dialog>
        )}
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

