import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { AppError } from '../utils/errorHandler';
import { CompanyService } from '../services/company.service';

const companyService = new CompanyService();

export class CompanyController {
  async enableEditLog(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only super admin or company admin can enable edit logs
      if (!req.user.isSuperAdmin && !req.user.isCompanyAdmin) {
        return sendError(res, 'Insufficient permissions', 403);
      }

      const company = await prisma.company.update({
        where: { id: req.user.companyId },
        data: { editLogEnabled: true },
      });

      sendSuccess(res, company, 'Edit logging enabled successfully');
    } catch (error) {
      next(error);
    }
  }

  async disableEditLog(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only super admin or company admin can disable edit logs
      if (!req.user.isSuperAdmin && !req.user.isCompanyAdmin) {
        return sendError(res, 'Insufficient permissions', 403);
      }

      const company = await prisma.company.update({
        where: { id: req.user.companyId },
        data: { editLogEnabled: false },
      });

      sendSuccess(res, company, 'Edit logging disabled successfully');
    } catch (error) {
      next(error);
    }
  }

  async getEditLogStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const company = await prisma.company.findUnique({
        where: { id: req.user.companyId },
        select: { editLogEnabled: true },
      });

      if (!company) {
        throw new AppError('Company not found', 404);
      }

      sendSuccess(res, { editLogEnabled: company.editLogEnabled });
    } catch (error) {
      next(error);
    }
  }

  async enableEmployeeUserLinking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only super admin or company admin can enable employee-user linking
      if (!req.user.isSuperAdmin && !req.user.isCompanyAdmin) {
        return sendError(res, 'Insufficient permissions', 403);
      }

      const company = await prisma.company.update({
        where: { id: req.user.companyId },
        data: { employeeUserLinkingEnabled: true },
      });

      sendSuccess(res, company, 'Employee-user linking enabled successfully');
    } catch (error) {
      next(error);
    }
  }

  async disableEmployeeUserLinking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only super admin or company admin can disable employee-user linking
      if (!req.user.isSuperAdmin && !req.user.isCompanyAdmin) {
        return sendError(res, 'Insufficient permissions', 403);
      }

      const company = await prisma.company.update({
        where: { id: req.user.companyId },
        data: { employeeUserLinkingEnabled: false },
      });

      sendSuccess(res, company, 'Employee-user linking disabled successfully');
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeUserLinkingStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const company = await prisma.company.findUnique({
        where: { id: req.user.companyId },
        select: { employeeUserLinkingEnabled: true },
      });

      if (!company) {
        throw new AppError('Company not found', 404);
      }

      sendSuccess(res, { employeeUserLinkingEnabled: company.employeeUserLinkingEnabled });
    } catch (error) {
      next(error);
    }
  }

  // ==================== SUPER ADMIN: COMPANY MANAGEMENT ====================

  // Super Admin: Create a new company (license holder)
  async createCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can create companies', 403);
      }

      const company = await companyService.createCompany(req.body);
      sendSuccess(res, company, 'Company created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Get all companies
  async getCompanies(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view all companies', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        subscriptionPlan: req.query.subscriptionPlan as string,
      };

      const { companies, total } = await companyService.getCompanies(pagination, filters);
      sendPaginated(res, companies, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total,
      }, 'Companies retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Get company by ID
  async getCompanyById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view company details', 403);
      }

      const company = await companyService.getCompanyById(req.params.id);
      sendSuccess(res, company, 'Company retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Update company (including user limit)
  async updateCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can update companies', 403);
      }

      const company = await companyService.updateCompany(req.params.id, req.body);
      sendSuccess(res, company, 'Company updated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Activate company
  async activateCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can activate companies', 403);
      }

      const result = await companyService.activateCompany(req.params.id);
      sendSuccess(res, result, 'Company activated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Deactivate company
  async deactivateCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can deactivate companies', 403);
      }

      const result = await companyService.deactivateCompany(req.params.id);
      sendSuccess(res, result, 'Company deactivated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Delete company (soft delete - move to trash)
  async deleteCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can delete companies', 403);
      }

      const result = await companyService.deleteCompany(req.params.id);
      sendSuccess(res, result, 'Company moved to trash successfully');
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Restore company from trash
  async restoreCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can restore companies', 403);
      }

      const result = await companyService.restoreCompany(req.params.id);
      sendSuccess(res, result, 'Company restored successfully');
    } catch (error) {
      next(error);
    }
  }

  // Super Admin: Permanently delete company
  async permanentlyDeleteCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can permanently delete companies', 403);
      }

      const result = await companyService.permanentlyDeleteCompany(req.params.id);
      sendSuccess(res, result, 'Company permanently deleted');
    } catch (error) {
      next(error);
    }
  }

  // ==================== COMPANY ADMIN: OWN COMPANY MANAGEMENT ====================

  // Company Admin: Get own company details
  async getMyCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Allow company admin or super admin to get company details
      // Regular users can also view their company info (read-only)
      const company = await companyService.getMyCompany(req.user.companyId);
      sendSuccess(res, company, 'Company retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Company Admin: Update own company (limited fields)
  async updateMyCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      if (!req.user.companyId) {
        return sendError(res, 'Company information not available', 400);
      }

      // Allow company admin or super admin to update company details
      if (!req.user.isSuperAdmin && !req.user.isCompanyAdmin) {
        return sendError(res, 'Only company administrators can update company settings', 403);
      }

      const company = await companyService.updateMyCompany(req.user.companyId, req.body);
      sendSuccess(res, company, 'Company updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

