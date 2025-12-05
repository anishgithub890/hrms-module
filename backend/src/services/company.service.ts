import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';

export class CompanyService {
  // Super Admin: Create a new company (license holder)
  async createCompany(data: {
    name: string;
    slug: string;
    email: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    maxUsers: number; // User limit set by super admin
    subscriptionPlan: string;
    licenseExpiryDate?: Date;
  }) {
    // Check if slug already exists
    const existingCompany = await prisma.company.findUnique({
      where: { slug: data.slug },
    });

    if (existingCompany) {
      throw new AppError('Company with this slug already exists', 400);
    }

    // Check if email already exists
    const existingEmail = await prisma.company.findFirst({
      where: { email: data.email },
    });

    if (existingEmail) {
      throw new AppError('Company with this email already exists', 400);
    }

    // Create company
    const company = await prisma.company.create({
      data: {
        ...data,
        currentUserCount: 0,
        isActive: true,
        editLogEnabled: false,
      },
    });

    return company;
  }

  // Super Admin: Get all companies
  async getCompanies(pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { ...filters };

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { email: { contains: filters.search } },
        { slug: { contains: filters.search } },
      ];
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.subscriptionPlan) {
      where.subscriptionPlan = filters.subscriptionPlan;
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
        include: {
          _count: {
            select: {
              users: true,
            },
          },
        },
      }),
      prisma.company.count({ where }),
    ]);

    return { companies, total };
  }

  // Super Admin: Get company by ID (including deleted companies)
  async getCompanyById(id: string, includeDeleted: boolean = false) {
    const where: any = { id };
    if (!includeDeleted) {
      where.deletedAt = null;
    }

    const company = await prisma.company.findUnique({
      where,
      include: {
        _count: {
          select: {
            users: true,
            roles: true,
          },
        },
      },
    });

    if (!company) {
      throw new AppError('Company not found', 404);
    }

    return company;
  }

  // Super Admin: Update company (including user limit)
  async updateCompany(id: string, data: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    maxUsers?: number; // Super admin can change user limit
    subscriptionPlan?: string;
    licenseExpiryDate?: Date;
    isActive?: boolean;
  }) {
    const company = await this.getCompanyById(id);

    // If updating maxUsers, ensure it's not less than current user count
    if (data.maxUsers !== undefined && data.maxUsers < company.currentUserCount) {
      throw new AppError(
        `Cannot set maxUsers to ${data.maxUsers}. Company already has ${company.currentUserCount} users.`,
        400
      );
    }

    // If updating email, check for duplicates
    if (data.email && data.email !== company.email) {
      const existingEmail = await prisma.company.findFirst({
        where: {
          email: data.email,
          id: { not: id },
        },
      });

      if (existingEmail) {
        throw new AppError('Company with this email already exists', 400);
      }
    }

    const updatedCompany = await prisma.company.update({
      where: { id },
      data,
    });

    return updatedCompany;
  }

  // Super Admin: Activate company
  async activateCompany(id: string) {
    const company = await this.getCompanyById(id);

    if (company.isActive) {
      throw new AppError('Company is already active', 400);
    }

    const activatedCompany = await prisma.company.update({
      where: { id },
      data: { isActive: true },
      include: {
        _count: {
          select: {
            users: true,
            employees: true,
            leads: true,
            contacts: true,
            deals: true,
            accounts: true,
          },
        },
      },
    });

    return activatedCompany;
  }

  // Super Admin: Deactivate company
  async deactivateCompany(id: string) {
    const company = await this.getCompanyById(id);

    // Check if it's the super admin company
    if (company.slug === 'super-admin') {
      throw new AppError('Cannot deactivate super admin company', 403);
    }

    if (!company.isActive) {
      throw new AppError('Company is already inactive', 400);
    }

    const deactivatedCompany = await prisma.company.update({
      where: { id },
      data: { isActive: false },
      include: {
        _count: {
          select: {
            users: true,
            employees: true,
            leads: true,
            contacts: true,
            deals: true,
            accounts: true,
          },
        },
      },
    });

    return deactivatedCompany;
  }

  // Super Admin: Delete company (soft delete - move to trash)
  async deleteCompany(id: string) {
    const company = await this.getCompanyById(id, true); // Include deleted companies

    // Check if it's the super admin company
    if (company.slug === 'super-admin') {
      throw new AppError('Cannot delete super admin company', 403);
    }

    // Check if already deleted
    if (company.deletedAt) {
      throw new AppError('Company is already deleted', 400);
    }

    // Soft delete - set deletedAt timestamp
    const deletedCompany = await prisma.company.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false, // Also deactivate when deleted
      },
    });

    return deletedCompany;
  }

  // Super Admin: Restore company from trash
  async restoreCompany(id: string) {
    const company = await prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      throw new AppError('Company not found', 404);
    }

    if (!company.deletedAt) {
      throw new AppError('Company is not deleted', 400);
    }

    const restoredCompany = await prisma.company.update({
      where: { id },
      data: {
        deletedAt: null,
        isActive: true, // Reactivate when restored
      },
      include: {
        _count: {
          select: {
            users: true,
            employees: true,
            leads: true,
            contacts: true,
            deals: true,
            accounts: true,
          },
        },
      },
    });

    return restoredCompany;
  }

  // Super Admin: Permanently delete company (hard delete)
  async permanentlyDeleteCompany(id: string) {
    const company = await this.getCompanyById(id, true); // Include deleted companies

    // Check if it's the super admin company
    if (company.slug === 'super-admin') {
      throw new AppError('Cannot delete super admin company', 403);
    }

    // Check if company is in trash
    if (!company.deletedAt) {
      throw new AppError('Company must be deleted first before permanent deletion', 400);
    }

    await prisma.company.delete({
      where: { id },
    });

    return { message: 'Company permanently deleted' };
  }

  // Company Admin: Get own company details
  async getMyCompany(companyId: string) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        _count: {
          select: {
            users: true,
            employees: true,
            leads: true,
            contacts: true,
            deals: true,
            accounts: true,
          },
        },
      },
    });

    if (!company) {
      throw new AppError('Company not found', 404);
    }

    return company;
  }

  // Company Admin: Update own company (limited fields)
  async updateMyCompany(companyId: string, data: {
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    website?: string;
    logo?: string;
    taxId?: string;
    currency?: string;
  }) {
    const company = await prisma.company.update({
      where: { id: companyId },
      data,
    });

    return company;
  }
}

