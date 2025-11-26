import { AppError } from '../utils/errorHandler';
import prisma from '../config/database';
import { Request } from 'express';
import { UAParser } from 'ua-parser-js';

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

    await prisma.session.update({
      where: { id: sessionId },
      data: {
        isActive: false,
      },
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

    await prisma.session.updateMany({
      where: {
        userId,
        id: { not: currentSessionId },
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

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

    const result = await prisma.session.updateMany({
      where: {
        userId,
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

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

