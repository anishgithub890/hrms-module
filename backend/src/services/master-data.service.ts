import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class MasterDataService {
  // ==================== ACTIVITY SOURCES ====================
  async createActivitySource(data: any, companyId: string) {
    return await prisma.activitySource.create({
      data: {
        ...data,
        companyId,
      },
    });
  }

  async getActivitySources(companyId: string) {
    return await prisma.activitySource.findMany({
      where: { companyId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async updateActivitySource(id: string, data: any, companyId: string) {
    const source = await prisma.activitySource.findFirst({
      where: { id, companyId },
    });

    if (!source) {
      throw new AppError('Activity source not found', 404);
    }

    return await prisma.activitySource.update({
      where: { id },
      data,
    });
  }

  async deleteActivitySource(id: string, companyId: string) {
    const source = await prisma.activitySource.findFirst({
      where: { id, companyId },
    });

    if (!source) {
      throw new AppError('Activity source not found', 404);
    }

    await prisma.activitySource.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // ==================== STATUSES ====================
  async createStatus(data: any, companyId: string) {
    return await prisma.status.create({
      data: {
        ...data,
        companyId,
      },
    });
  }

  async getStatuses(companyId: string, type?: string) {
    const where: any = { companyId, isActive: true };
    if (type) where.type = type;

    return await prisma.status.findMany({
      where,
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async updateStatus(id: string, data: any, companyId: string) {
    const status = await prisma.status.findFirst({
      where: { id, companyId },
    });

    if (!status) {
      throw new AppError('Status not found', 404);
    }

    return await prisma.status.update({
      where: { id },
      data,
    });
  }

  async deleteStatus(id: string, companyId: string) {
    const status = await prisma.status.findFirst({
      where: { id, companyId },
    });

    if (!status) {
      throw new AppError('Status not found', 404);
    }

    await prisma.status.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // ==================== CUSTOM FIELDS ====================
  async createCustomField(data: any, companyId: string) {
    return await prisma.customField.create({
      data: {
        ...data,
        companyId,
      },
    });
  }

  async getCustomFields(companyId: string, entityType?: string) {
    const where: any = { companyId };
    if (entityType) where.entityType = entityType;

    return await prisma.customField.findMany({
      where,
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async updateCustomField(id: string, data: any, companyId: string) {
    const field = await prisma.customField.findFirst({
      where: { id, companyId },
    });

    if (!field) {
      throw new AppError('Custom field not found', 404);
    }

    return await prisma.customField.update({
      where: { id },
      data,
    });
  }

  async deleteCustomField(id: string, companyId: string) {
    const field = await prisma.customField.findFirst({
      where: { id, companyId },
    });

    if (!field) {
      throw new AppError('Custom field not found', 404);
    }

    await prisma.customField.delete({ where: { id } });
  }
}

