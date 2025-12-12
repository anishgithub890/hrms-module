'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Clock, Calendar } from 'lucide-react';
import { shiftsRostersApi } from '@/lib/api/shifts-rosters';
import { Shift, Roster } from '@/lib/types';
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
import { ShiftForm } from '@/components/hrms/shift-form';
import { RosterForm } from '@/components/hrms/roster-form';
import { usePermissionStore } from '@/lib/store/permission-store';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';

export default function ShiftsRostersPage() {
  const { subscribe, isConnected } = useRealtime();
  const { hasPermission, hasAnyPermission } = usePermissionStore();
  const [activeTab, setActiveTab] = useState<'shifts' | 'rosters'>('shifts');
  
  // Shifts state
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [shiftLoading, setShiftLoading] = useState(true);
  const [shiftPage, setShiftPage] = useState(1);
  const [shiftTotal, setShiftTotal] = useState(0);
  const [shiftSearch, setShiftSearch] = useState('');
  const [isShiftDialogOpen, setIsShiftDialogOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [shiftDeleteDialogOpen, setShiftDeleteDialogOpen] = useState(false);
  const [shiftToDelete, setShiftToDelete] = useState<{ id: string; name: string } | null>(null);

  // Rosters state
  const [rosters, setRosters] = useState<Roster[]>([]);
  const [rosterLoading, setRosterLoading] = useState(true);
  const [rosterPage, setRosterPage] = useState(1);
  const [rosterTotal, setRosterTotal] = useState(0);
  const [rosterSearch, setRosterSearch] = useState('');
  const [isRosterDialogOpen, setIsRosterDialogOpen] = useState(false);
  const [selectedRoster, setSelectedRoster] = useState<Roster | null>(null);
  const [rosterDeleteDialogOpen, setRosterDeleteDialogOpen] = useState(false);
  const [rosterToDelete, setRosterToDelete] = useState<{ id: string; name: string } | null>(null);

  const fetchShifts = useCallback(async () => {
    if (!hasAnyPermission(['hrms:time_tracking:view', 'hrms:time_tracking:read'])) {
      setShifts([]);
      setShiftTotal(0);
      setShiftLoading(false);
      return;
    }
    setShiftLoading(true);
    try {
      const response = await shiftsRostersApi.getShifts({
        page: shiftPage,
        limit: 10,
        search: shiftSearch || undefined,
      });
      setShifts(response.shifts || []);
      setShiftTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch shifts');
    } finally {
      setShiftLoading(false);
    }
  }, [shiftPage, shiftSearch, hasAnyPermission]);

  const fetchRosters = useCallback(async () => {
    if (!hasAnyPermission(['hrms:time_tracking:view', 'hrms:time_tracking:read'])) {
      setRosters([]);
      setRosterTotal(0);
      setRosterLoading(false);
      return;
    }
    setRosterLoading(true);
    try {
      const response = await shiftsRostersApi.getRosters({
        page: rosterPage,
        limit: 10,
        search: rosterSearch || undefined,
      });
      setRosters(response.rosters || []);
      setRosterTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch rosters');
    } finally {
      setRosterLoading(false);
    }
  }, [rosterPage, rosterSearch, hasAnyPermission]);

  useEffect(() => {
    if (activeTab === 'shifts') {
      fetchShifts();
    } else {
      fetchRosters();
    }
  }, [activeTab, fetchShifts, fetchRosters]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeShiftCreated = subscribe('shift.created', () => {
      if (activeTab === 'shifts') fetchShifts();
    });
    const unsubscribeShiftUpdated = subscribe('shift.updated', () => {
      if (activeTab === 'shifts') fetchShifts();
    });
    const unsubscribeShiftDeleted = subscribe('shift.deleted', () => {
      if (activeTab === 'shifts') fetchShifts();
    });

    const unsubscribeRosterCreated = subscribe('roster.created', () => {
      if (activeTab === 'rosters') fetchRosters();
    });
    const unsubscribeRosterUpdated = subscribe('roster.updated', () => {
      if (activeTab === 'rosters') fetchRosters();
    });
    const unsubscribeRosterDeleted = subscribe('roster.deleted', () => {
      if (activeTab === 'rosters') fetchRosters();
    });

    return () => {
      unsubscribeShiftCreated();
      unsubscribeShiftUpdated();
      unsubscribeShiftDeleted();
      unsubscribeRosterCreated();
      unsubscribeRosterUpdated();
      unsubscribeRosterDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchShifts, fetchRosters]);

  // Shift handlers
  const handleCreateShift = () => {
    setSelectedShift(null);
    setIsShiftDialogOpen(true);
  };

  const handleEditShift = (shift: Shift) => {
    setSelectedShift(shift);
    setIsShiftDialogOpen(true);
  };

  const handleDeleteShift = (shift: Shift) => {
    setShiftToDelete({
      id: shift.id,
      name: shift.name,
    });
    setShiftDeleteDialogOpen(true);
  };

  const confirmDeleteShift = async () => {
    if (!shiftToDelete) return;
    try {
      await shiftsRostersApi.deleteShift(shiftToDelete.id);
      toast.success('Shift deleted successfully');
      fetchShifts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete shift');
    } finally {
      setShiftDeleteDialogOpen(false);
      setShiftToDelete(null);
    }
  };

  // Roster handlers
  const handleCreateRoster = () => {
    setSelectedRoster(null);
    setIsRosterDialogOpen(true);
  };

  const handleEditRoster = (roster: Roster) => {
    setSelectedRoster(roster);
    setIsRosterDialogOpen(true);
  };

  const handleDeleteRoster = (roster: Roster) => {
    setRosterToDelete({
      id: roster.id,
      name: roster.name,
    });
    setRosterDeleteDialogOpen(true);
  };

  const confirmDeleteRoster = async () => {
    if (!rosterToDelete) return;
    try {
      await shiftsRostersApi.deleteRoster(rosterToDelete.id);
      toast.success('Roster deleted successfully');
      fetchRosters();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete roster');
    } finally {
      setRosterDeleteDialogOpen(false);
      setRosterToDelete(null);
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'HH:mm');
    } catch {
      return dateString;
    }
  };

  const shiftColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
    },
    {
      key: 'code',
      header: 'Code',
      accessor: 'code',
      render: (row: Shift) => row.code || '-',
    },
    {
      key: 'startTime',
      header: 'Start Time',
      accessor: 'startTime',
      render: (row: Shift) => formatTime(row.startTime),
    },
    {
      key: 'endTime',
      header: 'End Time',
      accessor: 'endTime',
      render: (row: Shift) => formatTime(row.endTime),
    },
    {
      key: 'breakDuration',
      header: 'Break (min)',
      accessor: 'breakDuration',
      render: (row: Shift) => row.breakDuration || 0,
    },
    {
      key: 'isNightShift',
      header: 'Night Shift',
      accessor: 'isNightShift',
      render: (row: Shift) => (
        <Badge variant={row.isNightShift ? 'default' : 'secondary'}>
          {row.isNightShift ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'isFlexible',
      header: 'Flexible',
      accessor: 'isFlexible',
      render: (row: Shift) => (
        <Badge variant={row.isFlexible ? 'default' : 'secondary'}>
          {row.isFlexible ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: Shift) => (
        <PermissionGuard requiredPermissions={['hrms:time_tracking:update', 'hrms:time_tracking:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:time_tracking:update']}>
                <DropdownMenuItem onClick={() => handleEditShift(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:time_tracking:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeleteShift(row)}
                  className="text-red-600"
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

  const rosterColumns = [
    {
      key: 'name',
      header: 'Name',
      accessor: 'name',
    },
    {
      key: 'periodStart',
      header: 'Period Start',
      accessor: 'periodStart',
      render: (row: Roster) => format(new Date(row.periodStart), 'MMM dd, yyyy'),
    },
    {
      key: 'periodEnd',
      header: 'Period End',
      accessor: 'periodEnd',
      render: (row: Roster) => format(new Date(row.periodEnd), 'MMM dd, yyyy'),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: 'status',
      render: (row: Roster) => {
        const status = row.status;
        const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
          draft: 'secondary',
          published: 'default',
          active: 'default',
          closed: 'outline',
        };
        return (
          <Badge variant={variants[status] || 'secondary'}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        );
      },
    },
    {
      key: 'department',
      header: 'Department',
      accessor: 'department',
      render: (row: Roster) => row.department?.name || '-',
    },
    {
      key: 'createdBy',
      header: 'Created By',
      accessor: 'createdBy',
      render: (row: Roster) =>
        row.createdBy ? `${row.createdBy.firstName} ${row.createdBy.lastName}` : '-',
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: 'actions',
      render: (row: Roster) => (
        <PermissionGuard requiredPermissions={['hrms:time_tracking:update', 'hrms:time_tracking:delete']}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <PermissionGuard requiredPermissions={['hrms:time_tracking:update']}>
                <DropdownMenuItem onClick={() => handleEditRoster(row)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={['hrms:time_tracking:delete']}>
                <DropdownMenuItem
                  onClick={() => handleDeleteRoster(row)}
                  className="text-red-600"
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
    <PermissionGuard requiredPermissions={['hrms:time_tracking:view', 'hrms:time_tracking:read']}>
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold">Shifts & Rosters</h1>
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-xs text-muted-foreground">
                    {isConnected ? 'Live' : 'Offline'}
                  </span>
                </div>
              </div>
              <p className="text-muted-foreground">Manage shift schedules and rosters</p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'shifts' | 'rosters')}>
            <TabsList>
              <TabsTrigger value="shifts">
                <Clock className="mr-2 h-4 w-4" />
                Shifts
              </TabsTrigger>
              <TabsTrigger value="rosters">
                <Calendar className="mr-2 h-4 w-4" />
                Rosters
              </TabsTrigger>
            </TabsList>

            <TabsContent value="shifts" className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 max-w-sm">
                  <Input
                    placeholder="Search shifts..."
                    value={shiftSearch}
                    onChange={(e) => {
                      setShiftSearch(e.target.value);
                      setShiftPage(1);
                    }}
                  />
                </div>
                {hasPermission('hrms:time_tracking:create') && (
                  <Button onClick={handleCreateShift}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Shift
                  </Button>
                )}
              </div>

              <DataTable
                columns={shiftColumns}
                data={shifts}
                loading={shiftLoading}
                pagination={{
                  page: shiftPage,
                  limit: 10,
                  total: shiftTotal,
                  totalPages: Math.ceil(shiftTotal / 10),
                  onPageChange: setShiftPage,
                }}
              />
            </TabsContent>

            <TabsContent value="rosters" className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 max-w-sm">
                  <Input
                    placeholder="Search rosters..."
                    value={rosterSearch}
                    onChange={(e) => {
                      setRosterSearch(e.target.value);
                      setRosterPage(1);
                    }}
                  />
                </div>
                {hasPermission('hrms:time_tracking:create') && (
                  <Button onClick={handleCreateRoster}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Roster
                  </Button>
                )}
              </div>

              <DataTable
                columns={rosterColumns}
                data={rosters}
                loading={rosterLoading}
                pagination={{
                  page: rosterPage,
                  limit: 10,
                  total: rosterTotal,
                  totalPages: Math.ceil(rosterTotal / 10),
                  onPageChange: setRosterPage,
                }}
              />
            </TabsContent>
          </Tabs>

          <ShiftForm
            shift={selectedShift}
            open={isShiftDialogOpen}
            onOpenChange={setIsShiftDialogOpen}
            onSuccess={fetchShifts}
          />

          <RosterForm
            roster={selectedRoster}
            open={isRosterDialogOpen}
            onOpenChange={setIsRosterDialogOpen}
            onSuccess={fetchRosters}
          />

          <AlertDialog open={shiftDeleteDialogOpen} onOpenChange={setShiftDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Shift</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete shift "{shiftToDelete?.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={confirmDeleteShift} className="bg-red-600 hover:bg-red-700">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={rosterDeleteDialogOpen} onOpenChange={setRosterDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Roster</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete roster "{rosterToDelete?.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={confirmDeleteRoster} className="bg-red-600 hover:bg-red-700">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </MainLayout>
    </PermissionGuard>
  );
}

