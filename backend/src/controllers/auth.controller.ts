import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { AuthService } from '../services/auth.service';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AppError } from '../utils/errorHandler';
import { validationResult } from 'express-validator';
import prisma from '../config/database';

const authService = new AuthService();

export class AuthController {
  async register(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', 400, errors.array());
      }

      const result = await authService.register(req.body);
      sendSuccess(res, result, 'User registered successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async login(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Validation failed', 400, errors.array());
      }

      const { email, password, twoFactorCode } = req.body;
      const result = await authService.login(email, password, twoFactorCode);

      // If 2FA is required, return that info
      if ((result as any).requiresTwoFactor) {
        return sendSuccess(res, result, '2FA code required', 200);
      }

      // Add device info to session if login successful
      if ((result as any).sessionId) {
        const { SessionService } = await import('../services/session.service');
        const { WebhookService } = await import('../services/webhook.service');
        const sessionService = new SessionService();
        const deviceInfo = sessionService.parseDeviceInfo(req);
        const ipAddress = sessionService.getIpAddress(req);

        const updatedSession = await prisma.session.update({
          where: { id: (result as any).sessionId },
          data: {
            ...deviceInfo,
            ipAddress,
            lastActivityAt: new Date(),
          },
          include: {
            user: {
              select: {
                id: true,
                companyId: true,
              },
            },
          },
        });

        // Emit webhook for new session creation
        if (updatedSession.user) {
          WebhookService.emitToUser(
            'session.created',
            'session',
            updatedSession.id,
            updatedSession.user.companyId,
            updatedSession.user.id,
            {
              id: updatedSession.id,
              userId: updatedSession.user.id,
              deviceInfo: updatedSession.deviceInfo,
              deviceType: updatedSession.deviceType,
              browser: updatedSession.browser,
              os: updatedSession.os,
              location: updatedSession.location,
              ipAddress: updatedSession.ipAddress,
              isActive: updatedSession.isActive,
              lastActivityAt: updatedSession.lastActivityAt.toISOString(),
              expiresAt: updatedSession.expiresAt.toISOString(),
              createdAt: updatedSession.createdAt.toISOString(),
            }
          );
        }
      }

      sendSuccess(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  async googleCallback(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // This will be handled by passport strategy
      // The user profile will be in req.user after passport authentication
      const profile = (req as any).user;
      
      if (!profile) {
        throw new AppError('Google authentication failed', 401);
      }

      const result = await authService.googleAuth(
        profile.id,
        profile.emails[0].value,
        profile
      );

      // Redirect to frontend with token
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
      res.redirect(`${frontendUrl}/auth/callback?token=${result.token}&refreshToken=${result.refreshToken}`);
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError('Refresh token is required', 400);
      }

      const result = await authService.refreshToken(refreshToken);
      sendSuccess(res, result, 'Token refreshed successfully');
    } catch (error) {
      next(error);
    }
  }

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const token = req.headers.authorization?.substring(7);
      
      if (token) {
        await authService.logout(token);
      }

      sendSuccess(res, null, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('User not found', 404);
      }

      sendSuccess(res, {
        id: req.user.id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        phone: req.user.phone,
        isCompanyAdmin: req.user.isCompanyAdmin,
        isSuperAdmin: req.user.isSuperAdmin,
        company: req.user.company,
        role: req.user.role,
      }, 'User retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCompanyUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 100,
      };

      const { users, total } = await authService.getCompanyUsers(
        req.user.companyId,
        pagination
      );

      sendPaginated(res, users, { ...pagination, total }, 'Company users retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCompanyRoles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const roles = await authService.getCompanyRoles(req.user.companyId);
      sendSuccess(res, roles, 'Company roles retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async createUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can create users
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can create users', 403);
      }

      // Remove companyId from body if present - use authenticated user's companyId instead
      const { companyId, ...userData } = req.body;
      
      // User will be automatically associated with the authenticated user's company
      const user = await authService.createUser(userData, req.user.companyId);
      sendSuccess(res, user, 'User created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('User not found', 404);
      }

      const result = await authService.updateProfile(req.user.id, req.body);
      sendSuccess(res, result, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateUserStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admins and super admins can update user status
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can update user status', 403);
      }

      const { isActive } = req.body;
      const userId = req.params.userId;

      if (typeof isActive !== 'boolean') {
        return sendError(res, 'isActive must be a boolean', 400);
      }

      const result = await authService.updateUserStatus(
        userId,
        isActive,
        req.user.id,
        req.user.companyId
      );

      sendSuccess(res, result, `User ${isActive ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      next(error);
    }
  }
}

