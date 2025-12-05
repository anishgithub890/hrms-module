'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Clock, ClockPlus, Clock3, Calendar } from 'lucide-react';
import { hrmsApi } from '@/lib/api/hrms';
import { Attendance, Employee } from '@/lib/types';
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
import { AttendanceForm } from '@/components/hrms/attendance-form';
import { useAuth } from '@/hooks/use-auth';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function AttendancePage() {
  const { user, isCompanyAdmin, isSuperAdmin } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<Attendance | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [attendanceToDelete, setAttendanceToDelete] = useState<Attendance | null>(null);
  const [filterEmployeeId, setFilterEmployeeId] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [checkOutLoading, setCheckOutLoading] = useState(false);

  const canManageAttendance = isCompanyAdmin() || isSuperAdmin();

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
        search,
      };
      if (filterEmployeeId) params.employeeId = filterEmployeeId;
      if (filterDate) params.date = filterDate;
      if (filterStatus) params.status = filterStatus;

      const response = await hrmsApi.getAttendance(params);
      setAttendances(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await hrmsApi.getEmployees();
      setEmployees(response.data || []);
    } catch (error: any) {
      // Handle 403 gracefully - user might not have hrms:employees:read permission
      // but can still use attendance page with hrms:attendance:read
      if (error.response?.status === 403) {
        console.warn('No permission to fetch employees list. Employee filter will be disabled.');
        setEmployees([]); // Set empty array so filter dropdown is disabled
      } else {
        console.error('Failed to fetch employees:', error);
      }
    }
  };

  const fetchTodayAttendance = async () => {
    if (!user) return;
    
    try {
      // Find employee linked to current user
      const employee = employees.find(emp => emp.userId === user.id);
      if (!employee) {
        // If employees list is empty (due to permission), try to fetch attendance without employee filter
        // This allows users with attendance:read but not employees:read to still check in/out
        const today = format(new Date(), 'yyyy-MM-dd');
        const response = await hrmsApi.getAttendance({
          date: today,
          limit: 100, // Get more records to find user's attendance
        });
        
        // Try to find attendance record that might belong to current user
        // This is a fallback when we can't fetch employees
        if (response.data && response.data.length > 0) {
          // If we have employees, find by employee.userId
          // Otherwise, we'll just show the first record or none
          const userAttendance = response.data.find((att: Attendance) => {
            if (employees.length > 0) {
              const emp = employees.find(e => e.id === att.employeeId);
              return emp?.userId === user.id;
            }
            return false;
          });
          
          if (userAttendance) {
            setTodayAttendance(userAttendance);
          } else {
            setTodayAttendance(null);
          }
        } else {
          setTodayAttendance(null);
        }
        return;
      }

      const today = format(new Date(), 'yyyy-MM-dd');
      const response = await hrmsApi.getAttendance({
        employeeId: employee.id,
        date: today,
        limit: 1,
      });
      
      if (response.data && response.data.length > 0) {
        setTodayAttendance(response.data[0]);
      } else {
        setTodayAttendance(null);
      }
    } catch (error: any) {
      console.error('Failed to fetch today attendance:', error);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [page, search, filterEmployeeId, filterDate, filterStatus]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length > 0 && user) {
      fetchTodayAttendance();
    }
  }, [employees, user]);

  // Subscribe to real-time attendance updates
  useEffect(() => {
    if (!isConnected) return;

    // Get companyId from user.companyId or user.company.id
    const userCompanyId = user?.companyId || user?.company?.id;
    
    if (!userCompanyId && !user?.isSuperAdmin) return;

    const unsubscribeCreated = subscribe('attendance.created', (event) => {
      if (!event.data) return;

      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setAttendances((prev) => {
          if (prev.find((a) => a.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        fetchTodayAttendance();
        toast.success('New attendance record created');
      }
    });

    const unsubscribeUpdated = subscribe('attendance.updated', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setAttendances((prev) =>
          prev.map((a) => (a.id === event.entityId ? event.data : a))
        );
        if (selectedAttendance?.id === event.entityId) {
          setSelectedAttendance(event.data);
        }
        fetchTodayAttendance();
        toast.success('Attendance updated');
      }
    });

    const unsubscribeDeleted = subscribe('attendance.deleted', (event) => {
      if (user?.isSuperAdmin || event.companyId === userCompanyId) {
        setAttendances((prev) => prev.filter((a) => a.id !== event.entityId));
        if (selectedAttendance?.id === event.entityId) {
          setSelectedAttendance(null);
          setIsDialogOpen(false);
        }
        toast.success('Attendance deleted');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, user?.companyId, user?.company?.id, user?.isSuperAdmin, selectedAttendance]);

  const handleCheckIn = async () => {
    setCheckInLoading(true);
    try {
      const employee = employees.find(emp => emp.userId === user?.id);
      if (!employee) {
        toast.error('Employee record not found');
        return;
      }

      await hrmsApi.checkIn(employee.id);
      toast.success('Checked in successfully');
      await fetchTodayAttendance();
      await fetchAttendance();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to check in');
    } finally {
      setCheckInLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setCheckOutLoading(true);
    try {
      const employee = employees.find(emp => emp.userId === user?.id);
      if (!employee) {
        toast.error('Employee record not found');
        return;
      }

      await hrmsApi.checkOut(employee.id);
      toast.success('Checked out successfully');
      await fetchTodayAttendance();
      await fetchAttendance();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to check out');
    } finally {
      setCheckOutLoading(false);
    }
  };

  const handleDeleteClick = (attendance: Attendance) => {
    if (!canManageAttendance) {
      toast.error('You do not have permission to delete attendance records');
      return;
    }
    setAttendanceToDelete(attendance);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!attendanceToDelete) return;

    try {
      await hrmsApi.deleteAttendance(attendanceToDelete.id);
      toast.success('Attendance record deleted successfully');
      setDeleteDialogOpen(false);
      setAttendanceToDelete(null);
      fetchAttendance();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete attendance record');
    }
  };

  const handleEdit = (attendance: Attendance) => {
    if (!canManageAttendance) {
      toast.error('You do not have permission to edit attendance records');
      return;
    }
    setSelectedAttendance(attendance);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    if (!canManageAttendance) {
      toast.error('You do not have permission to create attendance records');
      return;
    }
    setSelectedAttendance(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedAttendance(null);
    fetchAttendance();
    fetchTodayAttendance();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      present: 'default',
      absent: 'destructive',
      late: 'secondary',
      'half-day': 'outline',
      leave: 'secondary',
      holiday: 'outline',
    };
    return (
      <Badge variant={variants[status] || 'secondary'}>
        {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
      </Badge>
    );
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'HH:mm');
  };

  const formatDuration = (hours?: number) => {
    if (!hours) return '-';
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const columns = [
    {
      key: 'employee',
      header: 'Employee',
      render: (row: Attendance) =>
        row.employee
          ? `${row.employee.firstName} ${row.employee.lastName} (${row.employee.employeeId})`
          : 'N/A',
    },
    {
      key: 'date',
      header: 'Date',
      render: (row: Attendance) => format(new Date(row.date), 'MMM dd, yyyy'),
    },
    {
      key: 'checkIn',
      header: 'Check In',
      render: (row: Attendance) => formatTime(row.checkIn),
    },
    {
      key: 'checkOut',
      header: 'Check Out',
      render: (row: Attendance) => formatTime(row.checkOut),
    },
    {
      key: 'totalHours',
      header: 'Total Hours',
      render: (row: Attendance) => formatDuration(row.totalHours),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Attendance) => getStatusBadge(row.status),
    },
  ];

  const currentEmployee = employees.find(emp => emp.userId === user?.id);
  const canCheckInOut = currentEmployee && !canManageAttendance;

  return (
    <PermissionGuard requiredPermissions={['hrms:attendance:view', 'hrms:attendance:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">Attendance</h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground">Manage employee attendance records</p>
          </div>
          <div className="flex gap-2">
            {canCheckInOut && (
              <>
                {!todayAttendance?.checkIn && (
                  <Button onClick={handleCheckIn} disabled={checkInLoading}>
                    <ClockPlus className="mr-2 h-4 w-4" />
                    {checkInLoading ? 'Checking in...' : 'Check In'}
                  </Button>
                )}
                {todayAttendance?.checkIn && !todayAttendance?.checkOut && (
                  <Button onClick={handleCheckOut} disabled={checkOutLoading} variant="outline">
                    <Clock3 className="mr-2 h-4 w-4" />
                    {checkOutLoading ? 'Checking out...' : 'Check Out'}
                  </Button>
                )}
              </>
            )}
            {canManageAttendance && (
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Add Attendance
              </Button>
            )}
          </div>
        </div>

        {/* Today's Status Card */}
        {canCheckInOut && todayAttendance && (
          <div className="rounded-lg border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Today's Attendance</h3>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(todayAttendance.date), 'EEEE, MMMM dd, yyyy')}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Check In</p>
                  <p className="text-lg font-semibold">
                    {formatTime(todayAttendance.checkIn)}
                  </p>
                </div>
                {todayAttendance.checkOut && (
                  <>
                    <div className="h-12 w-px bg-border" />
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Check Out</p>
                      <p className="text-lg font-semibold">
                        {formatTime(todayAttendance.checkOut)}
                      </p>
                    </div>
                    <div className="h-12 w-px bg-border" />
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Total Hours</p>
                      <p className="text-lg font-semibold">
                        {formatDuration(todayAttendance.totalHours)}
                      </p>
                    </div>
                  </>
                )}
                <div className="ml-4">
                  {getStatusBadge(todayAttendance.status)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
            <Label htmlFor="filterDate">Date</Label>
            <Input
              id="filterDate"
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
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
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
                <SelectItem value="late">Late</SelectItem>
                <SelectItem value="half-day">Half Day</SelectItem>
                <SelectItem value="leave">Leave</SelectItem>
                <SelectItem value="holiday">Holiday</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() => {
                setFilterEmployeeId('');
                setFilterDate('');
                setFilterStatus('');
                setSearch('');
              }}
              className="w-full"
            >
              Clear Filters
            </Button>
          </div>
        </div>

        <DataTable
          data={attendances}
          columns={columns}
          loading={loading}
          onEdit={canManageAttendance ? handleEdit : undefined}
          onDelete={canManageAttendance ? handleDeleteClick : undefined}
          onSearch={setSearch}
          searchPlaceholder="Search attendance..."
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

        {canManageAttendance && (
          <>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {selectedAttendance ? 'Edit Attendance' : 'Create Attendance Record'}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedAttendance
                      ? 'Update attendance information'
                      : 'Add a new attendance record'}
                  </DialogDescription>
                </DialogHeader>
                <AttendanceForm
                  attendance={selectedAttendance}
                  employees={employees}
                  onSuccess={handleDialogClose}
                />
              </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the attendance
                    record
                    {attendanceToDelete &&
                      ` for ${attendanceToDelete.employee?.firstName} ${attendanceToDelete.employee?.lastName} on ${format(new Date(attendanceToDelete.date), 'MMM dd, yyyy')}`}
                    .
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setAttendanceToDelete(null)}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteConfirm}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

