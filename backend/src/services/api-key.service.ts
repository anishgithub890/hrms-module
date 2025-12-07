import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

// Encryption key for storing plain API keys (should be in env in production)
// If from env, it should be a 64-character hex string or 32-byte base64 string
// If not provided, generate a 32-byte key
const getEncryptionKey = (): Buffer => {
  if (process.env.API_KEY_ENCRYPTION_KEY) {
    const envKey = process.env.API_KEY_ENCRYPTION_KEY;
    // If it's a hex string (64 chars), convert to buffer
    if (envKey.length === 64 && /^[0-9a-fA-F]+$/.test(envKey)) {
      return Buffer.from(envKey, 'hex');
    }
    // If it's base64, decode it
    if (envKey.length === 44) {
      return Buffer.from(envKey, 'base64');
    }
    // Otherwise, use crypto.createHash to derive a 32-byte key
    return crypto.createHash('sha256').update(envKey).digest();
  }
  // Generate a random 32-byte key
  return crypto.randomBytes(32);
};

const ENCRYPTION_KEY_BUFFER = getEncryptionKey();
const ALGORITHM = 'aes-256-cbc';

export class ApiKeyService {
  /**
   * Generate a secure API key string
   * Format: sk_live_<random_32_char_hex>
   */
  private generateApiKeyString(): string {
    const randomBytes = crypto.randomBytes(16);
    return `sk_live_${randomBytes.toString('hex')}`;
  }

  /**
   * Hash an API key for storage
   */
  private async hashApiKey(key: string): Promise<string> {
    return bcrypt.hash(key, 10);
  }

  /**
   * Verify an API key against its hash
   */
  private async verifyApiKey(key: string, hash: string): Promise<boolean> {
    return bcrypt.compare(key, hash);
  }

