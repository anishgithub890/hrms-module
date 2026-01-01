import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import bcrypt from 'bcryptjs';
import { CurrencyService } from './currency.service';

export class SuperAdminService {
  // Get system-wide statistics
  async getSystemStats() {
    const [
      totalCompanies,
      activeCompanies,
      totalUsers,
      activeUsers,
      totalApiKeys,
      activeApiKeys,
      companiesThisMonth,
      usersThisMonth,
    ] = await Promise.all([
      prisma.company.count({ where: { deletedAt: null } }),
      prisma.company.count({ where: { isActive: true, deletedAt: null } }),
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.apiKey.count(),
      prisma.apiKey.count({ where: { status: 'active' } }),
      prisma.company.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
          deletedAt: null,
        },
      }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
    ]);

    return {
      totalCompanies,
      activeCompanies,
      totalUsers,
      activeUsers,
      totalApiKeys,
      activeApiKeys,
      companiesThisMonth,
      usersThisMonth,
    };
  }

  // Get all users across all companies (Super Admin only)
  async getAllUsers(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {};

    if (filters.search) {
      where.OR = [
        { email: { contains: filters.search } },
        { firstName: { contains: filters.search } },
        { lastName: { contains: filters.search } },
      ];
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.companyId) {
      where.companyId = filters.companyId;
    }

    if (filters.isSuperAdmin !== undefined) {
      where.isSuperAdmin = filters.isSuperAdmin;
    }

    if (filters.isCompanyAdmin !== undefined) {
      where.isCompanyAdmin = filters.isCompanyAdmin;
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          company: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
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

  // Get user by ID (Super Admin can view any user)
  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        company: true,
        role: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  // Create user for any company (Super Admin only)
  async createUser(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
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

    // Verify role belongs to company
    const role = await prisma.role.findFirst({
      where: {
        id: data.roleId,
        companyId: data.companyId,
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

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        companyId: data.companyId,
        roleId: data.roleId,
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

    return user;
  }

  // Update user (Super Admin can update any user)
  async updateUser(id: string, data: {
    email?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    companyId?: string;
    roleId?: string;
    isActive?: boolean;
  }) {
    const user = await this.getUserById(id);

    // If updating email, check for duplicates
    if (data.email && data.email !== user.email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email: data.email,
          id: { not: id },
        },
      });

      if (existingEmail) {
        throw new AppError('User with this email already exists', 400);
      }
    }

    // If updating company, check user limit
    if (data.companyId && data.companyId !== user.companyId) {
      const company = await prisma.company.findUnique({
        where: { id: data.companyId },
      });

      if (!company) {
        throw new AppError('Company not found', 404);
      }

      if (company.currentUserCount >= company.maxUsers) {
        throw new AppError('Company user limit reached', 403);
      }
    }

    // If updating role, verify it belongs to the company
    if (data.roleId) {
      const targetCompanyId = data.companyId || user.companyId;
      const role = await prisma.role.findFirst({
        where: {
          id: data.roleId,
          companyId: targetCompanyId,
        },
      });

      if (!role) {
        throw new AppError('Role not found or does not belong to this company', 404);
      }

      // Update admin status based on role
      const isSuperAdmin = role.slug === 'super_admin';
      const isCompanyAdmin = role.slug === 'company_admin';
      data = { ...data, isSuperAdmin, isCompanyAdmin } as any;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data,
      include: {
        company: true,
        role: true,
      },
    });

    // Update company user counts if company changed
    if (data.companyId && data.companyId !== user.companyId) {
      await Promise.all([
        prisma.company.update({
          where: { id: user.companyId },
          data: { currentUserCount: { decrement: 1 } },
        }),
        prisma.company.update({
          where: { id: data.companyId },
          data: { currentUserCount: { increment: 1 } },
        }),
      ]);
    }

    return updatedUser;
  }

  // Delete user (Super Admin can delete any user except super admins)
  async deleteUser(id: string) {
    const user = await this.getUserById(id);

    if (user.isSuperAdmin) {
      throw new AppError('Cannot delete super admin user', 403);
    }

    await prisma.user.delete({
      where: { id },
    });

    // Update company user count
    await prisma.company.update({
      where: { id: user.companyId },
      data: {
        currentUserCount: {
          decrement: 1,
        },
      },
    });

    return { message: 'User deleted successfully' };
  }

  // Get all roles across all companies
  async getAllRoles(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {};

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { slug: { contains: filters.search } },
      ];
    }

    if (filters.companyId) {
      where.companyId = filters.companyId;
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [roles, total] = await Promise.all([
      prisma.role.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          company: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          _count: {
            select: {
              users: true,
            },
          },
        },
      }),
      prisma.role.count({ where }),
    ]);

    return { roles, total };
  }

  // Get all permissions
  async getAllPermissions(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {};

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { slug: { contains: filters.search } },
        { module: { contains: filters.search } },
      ];
    }

    if (filters.module) {
      where.module = filters.module;
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [permissions, total] = await Promise.all([
      prisma.permission.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          _count: {
            select: {
              rolePermissions: true,
              userPermissions: true,
              companyAdminPermissions: true,
            },
          },
        },
      }),
      prisma.permission.count({ where }),
    ]);

    return { permissions, total };
  }

  // Get roles for a specific company (for super admin)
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

  // Super Admin: Get all exchange rates (with pagination and filters)
  async getAllExchangeRates(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      isActive: filters.isActive !== undefined ? filters.isActive : true,
    };

    if (filters.fromCurrency) {
      where.fromCurrency = filters.fromCurrency;
    }

    if (filters.toCurrency) {
      where.toCurrency = filters.toCurrency;
    }

    if (filters.companyId !== undefined) {
      where.companyId = filters.companyId === 'global' ? null : filters.companyId;
    }

    if (filters.search) {
      where.OR = [
        { fromCurrency: { contains: filters.search } },
        { toCurrency: { contains: filters.search } },
        { source: { contains: filters.search } },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.effectiveDate = 'desc';
    }

    const [rates, total] = await Promise.all([
      prisma.currencyExchangeRate.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          company: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      }),
      prisma.currencyExchangeRate.count({ where }),
    ]);

    return { rates, total };
  }

  // Super Admin: Get exchange rate by ID
  async getExchangeRateById(id: string) {
    const rate = await prisma.currencyExchangeRate.findUnique({
      where: { id },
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

    if (!rate) {
      throw new AppError('Exchange rate not found', 404);
    }

    return rate;
  }

  // Super Admin: Create exchange rate for any company
  async createExchangeRate(data: {
    fromCurrency: string;
    toCurrency: string;
    rate: number;
    effectiveDate?: Date | string;
    source?: string;
    companyId?: string | null;
  }) {
    if (data.fromCurrency === data.toCurrency) {
      throw new AppError('From currency and to currency cannot be the same', 400);
    }

    if (data.rate <= 0) {
      throw new AppError('Exchange rate must be greater than 0', 400);
    }

    // If companyId is provided, verify company exists
    if (data.companyId) {
      const company = await prisma.company.findUnique({
        where: { id: data.companyId },
      });

      if (!company) {
        throw new AppError('Company not found', 404);
      }
    }

    // Convert effectiveDate string to Date if provided
    let effectiveDate: Date | undefined = undefined;
    if (data.effectiveDate) {
      if (typeof data.effectiveDate === 'string') {
        // If it's a date string, convert to Date and set to midnight to avoid timezone issues
        const date = new Date(data.effectiveDate);
        date.setHours(0, 0, 0, 0);
        effectiveDate = date;
      } else {
        effectiveDate = data.effectiveDate;
      }
    }

    const currencyService = new CurrencyService();
    return await currencyService.upsertExchangeRate({
      fromCurrency: data.fromCurrency,
      toCurrency: data.toCurrency,
      rate: data.rate,
      effectiveDate: effectiveDate,
      source: data.source || 'super_admin',
      companyId: data.companyId || undefined,
    });
  }

  // Super Admin: Update exchange rate
  async updateExchangeRate(id: string, data: {
    rate?: number;
    effectiveDate?: Date | string;
    source?: string;
    isActive?: boolean;
  }) {
    const rate = await prisma.currencyExchangeRate.findUnique({
      where: { id },
    });

    if (!rate) {
      throw new AppError('Exchange rate not found', 404);
    }

    if (data.rate !== undefined && data.rate <= 0) {
      throw new AppError('Exchange rate must be greater than 0', 400);
    }

    // Convert effectiveDate string to Date if provided
    let effectiveDate: Date | undefined = undefined;
    if (data.effectiveDate) {
      if (typeof data.effectiveDate === 'string') {
        // If it's a date string, convert to Date and set to midnight to avoid timezone issues
        const date = new Date(data.effectiveDate);
        date.setHours(0, 0, 0, 0);
        effectiveDate = date;
      } else {
        effectiveDate = data.effectiveDate;
      }
    }

    return await prisma.currencyExchangeRate.update({
      where: { id },
      data: {
        rate: data.rate !== undefined ? data.rate : undefined,
        effectiveDate: effectiveDate,
        source: data.source,
        isActive: data.isActive,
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
  }

  // Super Admin: Delete exchange rate
  async deleteExchangeRate(id: string) {
    const rate = await prisma.currencyExchangeRate.findUnique({
      where: { id },
    });

    if (!rate) {
      throw new AppError('Exchange rate not found', 404);
    }

    await prisma.currencyExchangeRate.delete({
      where: { id },
    });

    return { message: 'Exchange rate deleted successfully' };
  }

  // Super Admin: Get all companies for dropdown
  async getAllCompaniesForDropdown() {
    const companies = await prisma.company.findMany({
      where: {
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return companies;
  }

  // Super Admin: Get all audit logs across all companies
  async getAllAuditLogs(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {};

    if (filters.entityType) {
      where.entityType = filters.entityType;
    }

    if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.companyId) {
      where.companyId = filters.companyId;
    }

    if (filters.action) {
      where.action = filters.action;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [logs, total] = await Promise.all([
      prisma.editLog.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          company: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      }),
      prisma.editLog.count({ where }),
    ]);

    return { logs, total };
  }

  // Super Admin: Get companies with license information
  async getCompaniesWithLicenses(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      deletedAt: null,
    };

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { slug: { contains: filters.search } },
        { email: { contains: filters.search } },
      ];
    }

    if (filters.subscriptionPlan) {
      where.subscriptionPlan = filters.subscriptionPlan;
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.licenseExpired !== undefined) {
      if (filters.licenseExpired) {
        where.licenseExpiryDate = {
          lt: new Date(),
        };
      } else {
        where.OR = [
          { licenseExpiryDate: null },
          { licenseExpiryDate: { gte: new Date() } },
        ];
      }
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        select: {
          id: true,
          name: true,
          slug: true,
          email: true,
          phone: true,
          isActive: true,
          subscriptionPlan: true,
          licenseExpiryDate: true,
          maxUsers: true,
          currentUserCount: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.company.count({ where }),
    ]);

    return { companies, total };
  }

  // Super Admin: Get login/logout history with analytics
  async getLoginHistory(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {};

    if (filters.companyId) {
      where.user = {
        companyId: filters.companyId,
      };
    }

    if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.deviceType) {
      where.deviceType = filters.deviceType;
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [sessions, total] = await Promise.all([
      prisma.session.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              company: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      }),
      prisma.session.count({ where }),
    ]);

    return { sessions, total };
  }

  // Super Admin: Get login analytics (peak times, trends)
  async getLoginAnalytics(filters: any = {}) {
    const where: any = {};

    if (filters.companyId) {
      where.user = {
        companyId: filters.companyId,
      };
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    } else {
      // Default to last 30 days
      where.createdAt = {
        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      };
    }

    // Get all sessions for analytics
    const sessions = await prisma.session.findMany({
      where,
      select: {
        createdAt: true,
        lastActivityAt: true,
        isActive: true,
        deviceType: true,
        user: {
          select: {
            companyId: true,
          },
        },
      },
    });

    // Calculate peak hours (0-23)
    const hourlyCounts: { [key: number]: number } = {};
    for (let i = 0; i < 24; i++) {
      hourlyCounts[i] = 0;
    }

    sessions.forEach((session) => {
      const hour = new Date(session.createdAt).getHours();
      hourlyCounts[hour]++;
    });

    // Calculate peak days of week (0-6, Sunday = 0)
    const dayCounts: { [key: number]: number } = {};
    for (let i = 0; i < 7; i++) {
      dayCounts[i] = 0;
    }

    sessions.forEach((session) => {
      const day = new Date(session.createdAt).getDay();
      dayCounts[day]++;
    });

    // Calculate daily login counts (last 30 days)
    const dailyCounts: { [key: string]: number } = {};
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      dailyCounts[dateKey] = 0;
    }

    sessions.forEach((session) => {
      const dateKey = new Date(session.createdAt).toISOString().split('T')[0];
      if (dailyCounts[dateKey] !== undefined) {
        dailyCounts[dateKey]++;
      }
    });

    // Device type distribution
    const deviceCounts: { [key: string]: number } = {};
    sessions.forEach((session) => {
      const device = session.deviceType || 'unknown';
      deviceCounts[device] = (deviceCounts[device] || 0) + 1;
    });

    // Active vs inactive sessions
    const activeCount = sessions.filter((s) => s.isActive).length;
    const inactiveCount = sessions.length - activeCount;

    // Find peak hour
    const peakHour = Object.entries(hourlyCounts).reduce((a, b) =>
      hourlyCounts[parseInt(a[0])] > hourlyCounts[parseInt(b[0])] ? a : b
    )[0];

    // Find peak day
    const peakDay = Object.entries(dayCounts).reduce((a, b) =>
      dayCounts[parseInt(a[0])] > dayCounts[parseInt(b[0])] ? a : b
    )[0];

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    return {
      totalLogins: sessions.length,
      activeSessions: activeCount,
      inactiveSessions: inactiveCount,
      peakHour: parseInt(peakHour),
      peakDay: parseInt(peakDay),
      peakDayName: dayNames[parseInt(peakDay)],
      hourlyDistribution: hourlyCounts,
      dailyDistribution: dailyCounts,
      dayOfWeekDistribution: dayCounts,
      deviceDistribution: deviceCounts,
      averageLoginsPerDay: sessions.length / 30,
    };
  }
}

