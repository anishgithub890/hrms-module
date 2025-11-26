import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { TwoFactorService } from '../services/twoFactor.service';
import { sendSuccess, sendError } from '../utils/response';
import prisma from '../config/database';

const twoFactorService = new TwoFactorService();

export class TwoFactorController {
  async generateSecret(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: { company: true },
      });

      if (!user) {
        return sendError(res, 'User not found', 404);
      }

      const result = await twoFactorService.generateSecret(
        req.user.id,
        user.email,
        user.company.name
      );

      sendSuccess(res, result, '2FA secret generated successfully');
    } catch (error) {
      next(error);
    }
  }

  async enable2FA(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { code } = req.body;

      if (!code) {
        return sendError(res, '2FA code is required', 400);
      }

      await twoFactorService.enable2FA(req.user.id, code);

      sendSuccess(res, null, '2FA enabled successfully');
    } catch (error) {
      next(error);
    }
  }

  async disable2FA(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { code } = req.body;

      if (!code) {
        return sendError(res, '2FA code is required', 400);
      }

      await twoFactorService.disable2FA(req.user.id, code);

      sendSuccess(res, null, '2FA disabled successfully');
    } catch (error) {
      next(error);
    }
  }

  async regenerateBackupCodes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const codes = await twoFactorService.regenerateBackupCodes(req.user.id);

      sendSuccess(res, { backupCodes: codes }, 'Backup codes regenerated successfully');
    } catch (error) {
      next(error);
    }
  }
}

