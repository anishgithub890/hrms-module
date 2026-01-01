import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { SuperAdminService } from '../services/super-admin.service';
import { SettingsService } from '../services/settings.service';

const superAdminService = new SuperAdminService();
const settingsService = new SettingsService();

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

  // Get all audit logs across all companies (Super Admin only)
  async getAllAuditLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view all audit logs', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        entityType: req.query.entityType as string,
        userId: req.query.userId as string,
        companyId: req.query.companyId as string,
        action: req.query.action as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      };

      const { logs, total } = await superAdminService.getAllAuditLogs(pagination, filters);
      sendPaginated(res, logs, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Audit logs retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get companies with license information (Super Admin only)
  async getCompaniesWithLicenses(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view license information', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        subscriptionPlan: req.query.subscriptionPlan as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        licenseExpired: req.query.licenseExpired ? req.query.licenseExpired === 'true' : undefined,
      };

      const { companies, total } = await superAdminService.getCompaniesWithLicenses(pagination, filters);
      sendPaginated(res, companies, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Companies with licenses retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get login/logout history (Super Admin only)
  async getLoginHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view login history', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        companyId: req.query.companyId as string,
        userId: req.query.userId as string,
        deviceType: req.query.deviceType as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      };

      const { sessions, total } = await superAdminService.getLoginHistory(pagination, filters);
      sendPaginated(res, sessions, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Login history retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get login analytics (Super Admin only)
  async getLoginAnalytics(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view login analytics', 403);
      }

      const filters = {
        companyId: req.query.companyId as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      };

      const analytics = await superAdminService.getLoginAnalytics(filters);
      sendSuccess(res, analytics, 'Login analytics retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

export class SettingsController {
  // Get system settings
  async getSystemSettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view system settings', 403);
      }

      const settings = await settingsService.getSystemSettings();
      sendSuccess(res, settings, 'System settings retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get system health
  async getSystemHealth(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view system health', 403);
      }

      const health = await settingsService.getSystemHealth();
      sendSuccess(res, health, 'System health retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get system logs summary
  async getSystemLogsSummary(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view system logs', 403);
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const logs = await settingsService.getSystemLogsSummary(limit);
      sendSuccess(res, logs, 'System logs retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get database statistics
  async getDatabaseStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view database statistics', 403);
      }

      const stats = await settingsService.getDatabaseStats();
      sendSuccess(res, stats, 'Database statistics retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

export class CurrencyExchangeRateController {
  // Get all exchange rates (Super Admin only)
  async getAllExchangeRates(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view all exchange rates', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        fromCurrency: req.query.fromCurrency as string,
        toCurrency: req.query.toCurrency as string,
        companyId: req.query.companyId as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
      };

      const { rates, total } = await superAdminService.getAllExchangeRates(pagination, filters);
      sendPaginated(res, rates, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Exchange rates retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get exchange rate by ID (Super Admin only)
  async getExchangeRateById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view exchange rate details', 403);
      }

      const rate = await superAdminService.getExchangeRateById(req.params.id);
      sendSuccess(res, rate, 'Exchange rate retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Create exchange rate (Super Admin only)
  async createExchangeRate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can create exchange rates', 403);
      }

      const rate = await superAdminService.createExchangeRate(req.body);
      sendSuccess(res, rate, 'Exchange rate created successfully');
    } catch (error) {
      next(error);
    }
  }

  // Update exchange rate (Super Admin only)
  async updateExchangeRate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can update exchange rates', 403);
      }

      const rate = await superAdminService.updateExchangeRate(req.params.id, req.body);
      sendSuccess(res, rate, 'Exchange rate updated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Delete exchange rate (Super Admin only)
  async deleteExchangeRate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can delete exchange rates', 403);
      }

      const result = await superAdminService.deleteExchangeRate(req.params.id);
      sendSuccess(res, result, 'Exchange rate deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get all companies for dropdown (Super Admin only)
  async getAllCompaniesForDropdown(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view companies', 403);
      }

      const companies = await superAdminService.getAllCompaniesForDropdown();
      sendSuccess(res, companies, 'Companies retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

