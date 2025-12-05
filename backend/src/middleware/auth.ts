import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AuthRequest } from '../types';
import { AppError } from '../utils/errorHandler';
import { PrismaClient } from '@prisma/client';
import { sendError } from '../utils/response';
import { authenticateApiKey } from './api-key-auth';

const prisma = new PrismaClient();

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authReq = req as AuthRequest;
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError('Authentication required', 401);
    }

    // Check if it's an API key (starts with sk_live_)
    if (authHeader.startsWith('sk_live_') || (!authHeader.startsWith('Bearer ') && authHeader.length > 20)) {
      // Try API key authentication
      return authenticateApiKey(req, res, next);
    }

    // Otherwise, try JWT token authentication
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    // Check if session is valid (if sessionId is in token)
    if (decoded.sessionId) {
      // First, find the session by ID only (don't check token yet, as it may have been revoked)
      const session = await prisma.session.findFirst({
        where: {
          id: decoded.sessionId,
        },
      });

      if (!session) {
        throw new AppError('Session not found', 401);
      }

      // Check if session is active
      if (!session.isActive) {
        throw new AppError('Session has been revoked', 401);
      }

      // Check if session has expired
      if (session.expiresAt <= new Date()) {
        throw new AppError('Session has expired', 401);
      }

      // Check if token has been revoked (starts with REVOKED_)
      if (session.token.startsWith('REVOKED_')) {
        throw new AppError('Session has been revoked', 401);
      }

      // Verify token matches (critical security check)
      if (session.token !== token) {
        throw new AppError('Invalid session token', 401);
      }

      // Update last activity
      await prisma.session.update({
        where: { id: session.id },
        data: { lastActivityAt: new Date() },
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        company: true,
        role: true,
      },
    });

    if (!user || !user.isActive) {
      throw new AppError('User not found or inactive', 401);
    }

    if (!user.company.isActive) {
      throw new AppError('Company is inactive', 403);
    }

    // Check license expiry
    if (user.company.licenseExpiryDate && user.company.licenseExpiryDate < new Date()) {
      throw new AppError('Company license has expired', 403);
    }

    // Ensure isCompanyAdmin and isSuperAdmin flags are set correctly based on role
    // This handles cases where the flags might not be set in the database
    const isSuperAdmin = user.role.slug === 'super_admin';
    const isCompanyAdmin = user.role.slug === 'company_admin';
    
    // Update flags if they don't match the role (async, don't wait)
    if (user.isSuperAdmin !== isSuperAdmin || user.isCompanyAdmin !== isCompanyAdmin) {
      prisma.user.update({
        where: { id: user.id },
        data: {
          isSuperAdmin,
          isCompanyAdmin,
        },
      }).catch(() => {
        // Silently fail - flags will be set correctly on next request
      });
    }

    // Set the flags on the user object for this request
    authReq.user = {
      ...user,
      isSuperAdmin,
      isCompanyAdmin,
    };
    next();
  } catch (error) {
    if (error instanceof AppError) {
      return sendError(res, error.message, error.statusCode);
    }
    return sendError(res, 'Invalid or expired token', 401);
  }
};

export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const authReq = req as AuthRequest;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: {
          company: true,
          role: true,
        },
      });

      if (user && user.isActive && user.company.isActive) {
        // Ensure isCompanyAdmin and isSuperAdmin flags are set correctly based on role
        const isSuperAdmin = user.role.slug === 'super_admin';
        const isCompanyAdmin = user.role.slug === 'company_admin';
        
        authReq.user = {
          ...user,
          isSuperAdmin,
          isCompanyAdmin,
        };
      }
    }
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

