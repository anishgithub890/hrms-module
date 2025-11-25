'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, User as UserIcon, Shield, ShieldCheck, UserCog } from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { roleApi, RoleWithDetails } from '@/lib/api/role';
import { User, Role } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { UserForm } from '@/components/users/user-form';
import { RoleForm } from '@/components/users/role-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function UsersPage() {
  const searchParams = useSearchParams();
  const { user: currentUser, isCompanyAdmin, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'users');
  
  // Roles state
  const [roles, setRoles] = useState<RoleWithDetails[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleWithDetails | null>(null);
  const [deleteRoleDialogOpen, setDeleteRoleDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<RoleWithDetails | null>(null);

  // Check if user can manage users (Company Admin or Super Admin)
  const canManageUsers = isCompanyAdmin() || isSuperAdmin();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await authApi.getCompanyUsers({
        page,
        limit: 10,
      });
      setUsers(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page]);

  const handleDeleteClick = (user: User) => {
    if (user.id === currentUser?.id) {
      toast.error('You cannot delete your own account');
      return;
    }
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;

    try {
      // TODO: Implement delete user API
      toast.error('Delete user functionality not yet implemented');
      setDeleteDialogOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedUser(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedUser(null);
    fetchUsers();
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
        <div className="flex items-center gap-2">
          {row.isSuperAdmin && (
            <ShieldCheck className="h-4 w-4 text-purple-500" />
          )}
          {row.isCompanyAdmin && !row.isSuperAdmin && (
            <Shield className="h-4 w-4 text-blue-500" />
          )}
          <Badge variant={row.isActive ? 'default' : 'secondary'}>
            {row.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row: User) => row.phone || '-',
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: User) => {
        if (!row.createdAt) return '-';
        try {
          const date = new Date(row.createdAt);
          if (isNaN(date.getTime())) return '-';
          return format(date, 'MMM dd, yyyy');
        } catch {
          return '-';
        }
      },
    },
  ];

  // Roles management functions
  const fetchRoles = async () => {
    setLoadingRoles(true);
    try {
      const response = await roleApi.getRoles();
      setRoles(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch roles');
    } finally {
      setLoadingRoles(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'roles') {
      fetchRoles();
    }
  }, [activeTab]);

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
    {
      key: 'slug',
      header: 'Slug',
      render: (row: RoleWithDetails) => (
        <code className="text-xs bg-muted px-2 py-1 rounded">{row.slug}</code>
      ),
    },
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
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <UserIcon className="h-6 w-6 text-primary" />
              </div>
              Users
            </h1>
            <p className="text-muted-foreground mt-1">Manage company users and roles</p>
          </div>
          {canManageUsers && activeTab === 'users' && (
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Create User
            </Button>
          )}
          {canManageUsers && activeTab === 'roles' && (
            <Button onClick={handleRoleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Create Role
            </Button>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <UserIcon className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex items-center gap-2">
              <UserCog className="h-4 w-4" />
              Roles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <UserIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold wrap-break-word leading-tight">{total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold wrap-break-word leading-tight">
                {users.filter((u) => u.isActive).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Company Admins</CardTitle>
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold wrap-break-word leading-tight">
                {users.filter((u) => u.isCompanyAdmin).length}
              </div>
            </CardContent>
          </Card>
        </div>

            <DataTable
              data={filteredUsers}
              columns={columns}
              loading={loading}
              onSearch={setSearch}
              searchPlaceholder="Search users..."
              onEdit={canManageUsers ? handleEdit : undefined}
              onDelete={canManageUsers ? handleDeleteClick : undefined}
              pagination={{
                page,
                total,
                limit: 10,
                totalPages: Math.ceil(total / 10),
                onPageChange: setPage,
              }}
            />
          </TabsContent>

          <TabsContent value="roles" className="space-y-4">
            <DataTable
              data={roles}
              columns={roleColumns}
              loading={loadingRoles}
              onSearch={setSearch}
              searchPlaceholder="Search roles..."
              onEdit={canManageUsers ? handleRoleEdit : undefined}
              onDelete={canManageUsers ? (row: RoleWithDetails) => {
                if (!row.isSystem && (!row._count?.users || row._count.users === 0)) {
                  handleRoleDeleteClick(row);
                }
              } : undefined}
            />
          </TabsContent>
        </Tabs>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete User</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete {userToDelete?.firstName} {userToDelete?.lastName}?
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

        {canManageUsers && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedUser ? 'Edit User' : 'Create New User'}
                </DialogTitle>
                <DialogDescription>
                  {selectedUser
                    ? 'Update user information'
                    : 'Add a new user to your company'}
                </DialogDescription>
              </DialogHeader>
              <UserForm user={selectedUser} onSuccess={handleDialogClose} />
            </DialogContent>
          </Dialog>
        )}

        {canManageUsers && (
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

