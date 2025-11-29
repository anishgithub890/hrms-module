'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, UserCog, Shield } from 'lucide-react';
import { roleApi, RoleWithDetails } from '@/lib/api/role';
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
import { useAuth } from '@/hooks/use-auth';
import { RoleForm } from '@/components/users/role-form';
import { useRealtime } from '@/lib/contexts/realtime-context';

export default function RolesPage() {
  const { isCompanyAdmin, isSuperAdmin, user } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [roles, setRoles] = useState<RoleWithDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleWithDetails | null>(null);
  const [deleteRoleDialogOpen, setDeleteRoleDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<RoleWithDetails | null>(null);

  // Check if user can manage roles (Company Admin or Super Admin)
  const canManageRoles = isCompanyAdmin() || isSuperAdmin();

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await roleApi.getRoles();
      setRoles(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch roles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // Subscribe to real-time role updates (when backend implements webhooks)
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('role.created', (event) => {
      if (event.companyId === user?.companyId || isSuperAdmin()) {
        setRoles((prev) => {
          if (prev.find((r) => r.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New role created');
      }
    });

    const unsubscribeUpdated = subscribe('role.updated', (event) => {
      if (event.companyId === user?.companyId || isSuperAdmin()) {
        setRoles((prev) =>
          prev.map((r) => (r.id === event.entityId ? event.data : r))
        );
        if (selectedRole?.id === event.entityId) {
          setSelectedRole(event.data);
        }
      }
    });

    const unsubscribeDeleted = subscribe('role.deleted', (event) => {
      if (event.companyId === user?.companyId || isSuperAdmin()) {
        setRoles((prev) => prev.filter((r) => r.id !== event.entityId));
        if (selectedRole?.id === event.entityId) {
          setSelectedRole(null);
          setIsRoleDialogOpen(false);
        }
        toast.success('Role deleted');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, user?.companyId, selectedRole, isSuperAdmin]);

  const handleRoleEdit = (role: RoleWithDetails) => {
    setSelectedRole(role);
    setIsRoleDialogOpen(true);
  };

  const handleRoleCreate = () => {
    setSelectedRole(null);
    setIsRoleDialogOpen(true);
  };

  const handleRoleDialogClose = () => {
    setIsRoleDialogOpen(false);
    setSelectedRole(null);
    fetchRoles();
  };

  const handleRoleDeleteClick = (role: RoleWithDetails) => {
    if (role.isSystem) {
      toast.error('System roles cannot be deleted');
      return;
    }
    if (role._count?.users && role._count.users > 0) {
      toast.error('Cannot delete role with assigned users');
      return;
    }
    setRoleToDelete(role);
    setDeleteRoleDialogOpen(true);
  };

  const handleRoleDeleteConfirm = async () => {
    if (!roleToDelete) return;

    try {
      await roleApi.deleteRole(roleToDelete.id);
      toast.success('Role deleted successfully');
      setDeleteRoleDialogOpen(false);
      setRoleToDelete(null);
      fetchRoles();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete role');
    }
  };

  // Filter roles based on search
  const filteredRoles = roles.filter((role) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      role.name.toLowerCase().includes(searchLower) ||
      role.slug?.toLowerCase().includes(searchLower) ||
      role.description?.toLowerCase().includes(searchLower)
    );
  });

  // Roles columns
  const roleColumns = [
    {
      key: 'name',
      header: 'Role Name',
      render: (row: RoleWithDetails) => (
        <div>
          <div className="font-medium">{row.name}</div>
          {row.description && (
            <div className="text-sm text-muted-foreground">{row.description}</div>
          )}
        </div>
      ),
    },
    // {
    //   key: 'slug',
    //   header: 'Slug',
    //   render: (row: RoleWithDetails) => (
    //     <code className="text-xs bg-muted px-2 py-1 rounded">{row.slug}</code>
    //   ),
    // },
    {
      key: 'type',
      header: 'Type',
      render: (row: RoleWithDetails) => (
        <Badge variant={row.isSystem ? 'default' : 'secondary'}>
          {row.isSystem ? 'System' : 'Custom'}
        </Badge>
      ),
    },
    {
      key: 'users',
      header: 'Users',
      render: (row: RoleWithDetails) => row._count?.users || 0,
    },
    {
      key: 'permissions',
      header: 'Permissions',
      render: (row: RoleWithDetails) => row._count?.permissions || 0,
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <UserCog className="h-6 w-6 text-primary" />
                </div>
                Roles
              </h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground mt-1">Manage user roles and permissions</p>
          </div>
          {canManageRoles && (
            <Button onClick={handleRoleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Create Role
            </Button>
          )}
        </div>

        <DataTable
          data={filteredRoles}
          columns={roleColumns}
          loading={loading}
          onSearch={setSearch}
          searchPlaceholder="Search roles..."
          onEdit={canManageRoles ? handleRoleEdit : undefined}
          onDelete={canManageRoles ? (row: RoleWithDetails) => {
            if (!row.isSystem && (!row._count?.users || row._count.users === 0)) {
              handleRoleDeleteClick(row);
            }
          } : undefined}
        />

        {canManageRoles && (
          <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedRole ? 'Edit Role' : 'Create New Role'}
                </DialogTitle>
                <DialogDescription>
                  {selectedRole
                    ? 'Update role information and permissions'
                    : 'Create a new role with specific permissions'}
                </DialogDescription>
              </DialogHeader>
              <RoleForm role={selectedRole} onSuccess={handleRoleDialogClose} />
            </DialogContent>
          </Dialog>
        )}

        <AlertDialog open={deleteRoleDialogOpen} onOpenChange={setDeleteRoleDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Role</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete the role "{roleToDelete?.name}"?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRoleDeleteConfirm} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

