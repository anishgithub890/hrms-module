import { AppError } from '../utils/errorHandler';
import prisma from '../config/database';
import { Request } from 'express';
import { UAParser } from 'ua-parser-js';
import crypto from 'crypto';
import { WebhookService } from './webhook.service';

export interface DeviceInfo {
  deviceType?: string;
  browser?: string;
  os?: string;
  deviceInfo?: string;
}

export class SessionService {
  /**
   * Parse device information from request
   */
  parseDeviceInfo(req: Request): DeviceInfo {
    const userAgent = req.headers['user-agent'] || '';
    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    return {
      deviceType: this.getDeviceType(result.device?.type),
      browser: `${result.browser.name || 'Unknown'} ${result.browser.version || ''}`.trim(),
      os: `${result.os.name || 'Unknown'} ${result.os.version || ''}`.trim(),
      deviceInfo: userAgent.substring(0, 500),
    };
  }

  /**
   * Get device type from UA parser result
   */
  private getDeviceType(deviceType?: string): string {
    if (!deviceType) return 'desktop';
    const type = deviceType.toLowerCase();
    if (type === 'mobile' || type === 'tablet') return type;
    return 'desktop';
  }

  /**
   * Get IP address from request
   */
  getIpAddress(req: Request): string | undefined {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return req.ip || req.socket.remoteAddress;
  }

  /**
   * Get user sessions
   */
  async getUserSessions(userId: string, companyId: string) {
    // Verify user belongs to company
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const sessions = await prisma.session.findMany({
      where: {
        userId,
        isActive: true,
      },
      orderBy: {
        lastActivityAt: 'desc',
      },
    });

    return sessions;
  }

  /**
   * Revoke a specific session
   */
  async revokeSession(sessionId: string, userId: string, companyId: string) {
    // Verify user belongs to company
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const session = await prisma.session.findFirst({
      where: {
        id: sessionId,
        userId,
      },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    // Revoke session by setting isActive to false and expiring it immediately
    // Generate invalid tokens to prevent reuse (token field is unique, so we can't use empty string)
    const invalidToken = `REVOKED_${crypto.randomBytes(32).toString('hex')}`;
    const invalidRefreshToken = `REVOKED_${crypto.randomBytes(32).toString('hex')}`;
    
    await prisma.session.update({
      where: { id: sessionId },
      data: {
        isActive: false,
        expiresAt: new Date(), // Set to current time to immediately expire
        token: invalidToken, // Invalidate token to prevent reuse
        refreshToken: invalidRefreshToken, // Invalidate refresh token as well
      },
    });

    // Emit webhook to the specific user for session revocation
    WebhookService.emitToUser('session.revoked', 'session', sessionId, companyId, userId, {
      sessionId,
      userId,
      revokedAt: new Date().toISOString(),
    });

    return { success: true };
  }

  /**
   * Revoke all other sessions (keep current one)
   */
  async revokeAllOtherSessions(currentSessionId: string, userId: string, companyId: string) {
    // Verify user belongs to company
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Revoke all other sessions by setting isActive to false and expiring them immediately
    // Note: updateMany doesn't support generating unique tokens per row, so we'll update individually
    // First, get all sessions to revoke
    const sessionsToRevoke = await prisma.session.findMany({
      where: {
        userId,
        id: { not: currentSessionId },
        isActive: true,
      },
    });

    // Revoke each session individually with unique invalid tokens
    for (const session of sessionsToRevoke) {
      const invalidToken = `REVOKED_${crypto.randomBytes(32).toString('hex')}`;
      const invalidRefreshToken = `REVOKED_${crypto.randomBytes(32).toString('hex')}`;
      
      await prisma.session.update({
        where: { id: session.id },
        data: {
          isActive: false,
          expiresAt: new Date(),
          token: invalidToken,
          refreshToken: invalidRefreshToken,
        },
      });

      // Emit webhook to the specific user for each revoked session
      WebhookService.emitToUser('session.revoked', 'session', session.id, companyId, userId, {
        sessionId: session.id,
        userId,
        revokedAt: new Date().toISOString(),
      });
    }

    return { success: true, revokedCount: await this.countActiveSessions(userId) - 1 };
  }

  /**
   * Revoke all sessions
   */
  async revokeAllSessions(userId: string, companyId: string) {
    // Verify user belongs to company
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Revoke all sessions by setting isActive to false and expiring them immediately
    // Note: updateMany doesn't support generating unique tokens per row, so we'll update individually
    // First, get all sessions to revoke
    const sessionsToRevoke = await prisma.session.findMany({
      where: {
        userId,
        isActive: true,
      },
    });

    // Revoke each session individually with unique invalid tokens
    for (const session of sessionsToRevoke) {
      const invalidToken = `REVOKED_${crypto.randomBytes(32).toString('hex')}`;
      const invalidRefreshToken = `REVOKED_${crypto.randomBytes(32).toString('hex')}`;
      
      await prisma.session.update({
        where: { id: session.id },
        data: {
          isActive: false,
          expiresAt: new Date(),
          token: invalidToken,
          refreshToken: invalidRefreshToken,
        },
      });

      // Emit webhook to the specific user for each revoked session
      WebhookService.emitToUser('session.revoked', 'session', session.id, companyId, userId, {
        sessionId: session.id,
        userId,
        revokedAt: new Date().toISOString(),
      });
    }

    // Emit webhook for revoking all sessions
    WebhookService.emitToUser('session.revoked_all', 'session', 'all', companyId, userId, {
      userId,
      revokedCount: sessionsToRevoke.length,
      revokedAt: new Date().toISOString(),
    });

    const result = { count: sessionsToRevoke.length };

    return { success: true, revokedCount: result.count };
  }

  /**
   * Update session last activity
   */
  async updateLastActivity(sessionId: string) {
    await prisma.session.update({
      where: { id: sessionId },
      data: {
        lastActivityAt: new Date(),
      },
    });
  }

  /**
   * Count active sessions
   */
  async countActiveSessions(userId: string): Promise<number> {
    return prisma.session.count({
      where: {
        userId,
        isActive: true,
      },
    });
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpiredSessions() {
    const result = await prisma.session.updateMany({
      where: {
        expiresAt: { lt: new Date() },
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

    return result.count;
  }
}

