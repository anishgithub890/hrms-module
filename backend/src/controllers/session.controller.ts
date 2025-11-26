import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { SessionService } from '../services/session.service';
import { sendSuccess, sendError } from '../utils/response';

const sessionService = new SessionService();

export class SessionController {
  async getSessions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const sessions = await sessionService.getUserSessions(
        req.user.id,
        req.user.companyId
      );

      sendSuccess(res, sessions, 'Sessions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async revokeSession(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { sessionId } = req.params;

      await sessionService.revokeSession(sessionId, req.user.id, req.user.companyId);

      sendSuccess(res, null, 'Session revoked successfully');
    } catch (error) {
      next(error);
    }
  }

  async revokeAllOtherSessions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Get current session ID from token
      const authHeader = req.headers.authorization;
      const token = authHeader?.substring(7);
      
      if (!token) {
        return sendError(res, 'Token not found', 401);
      }

      const { verifyToken } = await import('../utils/jwt');
      const decoded = verifyToken(token);
      const currentSessionId = decoded.sessionId;

      if (!currentSessionId) {
        return sendError(res, 'Current session not found', 400);
      }

      const result = await sessionService.revokeAllOtherSessions(
        currentSessionId,
        req.user.id,
        req.user.companyId
      );

      sendSuccess(res, result, 'All other sessions revoked successfully');
    } catch (error) {
      next(error);
    }
  }

  async revokeAllSessions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const result = await sessionService.revokeAllSessions(
        req.user.id,
        req.user.companyId
      );

      sendSuccess(res, result, 'All sessions revoked successfully');
    } catch (error) {
      next(error);
    }
  }
}

