import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { AppError } from '../utils/errorHandler';
import { PrismaClient } from '@prisma/client';
import { sendError } from '../utils/response';

const prisma = new PrismaClient();

export const checkPermission = (permissionSlug: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;
      if (!authReq.user) {
        throw new AppError('Authentication required', 401);
      }

      // Super admin has all permissions (bypass)
      if (authReq.user.isSuperAdmin) {
        return next();
      }

      // Company Admin: Check if they have been assigned this permission by Super Admin
      if (authReq.user.isCompanyAdmin) {
        const companyAdminPermission = await prisma.companyAdminPermission.findFirst({
          where: {
            companyId: authReq.user.companyId,
            adminId: authReq.user.id,
            permission: {
              slug: permissionSlug,
            },
          },
        });

        if (companyAdminPermission) {
          return next();
        }

        // Company Admin doesn't have this permission
        throw new AppError('Insufficient permissions', 403);
      }

      // Regular User: Check if they have the permission through role
      const rolePermission = await prisma.rolePermission.findFirst({
        where: {
          roleId: authReq.user.roleId,
          permission: {
            slug: permissionSlug,
          },
        },
      });

      if (rolePermission) {
        return next();
      }

      // Check if user has the permission directly
      const userPermission = await prisma.userPermission.findFirst({
        where: {
          userId: authReq.user.id,
          permission: {
            slug: permissionSlug,
          },
        },
      });

      if (userPermission) {
        return next();
      }

      throw new AppError('Insufficient permissions', 403);
    } catch (error) {
      if (error instanceof AppError) {
        return sendError(res, error.message, error.statusCode);
      }
      return sendError(res, 'Permission check failed', 403);
    }
  };
};

export const checkRole = (...allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;
      if (!authReq.user) {
        throw new AppError('Authentication required', 401);
      }

      if (allowedRoles.includes(authReq.user.role.slug)) {
        return next();
      }

      throw new AppError('Insufficient role permissions', 403);
    } catch (error) {
      if (error instanceof AppError) {
        return sendError(res, error.message, error.statusCode);
      }
      return sendError(res, 'Role check failed', 403);
    }
  };
};

export const checkCompanyAccess = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;
      if (!authReq.user) {
        throw new AppError('Authentication required', 401);
      }

      // Super admin can access all companies
      if (authReq.user.isSuperAdmin) {
        return next();
      }

      // Check if user is accessing their own company's data
      const companyId = req.params.companyId || (req.body as any).companyId || req.query.companyId;

      if (companyId && companyId !== authReq.user.companyId) {
        throw new AppError('Access denied to this company', 403);
      }

      next();
    } catch (error) {
      if (error instanceof AppError) {
        return sendError(res, error.message, error.statusCode);
      }
      return sendError(res, 'Company access check failed', 403);
    }
  };
};

