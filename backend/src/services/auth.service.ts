import bcrypt from 'bcryptjs';
import { generateToken, generateRefreshToken } from '../utils/jwt';
import { AppError } from '../utils/errorHandler';
import prisma from '../config/database';

export class AuthService {
  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyId: string;
    roleId: string;
  }) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    // Check company user limit
    const company = await prisma.company.findUnique({
      where: { id: data.companyId },
    });

    if (!company) {
      throw new AppError('Company not found', 404);
    }

    if (company.currentUserCount >= company.maxUsers) {
      throw new AppError('Company user limit reached', 403);
    }

    // Get role to determine admin status
    const role = await prisma.role.findUnique({
      where: { id: data.roleId },
    });

    if (!role) {
      throw new AppError('Role not found', 404);
    }

    // Determine admin status based on role slug
    const isSuperAdmin = role.slug === 'super_admin';
    const isCompanyAdmin = role.slug === 'company_admin';

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
        isSuperAdmin,
        isCompanyAdmin,
      },
      include: {
        company: true,
        role: true,
      },
    });

    // Update company user count
    await prisma.company.update({
      where: { id: data.companyId },
      data: {
        currentUserCount: {
          increment: 1,
        },
      },
    });

    // Generate tokens
    const token = generateToken({
      userId: user.id,
      email: user.email,
      companyId: user.companyId,
      roleId: user.roleId,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      companyId: user.companyId,
      roleId: user.roleId,
    });

    // Save session
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isCompanyAdmin: user.isCompanyAdmin,
        isSuperAdmin: user.isSuperAdmin,
        company: user.company,
        role: user.role,
      },
      token,
      refreshToken,
    };
  }

  async login(email: string, password: string, twoFactorCode?: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        company: true,
        role: true,
      },
    });

    if (!user || !user.password) {
      throw new AppError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new AppError('User account is inactive', 403);
    }

    if (!user.company.isActive) {
      throw new AppError('Company is inactive', 403);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      if (!twoFactorCode) {
        // Return a flag indicating 2FA is required
        return {
          requiresTwoFactor: true,
          userId: user.id,
        };
      }

      // Verify 2FA code
      const { TwoFactorService } = await import('./twoFactor.service');
      const twoFactorService = new TwoFactorService();
      const isValid = await twoFactorService.verifyCode(user.id, twoFactorCode);

      if (!isValid) {
        throw new AppError('Invalid 2FA code', 401);
      }
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Create session first to get sessionId
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        token: '', // Will be updated after token generation
        refreshToken: '', // Will be updated after token generation
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        lastActivityAt: new Date(),
      },
    });

    // Generate tokens with sessionId
    const token = generateToken({
      userId: user.id,
      email: user.email,
      companyId: user.companyId,
      roleId: user.roleId,
      sessionId: session.id,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      companyId: user.companyId,
      roleId: user.roleId,
      sessionId: session.id,
    });

    // Update session with tokens
    await prisma.session.update({
      where: { id: session.id },
      data: {
        token,
        refreshToken,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isCompanyAdmin: user.isCompanyAdmin,
        isSuperAdmin: user.isSuperAdmin,
        company: user.company,
        role: user.role,
        twoFactorEnabled: user.twoFactorEnabled,
      },
      token,
      refreshToken,
      sessionId: session.id,
    };
  }

  async googleAuth(googleId: string, email: string, _profile: any) {
    let user = await prisma.user.findUnique({
      where: { googleId },
      include: {
        company: true,
        role: true,
      },
    });

    if (!user) {
      // Try to find by email
      user = await prisma.user.findUnique({
        where: { email },
        include: {
          company: true,
          role: true,
        },
      });

      if (user) {
        // Link Google account
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId },
          include: {
            company: true,
            role: true,
          },
        });
      } else {
        throw new AppError('User not found. Please register first.', 404);
      }
    }

    if (!user.isActive || !user.company.isActive) {
      throw new AppError('Account is inactive', 403);
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const token = generateToken({
      userId: user.id,
      email: user.email,
      companyId: user.companyId,
      roleId: user.roleId,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      companyId: user.companyId,
      roleId: user.roleId,
    });

    // Save session
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isCompanyAdmin: user.isCompanyAdmin,
        isSuperAdmin: user.isSuperAdmin,
        company: user.company,
        role: user.role,
      },
      token,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    const session = await prisma.session.findUnique({
      where: { refreshToken },
      include: {
        user: {
          include: {
            company: true,
            role: true,
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    if (!session.user.isActive || !session.user.company.isActive) {
      throw new AppError('Account is inactive', 403);
    }

    // Generate new tokens
    const token = generateToken({
      userId: session.user.id,
      email: session.user.email,
      companyId: session.user.companyId,
      roleId: session.user.roleId,
    });

    const newRefreshToken = generateRefreshToken({
      userId: session.user.id,
      email: session.user.email,
      companyId: session.user.companyId,
      roleId: session.user.roleId,
    });

    // Update session
    await prisma.session.update({
      where: { id: session.id },
      data: {
        token,
        refreshToken: newRefreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      token,
      refreshToken: newRefreshToken,
    };
  }

  async logout(token: string) {
    await prisma.session.deleteMany({
      where: { token },
    });
  }

  async updateProfile(userId: string, data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    password?: string;
    currentPassword?: string;
  }) {
    // If password is being changed, verify current password
    if (data.password) {
      if (!data.currentPassword) {
        throw new AppError('Current password is required to change password', 400);
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.password) {
        throw new AppError('User not found or password not set', 404);
      }

      const isPasswordValid = await bcrypt.compare(data.currentPassword, user.password);
      if (!isPasswordValid) {
        throw new AppError('Current password is incorrect', 401);
      }
    }

    const updateData: any = {
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
    };
    
    // If password is provided, hash it
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        company: true,
        role: true,
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      isCompanyAdmin: user.isCompanyAdmin,
      isSuperAdmin: user.isSuperAdmin,
      twoFactorEnabled: user.twoFactorEnabled,
      company: user.company,
      role: user.role,
    };
  }

  async getCompanyUsers(companyId: string, pagination: any = {}) {
    const { page = 1, limit = 100 } = pagination;
    const skip = (page - 1) * limit;

    // Return ALL users (both active and inactive) - don't filter by isActive
    const where = {
      companyId,
      // Removed isActive filter to show both active and inactive users
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          avatar: true,
          isActive: true, // Include isActive field so frontend can display status
          isCompanyAdmin: true,
          isSuperAdmin: true,
          isEmailVerified: true,
          createdAt: true,
          updatedAt: true,
          role: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total };
  }

  async getCompanyRoles(companyId: string) {
    const roles = await prisma.role.findMany({
      where: {
        companyId,
      },
      orderBy: {
        name: 'asc',
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        isSystem: true,
      },
    });

    return roles;
  }

  async createUser(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    roleId: string;
  }, companyId: string) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    // Check company user limit
    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new AppError('Company not found', 404);
    }

    if (company.currentUserCount >= company.maxUsers) {
      throw new AppError('Company user limit reached', 403);
    }

    // Verify role belongs to company
    const role = await prisma.role.findFirst({
      where: {
        id: data.roleId,
        companyId,
      },
    });

    if (!role) {
      throw new AppError('Role not found or does not belong to this company', 404);
    }

    // Determine admin status based on role slug
    const isSuperAdmin = role.slug === 'super_admin';
    const isCompanyAdmin = role.slug === 'company_admin';

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user - automatically associated with the provided companyId
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        companyId, // Automatically set from authenticated user's company
        roleId: data.roleId,
        isSuperAdmin,
        isCompanyAdmin,
      },
      include: {
        company: true,
        role: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    // Update company user count
    await prisma.company.update({
      where: { id: companyId },
      data: {
        currentUserCount: {
          increment: 1,
        },
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      isCompanyAdmin: user.isCompanyAdmin,
      isSuperAdmin: user.isSuperAdmin,
      company: user.company,
      role: user.role,
    };
  }

  async updateUserStatus(
    userId: string,
    isActive: boolean,
    updatedByUserId: string,
    updatedByCompanyId: string
  ) {
    // Verify the user exists and belongs to the same company
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        company: true,
        role: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Verify the user belongs to the same company as the updater
    if (user.companyId !== updatedByCompanyId) {
      throw new AppError('Cannot update user from different company', 403);
    }

    // Prevent deactivating super admins
    if (user.isSuperAdmin && !isActive) {
      throw new AppError('Cannot deactivate super admin', 403);
    }

    // Prevent users from deactivating themselves
    if (userId === updatedByUserId && !isActive) {
      throw new AppError('Cannot deactivate your own account', 403);
    }

    // Update user status
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive },
      include: {
        company: true,
        role: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      phone: updatedUser.phone,
      isActive: updatedUser.isActive,
      isCompanyAdmin: updatedUser.isCompanyAdmin,
      isSuperAdmin: updatedUser.isSuperAdmin,
      company: updatedUser.company,
      role: updatedUser.role,
    };
  }
}

