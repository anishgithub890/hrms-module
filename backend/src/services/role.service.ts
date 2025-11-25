import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class RoleService {
  async getRoles(companyId: string) {
    const roles = await prisma.role.findMany({
      where: {
        companyId,
      },
      orderBy: {
        name: 'asc',
      },
      include: {
        _count: {
          select: {
            users: true,
            permissions: true,
          },
        },
      },
    });

    return roles;
  }

  async getRoleById(id: string, companyId: string) {
    const role = await prisma.role.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!role) {
      throw new AppError('Role not found', 404);
    }

    return role;
  }

  async createRole(data: {
    name: string;
    slug?: string;
    description?: string;
    permissionIds?: string[];
  }, companyId: string) {
    // Generate unique slug from name (slug is optional, will be auto-generated)
    let uniqueSlug = data.slug || this.generateSlugFromName(data.name);
    
    // Check if slug already exists for this company
    let existingRole = await prisma.role.findFirst({
      where: {
        companyId,
        slug: uniqueSlug,
      },
    });

    // If slug exists, generate a unique one
    if (existingRole) {
      let counter = 1;
      let baseSlug = uniqueSlug;
      while (existingRole) {
        uniqueSlug = `${baseSlug}-${counter}`;
        existingRole = await prisma.role.findFirst({
          where: {
            companyId,
            slug: uniqueSlug,
          },
        });
        counter++;
      }
    }

    // Create role - automatically associated with the provided companyId
    const role = await prisma.role.create({
      data: {
        name: data.name,
        slug: uniqueSlug,
        description: data.description,
        companyId, // Automatically set from authenticated user's company
        isSystem: false,
      },
      include: {
        _count: {
          select: {
            users: true,
            permissions: true,
          },
        },
      },
    });

    // Assign permissions if provided
    if (data.permissionIds && data.permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: data.permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
        skipDuplicates: true,
      });
    }

    return this.getRoleById(role.id, companyId);
  }

  async updateRole(id: string, data: {
    name?: string;
    slug?: string;
    description?: string;
    permissionIds?: string[];
  }, companyId: string) {
    // Check if role exists and belongs to company
    const role = await prisma.role.findFirst({
      where: {
        id,
        companyId,
      },
    });

    if (!role) {
      throw new AppError('Role not found', 404);
    }

    // Check if it's a system role
    if (role.isSystem) {
      throw new AppError('System roles cannot be modified', 403);
    }

    // Check if slug is being changed and already exists
    if (data.slug && data.slug !== role.slug) {
      const existingRole = await prisma.role.findFirst({
        where: {
          companyId,
          slug: data.slug,
          id: { not: id },
        },
      });

      if (existingRole) {
        throw new AppError('Role with this slug already exists', 400);
      }
    }

    // Update role
    await prisma.role.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
      },
    });

    // Update permissions if provided
    if (data.permissionIds !== undefined) {
      // Delete existing permissions
      await prisma.rolePermission.deleteMany({
        where: { roleId: id },
      });

      // Add new permissions
      if (data.permissionIds.length > 0) {
        await prisma.rolePermission.createMany({
          data: data.permissionIds.map((permissionId) => ({
            roleId: id,
            permissionId,
          })),
          skipDuplicates: true,
        });
      }
    }

    return this.getRoleById(id, companyId);
  }

  async deleteRole(id: string, companyId: string) {
    // Check if role exists and belongs to company
    const role = await prisma.role.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!role) {
      throw new AppError('Role not found', 404);
    }

    // Check if it's a system role
    if (role.isSystem) {
      throw new AppError('System roles cannot be deleted', 403);
    }

    // Check if role has users assigned
    if (role._count.users > 0) {
      throw new AppError('Cannot delete role with assigned users', 400);
    }

    // Delete role (permissions will be cascade deleted)
    await prisma.role.delete({
      where: { id },
    });

    return { success: true };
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

  private generateSlugFromName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}

