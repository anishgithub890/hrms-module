import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { AppError } from '../utils/errorHandler';
import prisma from '../config/database';
import crypto from 'crypto';

export class TwoFactorService {
  /**
   * Generate a new 2FA secret for a user
   */
  async generateSecret(userId: string, userEmail: string, companyName: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `${companyName} (${userEmail})`,
      length: 32,
    });

    // Generate backup codes (10 codes)
    const backupCodes = this.generateBackupCodes(10);

    // Update user with secret and backup codes
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorSecret: secret.base32,
        twoFactorBackupCodes: JSON.stringify(backupCodes),
      },
    });

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

    return {
      secret: secret.base32,
      qrCode: qrCodeUrl,
      backupCodes,
    };
  }

  /**
   * Verify 2FA code
   */
  async verifyCode(userId: string, code: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.twoFactorSecret) {
      throw new AppError('2FA not enabled for this user', 400);
    }

    // Check if it's a backup code
    if (user.twoFactorBackupCodes) {
      const backupCodes = JSON.parse(user.twoFactorBackupCodes) as string[];
      const codeIndex = backupCodes.indexOf(code);

      if (codeIndex !== -1) {
        // Remove used backup code
        backupCodes.splice(codeIndex, 1);
        await prisma.user.update({
          where: { id: userId },
          data: {
            twoFactorBackupCodes: JSON.stringify(backupCodes),
          },
        });
        return true;
      }
    }

    // Verify TOTP code
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: code,
      window: 2, // Allow 2 time steps before/after
    });

    return verified;
  }

  /**
   * Enable 2FA for a user (after verification)
   */
  async enable2FA(userId: string, code: string): Promise<void> {
    const isValid = await this.verifyCode(userId, code);

    if (!isValid) {
      throw new AppError('Invalid 2FA code', 400);
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: true,
      },
    });
  }

  /**
   * Disable 2FA for a user
   */
  async disable2FA(userId: string, code: string): Promise<void> {
    const isValid = await this.verifyCode(userId, code);

    if (!isValid) {
      throw new AppError('Invalid 2FA code', 400);
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorBackupCodes: null,
      },
    });
  }

  /**
   * Generate new backup codes
   */
  async regenerateBackupCodes(userId: string): Promise<string[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.twoFactorEnabled) {
      throw new AppError('2FA not enabled', 400);
    }

    const backupCodes = this.generateBackupCodes(10);

    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorBackupCodes: JSON.stringify(backupCodes),
      },
    });

    return backupCodes;
  }

  /**
   * Generate backup codes
   */
  private generateBackupCodes(count: number): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      // Generate 8-character alphanumeric code
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      codes.push(code);
    }
    return codes;
  }
}

