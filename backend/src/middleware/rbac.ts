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

      // Super admin and company admin have all permissions for their company
      if (authReq.user.isSuperAdmin || authReq.user.isCompanyAdmin) {
        return next();
      }

      // Check if user has the permission through role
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

