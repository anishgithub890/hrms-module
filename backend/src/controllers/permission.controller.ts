import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { PermissionService } from '../services/permission.service';
import { sendSuccess, sendError } from '../utils/response';

const permissionService = new PermissionService();

export class PermissionController {
  async getPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const permissions = await permissionService.getPermissions();
      sendSuccess(res, permissions, 'Permissions retrieved successfully');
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

      const permissions = await permissionService.updateUserPermissions(
        req.params.userId,
        permissionIds,
        req.user.companyId
      );
      sendSuccess(res, permissions, 'User permissions updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

