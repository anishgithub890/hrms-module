'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { roleApi, Permission, RoleWithDetails } from '@/lib/api/role';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import toast from 'react-hot-toast';

const roleSchema = z.object({
  name: z.string().min(2, 'Role name is required'),
  description: z.string().optional().or(z.literal('')),
  permissionIds: z.array(z.string()).optional(),
});

type RoleFormData = z.infer<typeof roleSchema>;

interface RoleFormProps {
  role?: RoleWithDetails | null;
  onSuccess: () => void;
}

export function RoleForm({ role, onSuccess }: RoleFormProps) {
  const [loading, setLoading] = useState(false);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: role?.name || '',
      description: role?.description || '',
      permissionIds: [],
    },
  });

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const response = await roleApi.getPermissions();
        setPermissions(response.data || []);
      } catch (error: any) {
        toast.error('Failed to load permissions');
        console.error('Failed to fetch permissions:', error);
      } finally {
        setLoadingPermissions(false);
      }
    };

    fetchPermissions();
  }, []);

  useEffect(() => {
    if (role?.permissions) {
      const permissionIds = role.permissions.map((p) => p.permission.id);
      setSelectedPermissions(new Set(permissionIds));
      setValue('permissionIds', permissionIds);
    }
  }, [role, setValue]);

  const handlePermissionToggle = (permissionId: string) => {
    const newSelected = new Set(selectedPermissions);
    if (newSelected.has(permissionId)) {
      newSelected.delete(permissionId);
    } else {
      newSelected.add(permissionId);
    }
    setSelectedPermissions(newSelected);
    setValue('permissionIds', Array.from(newSelected));
  };

  const onSubmit = async (data: RoleFormData) => {
    setLoading(true);
    try {
      // Clean up empty strings to undefined for optional fields
      const cleanData = {
        ...data,
        description: data.description === '' ? undefined : data.description,
        permissionIds: data.permissionIds && data.permissionIds.length > 0 ? data.permissionIds : undefined,
      };

      // Backend will auto-generate slug from name
      if (role) {
        await roleApi.updateRole(role.id, cleanData);
        toast.success('Role updated successfully');
      } else {
        await roleApi.createRole(cleanData);
        toast.success('Role created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save role');
    } finally {
      setLoading(false);
    }
  };

  // Group permissions by module
  const permissionsByModule = permissions.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Role Name *</Label>
        <Input
          id="name"
          placeholder="e.g., Manager, Employee"
          {...register('name')}
          disabled={loading}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
        <p className="text-xs text-muted-foreground">
          A unique slug will be automatically generated from the role name
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Role description..."
          {...register('description')}
          disabled={loading}
          rows={3}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-4">
        <Label>Permissions</Label>
        {loadingPermissions ? (
          <p className="text-sm text-muted-foreground">Loading permissions...</p>
        ) : (
          <div className="space-y-4 max-h-[400px] overflow-y-auto border rounded-md p-4">
            {Object.entries(permissionsByModule).map(([module, perms]) => (
              <div key={module} className="space-y-2">
                <h4 className="font-medium text-sm capitalize">{module} Permissions</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                  {perms.map((perm) => (
                    <div key={perm.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`perm-${perm.id}`}
                        checked={selectedPermissions.has(perm.id)}
                        onCheckedChange={() => handlePermissionToggle(perm.id)}
                        disabled={loading}
                      />
                      <label
                        htmlFor={`perm-${perm.id}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {perm.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onSuccess}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : role ? 'Update Role' : 'Create Role'}
        </Button>
      </div>
    </form>
  );
}

