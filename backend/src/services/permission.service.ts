import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class PermissionService {
  async getUserPermissions(userId: string, companyId: string) {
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

    // Get user's direct permissions
    const userPermissions = await prisma.userPermission.findMany({
      where: { userId },
      include: {
        permission: true,
      },
    });

    return userPermissions.map((up) => up.permission);
  }

  async updateUserPermissions(
    userId: string,
    permissionIds: string[],
    companyId: string,
    assignedBy?: string // User ID who is assigning (for audit trail)
  ) {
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

    // Verify all permissions exist
    const permissions = await prisma.permission.findMany({
      where: {
        id: { in: permissionIds },
      },
    });

    if (permissions.length !== permissionIds.length) {
      throw new AppError('One or more permissions not found', 400);
    }

    // Delete existing user permissions
    await prisma.userPermission.deleteMany({
      where: { userId },
    });

    // Add new permissions
    if (permissionIds.length > 0) {
      await prisma.userPermission.createMany({
        data: permissionIds.map((permissionId) => ({
          userId,
          permissionId,
          assignedBy: assignedBy || null,
        })),
        skipDuplicates: true,
      });
    }

    // Return updated user permissions
    return this.getUserPermissions(userId, companyId);
  }

  /**
   * Get permissions available to a Company Admin (permissions assigned by Super Admin)
   */
  async getCompanyAdminPermissions(adminId: string, companyId: string) {
    const adminPermissions = await prisma.companyAdminPermission.findMany({
      where: {
        companyId,
        adminId,
      },
      include: {
        permission: true,
      },
    });

    return adminPermissions.map((ap) => ap.permission);
  }

  /**
   * Update Company Admin permissions (only Super Admin can do this)
   */
  async updateCompanyAdminPermissions(
    adminId: string,
    companyId: string,
    permissionIds: string[],
    assignedBy: string // Super Admin ID
  ) {
    // Verify admin belongs to company and is a company admin
    const admin = await prisma.user.findFirst({
      where: {
        id: adminId,
        companyId,
        isCompanyAdmin: true,
      },
    });

    if (!admin) {
      throw new AppError('Company admin not found', 404);
    }

    // Verify all permissions exist
    const permissions = await prisma.permission.findMany({
      where: {
        id: { in: permissionIds },
      },
    });

    if (permissions.length !== permissionIds.length) {
      throw new AppError('One or more permissions not found', 400);
    }

    // Delete existing company admin permissions
    await prisma.companyAdminPermission.deleteMany({
      where: {
        companyId,
        adminId,
      },
    });

    // Add new permissions
    if (permissionIds.length > 0) {
      await prisma.companyAdminPermission.createMany({
        data: permissionIds.map((permissionId) => ({
          companyId,
          adminId,
          permissionId,
          assignedBy,
        })),
        skipDuplicates: true,
      });
    }

    return this.getCompanyAdminPermissions(adminId, companyId);
  }

  /**
   * Create a new permission (only Super Admin can do this)
   */
  async createPermission(
    name: string,
    slug: string,
    module: string,
    description?: string
  ) {
    // Check if permission already exists
    const existing = await prisma.permission.findFirst({
      where: {
        OR: [{ name }, { slug }],
      },
    });

    if (existing) {
      throw new AppError('Permission with this name or slug already exists', 400);
    }

    const permission = await prisma.permission.create({
      data: {
        name,
        slug,
        module,
        description,
        createdBySuperAdmin: true,
      },
    });

    return permission;
  }

  /**
   * Check if a Company Admin has a specific permission
   */
  async companyAdminHasPermission(
    adminId: string,
    companyId: string,
    permissionSlug: string
  ): Promise<boolean> {
    const hasPermission = await prisma.companyAdminPermission.findFirst({
      where: {
        companyId,
        adminId,
        permission: {
          slug: permissionSlug,
        },
      },
    });

    return !!hasPermission;
  }

  async getPermissions() {
    const permissions = await prisma.permission.findMany({
      orderBy: [
        { module: 'asc' },
        { name: 'asc' },
      ],
    });

    return permissions;
  }

  async getUserWithPermissions(userId: string, companyId: string) {
    // Verify user belongs to company
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId,
      },
      include: {
        userPermissions: {
          include: {
            permission: true,
          },
        },
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }
}

