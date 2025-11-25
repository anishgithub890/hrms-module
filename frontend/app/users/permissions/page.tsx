'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Shield, ShieldCheck, Key } from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { permissionApi, Permission, UserWithPermissions } from '@/lib/api/permission';
import { User } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function PermissionsPage() {
  const { isCompanyAdmin, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserWithPermissions | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(new Set());
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [saving, setSaving] = useState(false);

  const canManagePermissions = isCompanyAdmin() || isSuperAdmin();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await authApi.getCompanyUsers({ page: 1, limit: 100 });
      setUsers(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchPermissions = async () => {
    setLoadingPermissions(true);
    try {
      const response = await permissionApi.getPermissions();
      setPermissions(response.data || []);
    } catch (error: any) {
      toast.error('Failed to load permissions');
      console.error('Failed to fetch permissions:', error);
    } finally {
      setLoadingPermissions(false);
    }
  };

  const handleManagePermissions = async (user: User) => {
    try {
      const response = await permissionApi.getUserWithPermissions(user.id);
      setSelectedUser(response.data!);
      // Combine role permissions and user permissions
      const allPermissionIds = new Set<string>();
      
      // Add role permissions
      if (response.data!.role?.permissions) {
        response.data!.role.permissions.forEach((rp) => {
          allPermissionIds.add(rp.permission.id);
        });
      }
      
      // Add user-specific permissions
      if (response.data!.userPermissions) {
        response.data!.userPermissions.forEach((up) => {
          allPermissionIds.add(up.permission.id);
        });
      }
      
      setUserPermissions(allPermissionIds);
      setIsDialogOpen(true);
      await fetchPermissions();
    } catch (error: any) {
      toast.error('Failed to load user permissions');
      console.error('Failed to fetch user permissions:', error);
    }
  };

  const handlePermissionToggle = (permissionId: string) => {
    const newSelected = new Set(userPermissions);
    if (newSelected.has(permissionId)) {
      newSelected.delete(permissionId);
    } else {
      newSelected.add(permissionId);
    }
    setUserPermissions(newSelected);
  };

  const handleSavePermissions = async () => {
    if (!selectedUser) return;

    setSaving(true);
    try {
      // Get only user-specific permissions (exclude role permissions)
      const rolePermissionIds = selectedUser.role?.permissions?.map((rp) => rp.permission.id) || [];
      const userSpecificPermissions = Array.from(userPermissions).filter(
        (pid) => !rolePermissionIds.includes(pid)
      );

      await permissionApi.updateUserPermissions(selectedUser.id, userSpecificPermissions);
      toast.success('User permissions updated successfully');
      setIsDialogOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update permissions');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (row: User) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-primary/10 text-primary">
              {row.firstName[0]}{row.lastName[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{row.firstName} {row.lastName}</div>
            <div className="text-sm text-muted-foreground">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row: User) => (
        <Badge variant={row.isCompanyAdmin || row.isSuperAdmin ? 'default' : 'secondary'}>
          {row.role?.name || 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: User) => (
        <Badge variant={row.isActive ? 'default' : 'secondary'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  // Filter users based on search
  const filteredUsers = users.filter((user) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      user.firstName.toLowerCase().includes(searchLower) ||
      user.lastName.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower)
    );
  });

  // Group permissions by module
  const permissionsByModule = permissions.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  // Get role permission IDs
  const rolePermissionIds = selectedUser?.role?.permissions?.map((rp) => rp.permission.id) || [];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Key className="h-6 w-6 text-primary" />
              </div>
              User Permissions
            </h1>
            <p className="text-muted-foreground mt-1">Manage permissions for company users</p>
          </div>
        </div>

        <DataTable
          data={filteredUsers}
          columns={columns}
          loading={loading}
          onSearch={setSearch}
          searchPlaceholder="Search users..."
          customActions={canManagePermissions ? (row: User) => (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleManagePermissions(row)}
            >
              <Shield className="h-4 w-4 mr-2" />
              Manage Permissions
            </Button>
          ) : undefined}
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Manage Permissions - {selectedUser?.firstName} {selectedUser?.lastName}
              </DialogTitle>
              <DialogDescription>
                Assign permissions to this user. Permissions from their role ({selectedUser?.role?.name}) are shown but cannot be removed here.
              </DialogDescription>
            </DialogHeader>
            
            {selectedUser && (
              <div className="space-y-4">
                <div className="p-3 bg-muted rounded-md">
                  <div className="text-sm font-medium mb-1">Role: {selectedUser.role?.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {selectedUser.role?.permissions?.length || 0} permissions from role
                  </div>
                </div>

                {loadingPermissions ? (
                  <p className="text-sm text-muted-foreground">Loading permissions...</p>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto border rounded-md p-4">
                    {Object.entries(permissionsByModule).map(([module, perms]) => (
                      <div key={module} className="space-y-2">
                        <h4 className="font-medium text-sm capitalize">{module} Permissions</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                          {perms.map((perm) => {
                            const isFromRole = rolePermissionIds.includes(perm.id);
                            const isSelected = userPermissions.has(perm.id);
                            
                            return (
                              <div key={perm.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`perm-${perm.id}`}
                                  checked={isSelected}
                                  onCheckedChange={() => !isFromRole && handlePermissionToggle(perm.id)}
                                  disabled={saving || isFromRole}
                                />
                                <label
                                  htmlFor={`perm-${perm.id}`}
                                  className={cn(
                                    "text-sm font-normal cursor-pointer",
                                    isFromRole && "text-muted-foreground"
                                  )}
                                >
                                  {perm.name}
                                  {isFromRole && (
                                    <span className="text-xs text-muted-foreground ml-1">(from role)</span>
                                  )}
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      setSelectedUser(null);
                    }}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSavePermissions} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Permissions'}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}

