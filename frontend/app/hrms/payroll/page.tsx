'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/ui/data-table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { hrmsApi } from '@/lib/api/hrms';
import { Payroll, Employee } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import toast from 'react-hot-toast';
import { Plus, DollarSign, CheckCircle2, Clock, XCircle, Play, CheckCircle, Edit, Trash2, MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PayrollForm } from '@/components/hrms/payroll-form';
import { useCurrency } from '@/lib/contexts/currency-context';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function PayrollPage() {
  const { isCompanyAdmin, isSuperAdmin } = useAuth();
  const { formatCurrency, currency: defaultCurrency } = useCurrency();
  const { subscribe, isConnected } = useRealtime();
  const canManagePayroll = isCompanyAdmin() || isSuperAdmin();

  // Debug connection status
  useEffect(() => {
    console.log('🔌 Socket connection status:', isConnected ? '✅ Connected' : '❌ Disconnected');
  }, [isConnected]);

  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [payrollToDelete, setPayrollToDelete] = useState<Payroll | null>(null);
  const [processDialogOpen, setProcessDialogOpen] = useState(false);
  const [payrollToProcess, setPayrollToProcess] = useState<Payroll | null>(null);
  const [markPaidDialogOpen, setMarkPaidDialogOpen] = useState(false);
  const [payrollToMarkPaid, setPayrollToMarkPaid] = useState<Payroll | null>(null);

  // Filters
  const [filterEmployeeId, setFilterEmployeeId] = useState<string>('');
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [filterYear, setFilterYear] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [search, setSearch] = useState('');

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);

  const fetchPayrolls = async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit,
      };

      if (filterEmployeeId) params.employeeId = filterEmployeeId;
      if (filterMonth) params.month = parseInt(filterMonth);
      if (filterYear) params.year = parseInt(filterYear);
      if (filterStatus) params.status = filterStatus;
      if (search) params.search = search;

      const response = await hrmsApi.getPayrolls(params);
      if (response.success) {
        setPayrolls(response.data || []);
        setTotal(response.pagination?.total || 0);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch payrolls');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await hrmsApi.getEmployees({ limit: 1000 });
      if (response.success) {
        setEmployees(response.data || []);
      }
    } catch (error: any) {
      // Handle 403 gracefully - user might not have hrms:employees:read permission
      // but can still use payroll page with hrms:payroll:read
      if (error.response?.status === 403) {
        console.warn('No permission to fetch employees list. Employee filter will be disabled.');
        setEmployees([]); // Set empty array so filter dropdown is disabled
      } else {
        console.error('Failed to fetch employees:', error);
      }
    }
  };

  useEffect(() => {
    fetchPayrolls();
    fetchEmployees();
  }, [page, filterEmployeeId, filterMonth, filterYear, filterStatus, search]);

  // Subscribe to real-time payroll updates
  useEffect(() => {
    if (!isConnected) {
      console.log('⏳ Waiting for socket connection...');
      return;
    }

    console.log('✅ Socket connected, subscribing to payroll events');

    const unsubscribePayrollCreated = subscribe('payroll.created', (event) => {
      console.log('📨 Payroll created event received:', event);
      // Add new payroll to the list if it matches current filters
      setPayrolls((prev) => {
        // Check if payroll already exists (avoid duplicates)
        if (prev.find((p) => p.id === event.entityId)) {
          return prev;
        }
        return [event.data, ...prev];
      });
      toast.success('New payroll created');
    });

    const unsubscribePayrollUpdated = subscribe('payroll.updated', (event) => {
      console.log('📨 Payroll updated event received:', event);
      // Update payroll in the list
      setPayrolls((prev) =>
        prev.map((p) => (p.id === event.entityId ? event.data : p))
      );
      // If this is the currently selected payroll, update it
      if (selectedPayroll?.id === event.entityId) {
        setSelectedPayroll(event.data);
      }
    });

    const unsubscribePayrollDeleted = subscribe('payroll.deleted', (event) => {
      // Remove payroll from the list
      setPayrolls((prev) => prev.filter((p) => p.id !== event.entityId));
      // If this is the currently selected payroll, clear it
      if (selectedPayroll?.id === event.entityId) {
        setSelectedPayroll(null);
        setFormOpen(false);
      }
      toast.success('Payroll deleted');
    });

    const unsubscribePayrollProcessed = subscribe('payroll.processed', (event) => {
      // Update payroll status to processed
      setPayrolls((prev) =>
        prev.map((p) => (p.id === event.entityId ? { ...p, ...event.data } : p))
      );
      if (selectedPayroll?.id === event.entityId) {
        setSelectedPayroll((prev) => (prev ? { ...prev, ...event.data } : null));
      }
      toast.success('Payroll processed');
    });

    const unsubscribePayrollPaid = subscribe('payroll.paid', (event) => {
      // Update payroll status to paid
      setPayrolls((prev) =>
        prev.map((p) => (p.id === event.entityId ? { ...p, ...event.data } : p))
      );
      if (selectedPayroll?.id === event.entityId) {
        setSelectedPayroll((prev) => (prev ? { ...prev, ...event.data } : null));
      }
      toast.success('Payroll marked as paid');
    });

    const unsubscribePayrollScheduled = subscribe('payroll.scheduled', (event) => {
      // Update payroll scheduling info
      setPayrolls((prev) =>
        prev.map((p) => (p.id === event.entityId ? { ...p, ...event.data } : p))
      );
      if (selectedPayroll?.id === event.entityId) {
        setSelectedPayroll((prev) => (prev ? { ...prev, ...event.data } : null));
      }
    });

    const unsubscribePaymentScheduled = subscribe('payroll.payment_scheduled', (event) => {
      // Update payroll payment scheduling info
      setPayrolls((prev) =>
        prev.map((p) => (p.id === event.entityId ? { ...p, ...event.data } : p))
      );
      if (selectedPayroll?.id === event.entityId) {
        setSelectedPayroll((prev) => (prev ? { ...prev, ...event.data } : null));
      }
    });

    return () => {
      console.log('🔌 Unsubscribing from payroll events');
      unsubscribePayrollCreated();
      unsubscribePayrollUpdated();
      unsubscribePayrollDeleted();
      unsubscribePayrollProcessed();
      unsubscribePayrollPaid();
      unsubscribePayrollScheduled();
      unsubscribePaymentScheduled();
    };
  }, [isConnected, subscribe, selectedPayroll]);

  const handleCreate = () => {
    setSelectedPayroll(null);
    setFormOpen(true);
  };

  const handleEdit = (payroll: Payroll) => {
    setSelectedPayroll(payroll);
    setFormOpen(true);
  };

  const handleDeleteClick = (payroll: Payroll) => {
    if (!canManagePayroll) {
      toast.error('You do not have permission to delete payroll');
      return;
    }
    setPayrollToDelete(payroll);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!payrollToDelete) return;
    try {
      await hrmsApi.deletePayroll(payrollToDelete.id);
      toast.success('Payroll deleted successfully');
      setDeleteDialogOpen(false);
      setPayrollToDelete(null);
      fetchPayrolls();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete payroll');
    }
  };

  const handleProcessClick = (payroll: Payroll) => {
    if (!canManagePayroll) {
      toast.error('You do not have permission to process payroll');
      return;
    }
    setPayrollToProcess(payroll);
    setProcessDialogOpen(true);
  };

  const handleProcessConfirm = async () => {
    if (!payrollToProcess) return;
    try {
      const response = await hrmsApi.processPayroll(payrollToProcess.id);
      if (response.success) {
        toast.success('Payroll processed successfully');
        setProcessDialogOpen(false);
        setPayrollToProcess(null);
        fetchPayrolls();
      } else {
        toast.error(response.message || 'Failed to process payroll');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to process payroll');
    }
  };

  const handleMarkAsPaidClick = (payroll: Payroll) => {
    if (!canManagePayroll) {
      toast.error('You do not have permission to mark payroll as paid');
      return;
    }
    setPayrollToMarkPaid(payroll);
    setMarkPaidDialogOpen(true);
  };

  const handleMarkAsPaidConfirm = async () => {
    if (!payrollToMarkPaid) return;
    try {
      const response = await hrmsApi.markPayrollAsPaid(payrollToMarkPaid.id);
      if (response.success) {
        toast.success('Payroll marked as paid successfully');
        setMarkPaidDialogOpen(false);
        setPayrollToMarkPaid(null);
        fetchPayrolls();
      } else {
        toast.error(response.message || 'Failed to mark payroll as paid');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to mark payroll as paid');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
      draft: {
        label: 'Draft',
        className: 'bg-gray-100 text-gray-800',
        icon: <Clock className="h-3 w-3" />,
      },
      processed: {
        label: 'Processed',
        className: 'bg-blue-100 text-blue-800',
        icon: <CheckCircle2 className="h-3 w-3" />,
      },
      paid: {
        label: 'Paid',
        className: 'bg-green-100 text-green-800',
        icon: <CheckCircle2 className="h-3 w-3" />,
      },
    };

    const badge = badges[status] || badges.draft;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${badge.className}`}>
        {badge.icon}
        {badge.label}
      </span>
    );
  };

  const getMonthName = (month: number) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[month - 1] || '';
  };

  const columns = [
    {
      key: 'employee',
      header: 'Employee',
      render: (row: Payroll) => (
        <div>
          <div className="font-medium">
            {row.employee?.firstName} {row.employee?.lastName}
          </div>
          <div className="text-sm text-muted-foreground">
            {row.employee?.employeeId}
          </div>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Period',
      render: (row: Payroll) => (
        <div>
          <div className="font-medium">{getMonthName(row.month)} {row.year}</div>
        </div>
      ),
    },
    {
      key: 'basicSalary',
      header: 'Basic Salary',
      render: (row: Payroll) => formatCurrency(Number(row.basicSalary), row.currency),
    },
    {
      key: 'allowances',
      header: 'Allowances',
      render: (row: Payroll) => formatCurrency(Number(row.allowances), row.currency),
    },
    {
      key: 'deductions',
      header: 'Deductions',
      render: (row: Payroll) => formatCurrency(Number(row.deductions), row.currency),
    },
    {
      key: 'netSalary',
      header: 'Net Salary',
      render: (row: Payroll) => (
        <div className="font-semibold text-green-600">
          {formatCurrency(Number(row.netSalary), row.currency)}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Payroll) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Payroll) => {
        if (!canManagePayroll) return null;

        return (
          <div className="flex items-center gap-2">
            {/* Status-specific action buttons */}
            {row.status === 'draft' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleProcessClick(row)}
                title="Process"
              >
                <Play className="h-4 w-4 mr-1" />
                Process
              </Button>
            )}
            {row.status === 'processed' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleMarkAsPaidClick(row)}
                title="Mark as Paid"
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Mark as Paid
              </Button>
            )}

            {/* Dropdown menu for Edit and Delete */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleEdit(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(row)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  return (
    <PermissionGuard requiredPermissions={['hrms:payroll:view', 'hrms:payroll:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">Payroll Management</h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground">Manage employee payroll records</p>
          </div>
          {canManagePayroll && (
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Create Payroll
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 bg-card rounded-lg border">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <Input
              id="search"
              placeholder="Search by employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="filterEmployee">Employee</Label>
            <Select 
              value={filterEmployeeId || 'all'} 
              onValueChange={(value) => setFilterEmployeeId(value === 'all' ? '' : value)}
              disabled={employees.length === 0}
            >
              <SelectTrigger id="filterEmployee" disabled={employees.length === 0}>
                <SelectValue placeholder={employees.length === 0 ? "No employees available" : "All employees"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All employees</SelectItem>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName} ({emp.employeeId})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {employees.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Employee filter unavailable - insufficient permissions
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="filterMonth">Month</Label>
            <Select value={filterMonth || 'all'} onValueChange={(value) => setFilterMonth(value === 'all' ? '' : value)}>
              <SelectTrigger id="filterMonth">
                <SelectValue placeholder="All months" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All months</SelectItem>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                  <SelectItem key={month} value={month.toString()}>
                    {getMonthName(month)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="filterYear">Year</Label>
            <Input
              id="filterYear"
              type="number"
              placeholder="Year"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              min="2000"
              max="2100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="filterStatus">Status</Label>
            <Select value={filterStatus || 'all'} onValueChange={(value) => setFilterStatus(value === 'all' ? '' : value)}>
              <SelectTrigger id="filterStatus">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="processed">Processed</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DataTable
          data={payrolls}
          columns={columns}
          loading={loading}
          onSearch={setSearch}
          pagination={{
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            onPageChange: setPage,
          }}
          onEdit={undefined}
          onDelete={undefined}
        />

        {/* Create/Edit Dialog */}
        <Dialog open={formOpen} onOpenChange={setFormOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedPayroll ? 'Edit Payroll' : 'Create Payroll'}
              </DialogTitle>
            </DialogHeader>
            <PayrollForm
              payroll={selectedPayroll}
              employees={employees}
              onSuccess={() => {
                setFormOpen(false);
                setSelectedPayroll(null);
                fetchPayrolls();
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        {canManagePayroll && (
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the payroll record
                  {payrollToDelete && ` for ${payrollToDelete.employee?.firstName} ${payrollToDelete.employee?.lastName} (${getMonthName(payrollToDelete.month)} ${payrollToDelete.year})`} and all associated data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setPayrollToDelete(null)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {/* Process Confirmation Dialog */}
        {canManagePayroll && (
          <AlertDialog open={processDialogOpen} onOpenChange={setProcessDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <Play className="h-5 w-5" />
                  Process Payroll
                </AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div>
                    Are you sure you want to process this payroll?
                    {payrollToProcess && (
                      <div className="mt-2 p-3 bg-muted/50 rounded-md">
                        <div className="font-medium">
                          {payrollToProcess.employee?.firstName} {payrollToProcess.employee?.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {getMonthName(payrollToProcess.month)} {payrollToProcess.year}
                        </div>
                        <div className="text-sm font-semibold text-green-600 mt-1">
                          Net Salary: {formatCurrency(Number(payrollToProcess.netSalary), payrollToProcess.currency)}
                        </div>
                      </div>
                    )}
                    <div className="mt-2">This will change the status from <span className="font-medium">Draft</span> to <span className="font-medium">Processed</span>.</div>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setPayrollToProcess(null)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleProcessConfirm}>
                  <Play className="h-4 w-4 mr-2" />
                  Process Payroll
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {/* Mark as Paid Confirmation Dialog */}
        {canManagePayroll && (
          <AlertDialog open={markPaidDialogOpen} onOpenChange={setMarkPaidDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Mark Payroll as Paid
                </AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div>
                    Are you sure you want to mark this payroll as paid?
                    {payrollToMarkPaid && (
                      <div className="mt-2 p-3 bg-muted/50 rounded-md">
                        <div className="font-medium">
                          {payrollToMarkPaid.employee?.firstName} {payrollToMarkPaid.employee?.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {getMonthName(payrollToMarkPaid.month)} {payrollToMarkPaid.year}
                        </div>
                        <div className="text-sm font-semibold text-green-600 mt-1">
                          Net Salary: {formatCurrency(Number(payrollToMarkPaid.netSalary), payrollToMarkPaid.currency)}
                        </div>
                      </div>
                    )}
                    <div className="mt-2">This will change the status from <span className="font-medium">Processed</span> to <span className="font-medium">Paid</span> and record the payment date.</div>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setPayrollToMarkPaid(null)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleMarkAsPaidConfirm}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark as Paid
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

