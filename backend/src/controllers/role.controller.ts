import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { RoleService } from '../services/role.service';
import { sendSuccess, sendError } from '../utils/response';

const roleService = new RoleService();

export class RoleController {
  async getRoles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const roles = await roleService.getRoles(req.user.companyId);
      sendSuccess(res, roles, 'Roles retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getRoleById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const role = await roleService.getRoleById(req.params.id, req.user.companyId);
      sendSuccess(res, role, 'Role retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async createRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can create roles
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can create roles', 403);
      }

      const role = await roleService.createRole(req.body, req.user.companyId);
      sendSuccess(res, role, 'Role created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can update roles
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can update roles', 403);
      }

      const role = await roleService.updateRole(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, role, 'Role updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can delete roles
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can delete roles', 403);
      }

      await roleService.deleteRole(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Role deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const permissions = await roleService.getPermissions();
      sendSuccess(res, permissions, 'Permissions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

