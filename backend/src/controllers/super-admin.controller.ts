import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { SuperAdminService } from '../services/super-admin.service';

const superAdminService = new SuperAdminService();

export class SuperAdminController {
  // Get system-wide statistics
  async getSystemStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view system statistics', 403);
      }

      const stats = await superAdminService.getSystemStats();
      sendSuccess(res, stats, 'System statistics retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get all users across all companies
  async getAllUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view all users', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        companyId: req.query.companyId as string,
        isSuperAdmin: req.query.isSuperAdmin ? req.query.isSuperAdmin === 'true' : undefined,
        isCompanyAdmin: req.query.isCompanyAdmin ? req.query.isCompanyAdmin === 'true' : undefined,
      };

      const { users, total } = await superAdminService.getAllUsers(pagination, filters);
      sendPaginated(res, users, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Users retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get user by ID
  async getUserById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view user details', 403);
      }

      const user = await superAdminService.getUserById(req.params.id);
      sendSuccess(res, user, 'User retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Create user for any company
  async createUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can create users', 403);
      }

      const user = await superAdminService.createUser(req.body);
      sendSuccess(res, user, 'User created successfully');
    } catch (error) {
      next(error);
    }
  }

  // Update user
  async updateUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can update users', 403);
      }

      const user = await superAdminService.updateUser(req.params.id, req.body);
      sendSuccess(res, user, 'User updated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Delete user
  async deleteUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can delete users', 403);
      }

      const result = await superAdminService.deleteUser(req.params.id);
      sendSuccess(res, result, 'User deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get all roles across all companies
  async getAllRoles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view all roles', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        companyId: req.query.companyId as string,
      };

      const { roles, total } = await superAdminService.getAllRoles(pagination, filters);
      sendPaginated(res, roles, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Roles retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get all permissions
  async getAllPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view all permissions', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        module: req.query.module as string,
      };

      const { permissions, total } = await superAdminService.getAllPermissions(pagination, filters);
      sendPaginated(res, permissions, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Permissions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get roles for a specific company
  async getCompanyRoles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view company roles', 403);
      }

      const { companyId } = req.query;
      if (!companyId || typeof companyId !== 'string') {
        return sendError(res, 'Company ID is required', 400);
      }

      const roles = await superAdminService.getCompanyRoles(companyId);
      sendSuccess(res, roles, 'Company roles retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

