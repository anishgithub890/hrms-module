'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, CheckCircle, XCircle, X, Calendar, Edit, Clock, Ban, CheckCircle2 } from 'lucide-react';
import { hrmsApi } from '@/lib/api/hrms';
import { LeaveRequest, Employee } from '@/lib/types';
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
import { LeaveRequestForm } from '@/components/hrms/leave-request-form';
import { useAuth } from '@/hooks/use-auth';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function LeaveRequestsPage() {
  const { user, isCompanyAdmin, isSuperAdmin } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLeaveRequest, setSelectedLeaveRequest] = useState<LeaveRequest | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [leaveRequestToDelete, setLeaveRequestToDelete] = useState<LeaveRequest | null>(null);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [statusUpdateDialogOpen, setStatusUpdateDialogOpen] = useState(false);
  const [actionLeaveRequest, setActionLeaveRequest] = useState<LeaveRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [newStatus, setNewStatus] = useState<'pending' | 'approved' | 'rejected' | 'cancelled'>('pending');
  const [filterEmployeeId, setFilterEmployeeId] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');

  const canManageLeaveRequests = isCompanyAdmin() || isSuperAdmin();
  const canApproveReject = canManageLeaveRequests;

  const fetchLeaveRequests = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
        search,
      };
      if (filterEmployeeId) params.employeeId = filterEmployeeId;
      if (filterStatus) params.status = filterStatus;
      if (filterType) params.type = filterType;

      const response = await hrmsApi.getLeaveRequests(params);
      setLeaveRequests(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch leave requests');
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
      // but can still use leave requests page with hrms:leave:read
      if (error.response?.status === 403) {
        console.warn('No permission to fetch employees list. Employee filter will be disabled.');
        setEmployees([]); // Set empty array so filter dropdown is disabled
      } else {
        console.error('Failed to fetch employees:', error);
      }
    }
  };

  useEffect(() => {
    fetchLeaveRequests();
  }, [page, search, filterEmployeeId, filterStatus, filterType]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Subscribe to real-time leave request updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('leave_request.created', (event) => {
      if (event.companyId === user?.companyId) {
        setLeaveRequests((prev) => {
          if (prev.find((lr) => lr.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New leave request created');
      }
    });

    const unsubscribeUpdated = subscribe('leave_request.updated', (event) => {
      if (event.companyId === user?.companyId) {
        setLeaveRequests((prev) =>
          prev.map((lr) => (lr.id === event.entityId ? event.data : lr))
        );
        if (selectedLeaveRequest?.id === event.entityId) {
          setSelectedLeaveRequest(event.data);
        }
      }
    });

    const unsubscribeApproved = subscribe('leave_request.approved', (event) => {
      if (event.companyId === user?.companyId) {
        setLeaveRequests((prev) =>
          prev.map((lr) => (lr.id === event.entityId ? event.data : lr))
        );
        toast.success('Leave request approved');
      }
    });

    const unsubscribeRejected = subscribe('leave_request.rejected', (event) => {
      if (event.companyId === user?.companyId) {
        setLeaveRequests((prev) =>
          prev.map((lr) => (lr.id === event.entityId ? event.data : lr))
        );
        toast.success('Leave request rejected');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeApproved();
      unsubscribeRejected();
    };
  }, [isConnected, subscribe, user?.companyId, selectedLeaveRequest]);

  const handleDeleteClick = (leaveRequest: LeaveRequest) => {
    if (!canManageLeaveRequests) {
      toast.error('You do not have permission to delete leave requests');
      return;
    }
    setLeaveRequestToDelete(leaveRequest);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!leaveRequestToDelete) return;

    try {
      await hrmsApi.deleteLeaveRequest(leaveRequestToDelete.id);
      toast.success('Leave request deleted successfully');
      setDeleteDialogOpen(false);
      setLeaveRequestToDelete(null);
      fetchLeaveRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete leave request');
    }
  };

  const handleEdit = (leaveRequest: LeaveRequest) => {
    if (!canManageLeaveRequests && leaveRequest.status !== 'pending') {
      toast.error('Only pending leave requests can be edited');
      return;
    }
    if (leaveRequest.employeeId && !canManageLeaveRequests) {
      const employee = employees.find(emp => emp.userId === user?.id);
      if (employee && leaveRequest.employeeId !== employee.id) {
        toast.error('You can only edit your own leave requests');
        return;
      }
    }
    setSelectedLeaveRequest(leaveRequest);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedLeaveRequest(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedLeaveRequest(null);
    fetchLeaveRequests();
  };

  const handleApproveClick = (leaveRequest: LeaveRequest) => {
    setActionLeaveRequest(leaveRequest);
    setApproveDialogOpen(true);
  };

  const handleApproveConfirm = async () => {
    if (!actionLeaveRequest) return;

    try {
      await hrmsApi.approveLeaveRequest(actionLeaveRequest.id);
      toast.success('Leave request approved successfully');
      setApproveDialogOpen(false);
      setActionLeaveRequest(null);
      fetchLeaveRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve leave request');
    }
  };

  const handleRejectClick = (leaveRequest: LeaveRequest) => {
    setActionLeaveRequest(leaveRequest);
    setRejectionReason('');
    setRejectDialogOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!actionLeaveRequest) return;

    try {
      await hrmsApi.rejectLeaveRequest(actionLeaveRequest.id, rejectionReason);
      toast.success('Leave request rejected successfully');
      setRejectDialogOpen(false);
      setActionLeaveRequest(null);
      setRejectionReason('');
      fetchLeaveRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject leave request');
    }
  };

  const handleCancelClick = (leaveRequest: LeaveRequest) => {
    setActionLeaveRequest(leaveRequest);
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!actionLeaveRequest) return;

    try {
      await hrmsApi.cancelLeaveRequest(actionLeaveRequest.id);
      toast.success('Leave request cancelled successfully');
      setCancelDialogOpen(false);
      setActionLeaveRequest(null);
      fetchLeaveRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel leave request');
    }
  };

  const handleStatusUpdateClick = (leaveRequest: LeaveRequest) => {
    setActionLeaveRequest(leaveRequest);
    // Set initial status to current status so it shows in the dropdown
    setNewStatus(leaveRequest.status as any);
    setRejectionReason('');
    setStatusUpdateDialogOpen(true);
  };

  const handleStatusUpdateConfirm = async () => {
    if (!actionLeaveRequest) return;

    try {
      await hrmsApi.updateLeaveRequestStatus(
        actionLeaveRequest.id,
        newStatus,
        newStatus === 'rejected' ? rejectionReason : undefined
      );
      toast.success(`Leave request status updated to ${newStatus} successfully`);
      setStatusUpdateDialogOpen(false);
      setActionLeaveRequest(null);
      setRejectionReason('');
      fetchLeaveRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update leave request status');
    }
  };

  const getAvailableStatuses = (currentStatus: string): string[] => {
    const statusTransitions: Record<string, string[]> = {
      pending: ['approved', 'rejected', 'cancelled'],
      approved: ['cancelled'],
      rejected: [],
      cancelled: [],
    };
    return statusTransitions[currentStatus] || [];
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive',
      cancelled: 'outline',
    };
    return (
      <Badge variant={variants[status] || 'secondary'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      annual: 'Annual Leave',
      medical_cert: 'Medical Leave (Cert)',
      medical_non_cert: 'Medical Leave (Non Cert)',
      comp_off: 'Comp Off',
      sick: 'Sick Leave',
      casual: 'Casual Leave',
      maternity: 'Maternity Leave',
      paternity: 'Paternity Leave',
      unpaid: 'Unpaid Leave',
    };
    return labels[type] || type;
  };

  const columns = [
    {
      key: 'employee',
      header: 'Employee',
      render: (row: LeaveRequest) =>
        row.employee
          ? `${row.employee.firstName} ${row.employee.lastName} (${row.employee.employeeId})`
          : 'N/A',
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: LeaveRequest) => getTypeLabel(row.type),
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (row: LeaveRequest) =>
        `${format(new Date(row.startDate), 'MMM dd, yyyy')} - ${format(new Date(row.endDate), 'MMM dd, yyyy')}`,
    },
    {
      key: 'days',
      header: 'Days',
      render: (row: LeaveRequest) => `${row.days} day${row.days !== 1 ? 's' : ''}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: LeaveRequest) => (
        <div className="flex items-center gap-2">
          {getStatusBadge(row.status)}
          {canApproveReject && getAvailableStatuses(row.status).length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleStatusUpdateClick(row)}
              className="h-7 w-7 p-0 hover:bg-muted"
              title="Change status"
            >
              <Edit className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
            </Button>
          )}
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (row: LeaveRequest) => row.reason || '-',
    },
  ];

  return (
    <PermissionGuard requiredPermissions={['hrms:leave:view', 'hrms:leave:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">Leave Requests</h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground">Manage employee leave requests</p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Request Leave
          </Button>
        </div>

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
            <Label htmlFor="filterStatus">Status</Label>
            <Select value={filterStatus || 'all'} onValueChange={(value) => setFilterStatus(value === 'all' ? '' : value)}>
              <SelectTrigger id="filterStatus">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="filterType">Type</Label>
            <Select value={filterType || 'all'} onValueChange={(value) => setFilterType(value === 'all' ? '' : value)}>
              <SelectTrigger id="filterType">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="annual">Annual Leave</SelectItem>
                <SelectItem value="medical_cert">Medical Leave (Cert)</SelectItem>
                <SelectItem value="medical_non_cert">Medical Leave (Non Cert)</SelectItem>
                <SelectItem value="comp_off">Comp Off</SelectItem>
                <SelectItem value="sick">Sick Leave</SelectItem>
                <SelectItem value="casual">Casual Leave</SelectItem>
                <SelectItem value="maternity">Maternity Leave</SelectItem>
                <SelectItem value="paternity">Paternity Leave</SelectItem>
                <SelectItem value="unpaid">Unpaid Leave</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() => {
                setFilterEmployeeId('');
                setFilterStatus('');
                setFilterType('');
                setSearch('');
              }}
              className="w-full"
            >
              Clear Filters
            </Button>
          </div>
        </div>

        <DataTable
          data={leaveRequests}
          columns={columns}
          loading={loading}
          onEdit={handleEdit}
          onDelete={canManageLeaveRequests ? handleDeleteClick : undefined}
          onSearch={setSearch}
          searchPlaceholder="Search leave requests..."
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedLeaveRequest ? 'Edit Leave Request' : 'Create Leave Request'}
              </DialogTitle>
              <DialogDescription>
                {selectedLeaveRequest
                  ? 'Update leave request information'
                  : 'Submit a new leave request'}
              </DialogDescription>
            </DialogHeader>
            <LeaveRequestForm
              leaveRequest={selectedLeaveRequest}
              employees={employees}
              onSuccess={handleDialogClose}
              canManageAll={canManageLeaveRequests}
            />
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the leave request
                {leaveRequestToDelete &&
                  ` for ${leaveRequestToDelete.employee?.firstName} ${leaveRequestToDelete.employee?.lastName}`}
                .
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setLeaveRequestToDelete(null)}>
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

        <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Approve Leave Request?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to approve this leave request?
                {actionLeaveRequest &&
                  ` ${actionLeaveRequest.employee?.firstName} ${actionLeaveRequest.employee?.lastName} - ${actionLeaveRequest.days} day(s)`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setActionLeaveRequest(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleApproveConfirm} className="bg-green-600 hover:bg-green-700">
                Approve
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reject Leave Request?</AlertDialogTitle>
              <AlertDialogDescription>
                Please provide a reason for rejecting this leave request.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="rejectionReason">Rejection Reason</Label>
                <Textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={3}
                />
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => {
                setActionLeaveRequest(null);
                setRejectionReason('');
              }}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleRejectConfirm}
                className="bg-red-600 hover:bg-red-700"
                disabled={!rejectionReason.trim()}
              >
                Reject
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Leave Request?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel this leave request? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setActionLeaveRequest(null)}>
                No, Keep It
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleCancelConfirm}
                className="bg-orange-600 hover:bg-orange-700"
              >
                Yes, Cancel Request
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={statusUpdateDialogOpen} onOpenChange={setStatusUpdateDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Edit className="h-5 w-5" />
                Update Leave Request Status
              </DialogTitle>
              <DialogDescription>
                Change the status of this leave request
                {actionLeaveRequest &&
                  ` for ${actionLeaveRequest.employee?.firstName} ${actionLeaveRequest.employee?.lastName}`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {actionLeaveRequest && (
                <div className="rounded-lg border bg-muted/50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Current Status</p>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(actionLeaveRequest.status)}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Leave Type</p>
                      <p className="text-sm font-medium">{getTypeLabel(actionLeaveRequest.type)}</p>
                    </div>
                  </div>
                </div>
              )}
              <div className="space-y-3">
                <Label htmlFor="newStatus" className="text-base font-medium">
                  New Status <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={newStatus}
                  onValueChange={(value) => {
                    // Don't allow selecting the current status
                    if (actionLeaveRequest && value !== actionLeaveRequest.status) {
                      setNewStatus(value as any);
                    }
                  }}
                >
                  <SelectTrigger id="newStatus" className="w-full">
                    <SelectValue placeholder="Select status">
                      {actionLeaveRequest && (
                        <span className="flex items-center">
                          {newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}
                          {newStatus === actionLeaveRequest.status && ' (Current)'}
                        </span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {actionLeaveRequest && (
                      <>
                        {/* Show current status first (disabled) */}
                        <SelectItem value={actionLeaveRequest.status} disabled className="opacity-60">
                          <div className="flex items-center">
                            {(() => {
                              const statusIcons: Record<string, React.ReactNode> = {
                                pending: <Clock className="h-4 w-4 mr-2 text-yellow-600" />,
                                approved: <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />,
                                rejected: <XCircle className="h-4 w-4 mr-2 text-red-600" />,
                                cancelled: <Ban className="h-4 w-4 mr-2 text-gray-600" />,
                              };
                              return statusIcons[actionLeaveRequest.status];
                            })()}
                            <span>
                              {actionLeaveRequest.status.charAt(0).toUpperCase() + actionLeaveRequest.status.slice(1)} (Current)
                            </span>
                          </div>
                        </SelectItem>
                        {getAvailableStatuses(actionLeaveRequest.status).length > 0 && (
                          <>
                            <div className="h-px bg-border my-1" />
                            {getAvailableStatuses(actionLeaveRequest.status).map((status) => {
                              const statusIcons: Record<string, React.ReactNode> = {
                                pending: <Clock className="h-4 w-4 mr-2 text-yellow-600" />,
                                approved: <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />,
                                rejected: <XCircle className="h-4 w-4 mr-2 text-red-600" />,
                                cancelled: <Ban className="h-4 w-4 mr-2 text-gray-600" />,
                              };
                              return (
                                <SelectItem key={status} value={status} className="cursor-pointer">
                                  <div className="flex items-center">
                                    {statusIcons[status]}
                                    <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                                  </div>
                                </SelectItem>
                              );
                            })}
                          </>
                        )}
                        {getAvailableStatuses(actionLeaveRequest.status).length === 0 && (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">
                            No status changes available
                          </div>
                        )}
                      </>
                    )}
                  </SelectContent>
                </Select>
                {actionLeaveRequest && getAvailableStatuses(actionLeaveRequest.status).length === 0 && (
                  <p className="text-sm text-muted-foreground mt-2">
                    This leave request cannot be changed from{' '}
                    <span className="font-medium">{actionLeaveRequest.status}</span> status.
                  </p>
                )}
              </div>
              {newStatus === 'rejected' && (
                <div className="space-y-3">
                  <Label htmlFor="rejectionReasonStatus" className="text-base font-medium">
                    Rejection Reason <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="rejectionReasonStatus"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason for rejection..."
                    rows={4}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    Please provide a clear reason for rejecting this leave request.
                  </p>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  setStatusUpdateDialogOpen(false);
                  setActionLeaveRequest(null);
                  setRejectionReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleStatusUpdateConfirm}
                disabled={
                  !actionLeaveRequest ||
                  getAvailableStatuses(actionLeaveRequest.status).length === 0 ||
                  (newStatus === 'rejected' && !rejectionReason.trim()) ||
                  newStatus === actionLeaveRequest.status
                }
                className="min-w-[120px]"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Update Status
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

