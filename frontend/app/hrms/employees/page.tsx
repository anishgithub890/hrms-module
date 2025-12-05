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
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function EmployeesPage() {
  const { user, isCompanyAdmin, isSuperAdmin } = useAuth();
  const { subscribe, isConnected } = useRealtime();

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

  // Subscribe to real-time employee updates
  useEffect(() => {
    if (!isConnected) return;

    // Get companyId from user.companyId or user.company.id
    const userCompanyId = user?.companyId || user?.company?.id;
    
    if (!userCompanyId && !user?.isSuperAdmin) return;

    const unsubscribeCreated = subscribe('employee.created', (event) => {
      if (!event.data) return;

      // Process event if company matches or user is super admin
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setEmployees((prev) => {
          // Check if employee already exists
          if (prev.find((e) => e.id === event.entityId)) {
            return prev;
          }
          // Only add to first page, otherwise update total
          if (page === 1) {
            return [event.data, ...prev];
          } else {
            setTotal((prevTotal) => prevTotal + 1);
            return prev;
          }
        });
        toast.success(`New employee added: ${event.data.firstName} ${event.data.lastName}`);
      }
    });

    const unsubscribeUpdated = subscribe('employee.updated', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setEmployees((prev) =>
          prev.map((e) => (e.id === event.entityId ? event.data : e))
        );
        if (selectedEmployee?.id === event.entityId) {
          setSelectedEmployee(event.data);
        }
        toast.success('Employee updated');
      }
    });

    const unsubscribeDeleted = subscribe('employee.deleted', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setEmployees((prev) => {  
          const filtered = prev.filter((e) => e.id !== event.entityId);
          // Update total count
          setTotal((prevTotal) => Math.max(0, prevTotal - 1));
          return filtered;
        });
        if (selectedEmployee?.id === event.entityId) {
          setSelectedEmployee(null);
          setIsDialogOpen(false);
        }
        toast.success('Employee deleted');
      }
    });

    const unsubscribeLinked = subscribe('employee.linked', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setEmployees((prev) =>
          prev.map((e) => (e.id === event.entityId ? event.data : e))
        );
        toast.success('Employee linked to user account');
      }
    });

    const unsubscribeUnlinked = subscribe('employee.unlinked', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setEmployees((prev) =>
          prev.map((e) => (e.id === event.entityId ? event.data : e))
        );
        toast.success('Employee unlinked from user account');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
      unsubscribeLinked();
      unsubscribeUnlinked();
    };
  }, [isConnected, subscribe, user?.companyId, user?.company?.id, user?.isSuperAdmin, selectedEmployee, page]);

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
    <PermissionGuard requiredPermissions={['hrms:employees:view', 'hrms:employees:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">Employees</h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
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
    </PermissionGuard>
  );
}

