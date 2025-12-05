import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { PermissionService } from '../services/permission.service';
import { sendSuccess, sendError } from '../utils/response';
import prisma from '../config/database';

const permissionService = new PermissionService();

export class PermissionController {
  async getPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Super Admin sees all permissions
      if (req.user.isSuperAdmin) {
        const permissions = await permissionService.getPermissions();
        sendSuccess(res, permissions, 'Permissions retrieved successfully');
        return;
      }

      // Company Admin sees only permissions they have been assigned
      if (req.user.isCompanyAdmin) {
        const permissions = await permissionService.getCompanyAdminPermissions(
          req.user.id,
          req.user.companyId
        );
        sendSuccess(res, permissions, 'Permissions retrieved successfully');
        return;
      }

      // Regular users see permissions they have (through role or direct assignment)
      const userPermissions = await permissionService.getUserPermissions(
        req.user.id,
        req.user.companyId
      );
      sendSuccess(res, userPermissions, 'Permissions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getUserPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can view user permissions
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can view user permissions', 403);
      }

      // Verify the target user belongs to the same company (unless Super Admin)
      if (!req.user.isSuperAdmin) {
        const targetUser = await prisma.user.findFirst({
          where: {
            id: req.params.userId,
            companyId: req.user.companyId,
          },
        });

        if (!targetUser) {
          return sendError(res, 'User not found in your company', 404);
        }
      }

      const permissions = await permissionService.getUserPermissions(
        req.params.userId,
        req.user.companyId
      );
      sendSuccess(res, permissions, 'User permissions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getUserWithPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can view user permissions
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can view user permissions', 403);
      }

      const user = await permissionService.getUserWithPermissions(
        req.params.userId,
        req.user.companyId
      );
      sendSuccess(res, user, 'User with permissions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateUserPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can update user permissions
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can update user permissions', 403);
      }

      const { permissionIds } = req.body;

      if (!Array.isArray(permissionIds)) {
        return sendError(res, 'Permission IDs must be an array', 400);
      }

      // If Company Admin, verify they have all the permissions they're trying to assign
      if (req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        for (const permissionId of permissionIds) {
          const permission = await permissionService.getPermissions();
          const targetPermission = permission.find((p) => p.id === permissionId);
          
          if (targetPermission) {
            const hasPermission = await permissionService.companyAdminHasPermission(
              req.user.id,
              req.user.companyId,
              targetPermission.slug
            );

            if (!hasPermission) {
              return sendError(
                res,
                `You cannot assign permission "${targetPermission.name}" because you don't have it. Company Admins can only assign permissions they have been granted.`,
                403
              );
            }
          }
        }
      }

      const permissions = await permissionService.updateUserPermissions(
        req.params.userId,
        permissionIds,
        req.user.companyId,
        req.user.id // Audit trail: who assigned these permissions
      );
      sendSuccess(res, permissions, 'User permissions updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new permission (Super Admin only)
   */
  async createPermission(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      if (!req.user.isSuperAdmin) {
        return sendError(res, 'Only Super Admin can create permissions', 403);
      }

      const { name, slug, module, description } = req.body;

      if (!name || !slug || !module) {
        return sendError(res, 'Name, slug, and module are required', 400);
      }

      const permission = await permissionService.createPermission(
        name,
        slug,
        module,
        description
      );
      sendSuccess(res, permission, 'Permission created successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Company Admin permissions (Super Admin or the admin themselves)
   */
  async getCompanyAdminPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const adminId = req.params.adminId || req.user.id;
      const companyId = req.params.companyId || req.user.companyId;

      // Only Super Admin can view other admins' permissions, or admins can view their own
      if (!req.user.isSuperAdmin && adminId !== req.user.id) {
        return sendError(res, 'You can only view your own permissions', 403);
      }

      const permissions = await permissionService.getCompanyAdminPermissions(
        adminId,
        companyId
      );
      sendSuccess(res, permissions, 'Company admin permissions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Company Admin permissions (Super Admin only)
   */
  async updateCompanyAdminPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      if (!req.user.isSuperAdmin) {
        return sendError(res, 'Only Super Admin can update company admin permissions', 403);
      }

      const { permissionIds } = req.body;
      const adminId = req.params.adminId;
      const companyId = req.params.companyId || req.body.companyId;

      if (!Array.isArray(permissionIds)) {
        return sendError(res, 'Permission IDs must be an array', 400);
      }

      if (!adminId || !companyId) {
        return sendError(res, 'Admin ID and Company ID are required', 400);
      }

      const permissions = await permissionService.updateCompanyAdminPermissions(
        adminId,
        companyId,
        permissionIds,
        req.user.id // Audit trail: Super Admin who assigned
      );
      sendSuccess(res, permissions, 'Company admin permissions updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

