import { create } from 'zustand';
import { Permission } from '../api/permission';
import { permissionApi } from '../api/permission';
import { useAuthStore } from './auth-store';

interface PermissionState {
  permissions: Permission[];
  isLoading: boolean;
  error: string | null;
  fetchPermissions: () => Promise<void>;
  hasPermission: (permissionSlug: string) => boolean;
  hasAnyPermission: (permissionSlugs: string[]) => boolean;
  hasModuleAccess: (module: string) => boolean;
  clearPermissions: () => void;
}

export const usePermissionStore = create<PermissionState>((set, get) => {
  return {
    permissions: [],
    isLoading: false,
    error: null,

    fetchPermissions: async () => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ permissions: [], isLoading: false });
        return;
      }

      set({ isLoading: true, error: null });
      try {
        const response = await permissionApi.getPermissions();
        if (response.success && response.data) {
          set({ permissions: response.data, isLoading: false });
        } else {
          set({ error: response.message || 'Failed to fetch permissions', isLoading: false });
        }
      } catch (error: any) {
        set({ 
          error: error.response?.data?.message || 'Failed to fetch permissions', 
          isLoading: false 
        });
      }
    },

    hasPermission: (permissionSlug: string) => {
      const { user } = useAuthStore.getState();
      const { permissions } = get();

      // Super Admin has all permissions
      if (user?.isSuperAdmin) {
        return true;
      }

      // Check if user has the permission
      return permissions.some((p) => p.slug === permissionSlug);
    },

    hasAnyPermission: (permissionSlugs: string[]) => {
      const { user } = useAuthStore.getState();
      const { permissions } = get();

      // Super Admin has all permissions
      if (user?.isSuperAdmin) {
        return true;
      }

      // Check if user has any of the permissions
      return permissionSlugs.some((slug) => 
        permissions.some((p) => p.slug === slug)
      );
    },

    hasModuleAccess: (module: string) => {
      const { user } = useAuthStore.getState();
      const { permissions } = get();

      // Super Admin has access to all modules
      if (user?.isSuperAdmin) {
        return true;
      }

      // Check if user has any permission in this module
      return permissions.some((p) => p.module === module);
    },

    clearPermissions: () => {
      set({ permissions: [], isLoading: false, error: null });
    },
  };
});

