'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { hrmsApi } from '@/lib/api/hrms';
import { Employee } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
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
import { EmployeeForm } from '@/components/hrms/employee-form';
import { useAuth } from '@/hooks/use-auth';

export default function EmployeesPage() {
  const { user, isCompanyAdmin, isSuperAdmin } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  // Check if user can manage employees (Company Admin or Super Admin)
  const canManageEmployees = isCompanyAdmin() || isSuperAdmin();

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await hrmsApi.getEmployees({
        page,
        limit: 10,
        search,
      });
      setEmployees(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, search]);

  const handleDeleteClick = (employee: Employee) => {
    if (!canManageEmployees) {
      toast.error('You do not have permission to delete employees');
      return;
    }
    setEmployeeToDelete(employee);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!employeeToDelete) return;

    try {
      await hrmsApi.deleteEmployee(employeeToDelete.id);
      toast.success('Employee deleted successfully');
      setDeleteDialogOpen(false);
      setEmployeeToDelete(null);
      fetchEmployees();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete employee');
    }
  };

  const handleEdit = (employee: Employee) => {
    if (!canManageEmployees) {
      toast.error('You do not have permission to edit employees');
      return;
    }
    setSelectedEmployee(employee);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    if (!canManageEmployees) {
      toast.error('You do not have permission to create employees');
      return;
    }
    setSelectedEmployee(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedEmployee(null);
    fetchEmployees();
  };

  const columns = [
    {
      key: 'employeeId',
      header: 'Employee ID',
    },
    {
      key: 'firstName',
      header: 'Name',
      render: (row: Employee) => `${row.firstName} ${row.lastName}`,
    },
    {
      key: 'email',
      header: 'Email',
    },
    {
      key: 'phone',
      header: 'Phone',
    },
    {
      key: 'departmentId',
      header: 'Department',
      render: (row: Employee) => (
        <Badge variant="outline">
          {row.departmentId ? 'Assigned' : 'Unassigned'}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Employee) => (
        <Badge variant={row.status === 'active' ? 'default' : 'secondary'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'joiningDate',
      header: 'Joining Date',
      render: (row: Employee) => format(new Date(row.joiningDate), 'MMM dd, yyyy'),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Employees</h1>
            <p className="text-muted-foreground">Manage your employees</p>
          </div>
          {canManageEmployees && (
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Employee
            </Button>
          )}
        </div>

        <DataTable
          data={employees}
          columns={columns}
          loading={loading}
          onEdit={canManageEmployees ? handleEdit : undefined}
          onDelete={canManageEmployees ? handleDeleteClick : undefined}
          onSearch={setSearch}
          searchPlaceholder="Search employees..."
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the employee
                {employeeToDelete && ` "${employeeToDelete.firstName} ${employeeToDelete.lastName}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setEmployeeToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {canManageEmployees && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedEmployee ? 'Edit Employee' : 'Create New Employee'}
                </DialogTitle>
                <DialogDescription>
                  {selectedEmployee
                    ? 'Update employee information'
                    : 'Add a new employee to your organization'}
                </DialogDescription>
              </DialogHeader>
              <EmployeeForm employee={selectedEmployee} onSuccess={handleDialogClose} />
            </DialogContent>
          </Dialog>
        )}
      </div>
    </MainLayout>
  );
}