  /**
   * Encrypt plain API key for storage
   */
  private encryptPlainKey(plainKey: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
    let encrypted = cipher.update(plainKey, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * Decrypt stored API key
   */
  private decryptPlainKey(encryptedKey: string): string {
    try {
      if (!encryptedKey || !encryptedKey.includes(':')) {
        console.warn('Invalid encrypted key format:', encryptedKey ? 'exists but no separator' : 'missing');
        return '';
      }
      const parts = encryptedKey.split(':');
      if (parts.length !== 2) {
        console.warn('Invalid encrypted key format: wrong number of parts');
        return '';
      }
      const iv = Buffer.from(parts[0], 'hex');
      const encrypted = parts[1];
      const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      // Validate decrypted key format
      if (!decrypted || !decrypted.startsWith('sk_live_')) {
        console.warn('Decrypted key has invalid format');
        return '';
      }
      
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      return ''; // Return empty if decryption fails
    }
  }

  /**
   * Company Admin: Request API access
   */
  async requestApiAccess(companyId: string, requestedById: string, name?: string, requestedExpirationMonths?: number) {
    // Check if company already has an active or pending API key
    const existingKey = await prisma.apiKey.findFirst({
      where: {
        companyId,
        status: {
          in: ['pending', 'approved', 'active'],
        },
      },
    });

    if (existingKey) {
      throw new AppError('API access request already exists or is active', 400);
    }

    // Verify user is company admin
    const user = await prisma.user.findUnique({
      where: { id: requestedById },
      include: { role: true },
    });

    if (!user || user.companyId !== companyId) {
      throw new AppError('Unauthorized', 403);
    }

    if (user.role.slug !== 'company_admin') {
      throw new AppError('Only company admins can request API access', 403);
    }

    // Calculate requested expiration date if expiration months provided
    let requestedExpiresAt: Date | null = null;
    if (requestedExpirationMonths && requestedExpirationMonths > 0) {
      requestedExpiresAt = new Date(Date.now() + requestedExpirationMonths * 30 * 24 * 60 * 60 * 1000);
    }

    // Create API access request
    // Use a temporary unique keyHash for pending requests (will be replaced when key is generated)
    const tempKeyHash = `pending_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    
    const apiKeyRequest = await prisma.apiKey.create({
      data: {
        keyHash: tempKeyHash, // Temporary unique value, will be replaced when approved
        name: name || `API Key Request - ${new Date().toLocaleDateString()}`,
        companyId,
        requestedById,
        status: 'pending',
        expiresAt: requestedExpiresAt, // Store requested expiration
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        requestedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return apiKeyRequest;
  }

  /**
   * Super Admin: Generate API key for approved request
   */
  async generateApiKey(
    apiKeyId: string,
    generatedById: string,
    expirationMonths: number | null
  ): Promise<{ apiKey: string; apiKeyRecord: any }> {
    // Verify super admin
    const superAdmin = await prisma.user.findUnique({
      where: { id: generatedById },
      include: { role: true },
    });

    if (!superAdmin || superAdmin.role.slug !== 'super_admin') {
      throw new AppError('Only super admin can generate API keys', 403);
    }

    // Get API key request
    const apiKeyRequest = await prisma.apiKey.findUnique({
      where: { id: apiKeyId },
      include: {
        company: true,
        requestedBy: true,
      },
    });

    if (!apiKeyRequest) {
      throw new AppError('API key request not found', 404);
    }

    if (apiKeyRequest.status !== 'pending') {
      throw new AppError('API key request is not pending', 400);
    }

    // Generate API key
    const plainApiKey = this.generateApiKeyString();
    
    // Ensure plainApiKey is a string
    if (typeof plainApiKey !== 'string' || !plainApiKey) {
      throw new AppError('Failed to generate API key', 500);
    }
    
    const keyHash = await this.hashApiKey(plainApiKey);

    // Calculate expiration date
    // If expirationMonths is null, use the requested expiration date if available
    // If expirationMonths is 0, set no expiration
    // If expirationMonths > 0, calculate from now
    let expiresAt: Date | null = null;
    if (expirationMonths === null) {
      // Auto-use requested expiration date
      expiresAt = apiKeyRequest.expiresAt || null;
    } else if (expirationMonths === 0) {
      expiresAt = null; // No expiration
    } else if (expirationMonths > 0) {
      expiresAt = new Date(Date.now() + expirationMonths * 30 * 24 * 60 * 60 * 1000);
    }

    // Encrypt and store the plain key for later display
    const encryptedPlainKey = this.encryptPlainKey(plainApiKey);
    
    // Validate encryption was successful
    if (!encryptedPlainKey || !encryptedPlainKey.includes(':')) {
      throw new AppError('Failed to encrypt API key for storage', 500);
    }

    // Test decryption immediately
    const decryptedTest = this.decryptPlainKey(encryptedPlainKey);
    if (decryptedTest !== plainApiKey) {
      console.error('Decryption test failed for newly generated key!');
      throw new AppError('Failed to verify API key encryption', 500);
    }

    // Update API key record - save to both sKey (new field) and plainKeyEncrypted (backward compatibility)
    const apiKeyRecord = await prisma.apiKey.update({
      where: { id: apiKeyId },
      data: {
        keyHash,
        sKey: encryptedPlainKey, // Save encrypted key to sKey field (new primary storage)
        plainKeyEncrypted: encryptedPlainKey, // Also save to plainKeyEncrypted for backward compatibility
        generatedById,
        status: 'active',
        expiresAt,
        approvedAt: new Date(),
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        requestedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        generatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    // Verify the encrypted key was saved to sKey field
    if (!apiKeyRecord.sKey) {
      throw new AppError('Failed to save encrypted API key to database', 500);
    }

    return {
      apiKey: plainApiKey, // Return plain key only once
      apiKeyRecord,
    };
  }

  /**
   * Validate API key from request
   */
  async validateApiKey(apiKey: string): Promise<any> {
    // Find all active API keys
    const apiKeys = await prisma.apiKey.findMany({
      where: {
        status: 'active',
      },
      include: {
        company: {
          include: {
            users: {
              where: {
                isCompanyAdmin: true,
                isActive: true,
              },
              take: 1,
            },
          },
        },
      },
    });

    // Try to match the API key
    for (const keyRecord of apiKeys) {
      const isValid = await this.verifyApiKey(apiKey, keyRecord.keyHash);
      if (isValid) {
        // Check if expired
        if (keyRecord.expiresAt && keyRecord.expiresAt < new Date()) {
          // Mark as expired
          await prisma.apiKey.update({
            where: { id: keyRecord.id },
            data: { status: 'expired' },
          });
          throw new AppError('API key has expired', 401);
        }

        // Update last used date
        await prisma.apiKey.update({
          where: { id: keyRecord.id },
          data: { lastUsedAt: new Date() },
        });

        // Return company admin user for this company
        const companyAdmin = keyRecord.company.users[0];
        if (!companyAdmin) {
          throw new AppError('No active company admin found for this API key', 403);
        }

        // Get full user with role
        const user = await prisma.user.findUnique({
          where: { id: companyAdmin.id },
          include: {
            company: true,
            role: true,
          },
        });

        if (!user || !user.isActive) {
          throw new AppError('Company admin user not found or inactive', 403);
        }

        if (!user.company.isActive) {
          throw new AppError('Company is inactive', 403);
        }

        // Check license expiry
        if (user.company.licenseExpiryDate && user.company.licenseExpiryDate < new Date()) {
          throw new AppError('Company license has expired', 403);
        }

        return user;
      }
    }

    throw new AppError('Invalid API key', 401);
  }

  /**
   * Super Admin: Get all API key requests
   */
  async getApiKeyRequests(pagination: PaginationParams, filters: any = {}) {
    const page = pagination.page || 1;
    const limit = pagination.limit || 10;
    const sortBy = pagination.sortBy || 'createdAt';
    const sortOrder = pagination.sortOrder || 'desc';
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.companyId) {
      where.companyId = filters.companyId;
    }

    const [apiKeys, total] = await Promise.all([
      prisma.apiKey.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          company: {
            select: {
              id: true,
              name: true,
              slug: true,
              email: true,
            },
          },
          requestedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          generatedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
      prisma.apiKey.count({ where }),
    ]);

    // Decrypt and include plain keys for display
    const apiKeysWithPlainKey = apiKeys.map((key) => {
      const { keyHash, sKey, plainKeyEncrypted, ...rest } = key;
      let plainKey = null;
      // Check sKey first (new field), then fall back to plainKeyEncrypted (backward compatibility)
      const encryptedKey = sKey || plainKeyEncrypted;
      if (encryptedKey && key.status === 'active') {
        plainKey = this.decryptPlainKey(encryptedKey);
        // If decryption failed but key exists, log warning
        if (!plainKey && encryptedKey) {
          console.warn(`Failed to decrypt API key ${key.id} - encrypted key exists but decryption failed`);
        }
      }
      return {
        ...rest,
        plainKey, // Include decrypted plain key for display (null if decryption fails)
      };
    });

    return {
      data: apiKeysWithPlainKey,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Company Admin: Get their API keys
   */
  async getCompanyApiKeys(companyId: string) {
    const apiKeys = await prisma.apiKey.findMany({
      where: {
        companyId,
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        requestedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        generatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Decrypt and include plain keys for display
    return apiKeys.map((key) => {
      const { keyHash, sKey, plainKeyEncrypted, ...rest } = key;
      let plainKey = null;
      // Check sKey first (new field), then fall back to plainKeyEncrypted (backward compatibility)
      const encryptedKey = sKey || plainKeyEncrypted;
      if (encryptedKey && key.status === 'active') {
        plainKey = this.decryptPlainKey(encryptedKey);
        // If decryption failed but key exists, log warning
        if (!plainKey && encryptedKey) {
          console.warn(`Failed to decrypt API key ${key.id} for company ${key.companyId} - encrypted key exists but decryption failed`);
        }
      }
      return {
        ...rest,
        plainKey, // Include decrypted plain key for display (null if decryption fails)
      };
    });
  }

  /**
   * Super Admin: Revoke API key
   */
  async revokeApiKey(apiKeyId: string, revokedById: string) {
    // Verify super admin
    const superAdmin = await prisma.user.findUnique({
      where: { id: revokedById },
      include: { role: true },
    });

    if (!superAdmin || superAdmin.role.slug !== 'super_admin') {
      throw new AppError('Only super admin can revoke API keys', 403);
    }

    const apiKey = await prisma.apiKey.findUnique({
      where: { id: apiKeyId },
    });

    if (!apiKey) {
      throw new AppError('API key not found', 404);
    }

    if (apiKey.status === 'revoked') {
      throw new AppError('API key is already revoked', 400);
    }

    const revokedKey = await prisma.apiKey.update({
      where: { id: apiKeyId },
      data: {
        status: 'revoked',
        revokedAt: new Date(),
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    return revokedKey;
  }

  /**
   * Company Admin: Cancel API key request
   */
  async cancelApiKeyRequest(apiKeyId: string, companyId: string, userId: string) {
    const apiKey = await prisma.apiKey.findUnique({
      where: { id: apiKeyId },
    });

    if (!apiKey) {
      throw new AppError('API key request not found', 404);
    }

    if (apiKey.companyId !== companyId) {
      throw new AppError('Unauthorized', 403);
    }

    if (apiKey.requestedById !== userId) {
      throw new AppError('Only the requester can cancel the request', 403);
    }

    if (apiKey.status !== 'pending') {
      throw new AppError('Only pending requests can be cancelled', 400);
    }

    await prisma.apiKey.delete({
      where: { id: apiKeyId },
    });

    return { message: 'API key request cancelled successfully' };
  }
}

