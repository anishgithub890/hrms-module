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
    companyId: string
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
        })),
        skipDuplicates: true,
      });
    }

    // Return updated user permissions
    return this.getUserPermissions(userId, companyId);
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

