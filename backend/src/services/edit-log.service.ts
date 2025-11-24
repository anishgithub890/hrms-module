import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';

export class EditLogService {
  /**
   * Log a change to an entity
   */
  async logChange(data: {
    entityType: string;
    entityId: string;
    action: 'create' | 'update' | 'delete';
    fieldName?: string;
    oldValue?: any;
    newValue?: any;
    changes?: any;
    companyId: string;
    userId: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    // Check if edit logging is enabled for the company
    const company = await prisma.company.findUnique({
      where: { id: data.companyId },
      select: { editLogEnabled: true },
    });

    if (!company || !company.editLogEnabled) {
      return null; // Edit logging is disabled, skip logging
    }

    // Convert values to strings for storage
    const oldValueStr = data.oldValue !== undefined && data.oldValue !== null
      ? typeof data.oldValue === 'object' ? JSON.stringify(data.oldValue) : String(data.oldValue)
      : null;

    const newValueStr = data.newValue !== undefined && data.newValue !== null
      ? typeof data.newValue === 'object' ? JSON.stringify(data.newValue) : String(data.newValue)
      : null;

    return await prisma.editLog.create({
      data: {
        entityType: data.entityType,
        entityId: data.entityId,
        action: data.action,
        fieldName: data.fieldName,
        oldValue: oldValueStr,
        newValue: newValueStr,
        changes: data.changes,
        companyId: data.companyId,
        userId: data.userId,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Get edit logs for a specific entity
   */
  async getEntityLogs(
    entityType: string,
    entityId: string,
    companyId: string,
    pagination: PaginationParams
  ) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where = {
      entityType,
      entityId,
      companyId,
    };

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
        },
      }),
      prisma.editLog.count({ where }),
    ]);

    return { logs, total };
  }

  /**
   * Get all edit logs for a company
   */
  async getCompanyLogs(
    companyId: string,
    pagination: PaginationParams,
    filters: any = {}
  ) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    if (filters.entityType) {
      where.entityType = filters.entityType;
    }

    if (filters.userId) {
      where.userId = filters.userId;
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
        },
      }),
      prisma.editLog.count({ where }),
    ]);

    return { logs, total };
  }

  /**
   * Get edit log by ID
   */
  async getLogById(id: string, companyId: string) {
    const log = await prisma.editLog.findFirst({
      where: { id, companyId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!log) {
      throw new AppError('Edit log not found', 404);
    }

    return log;
  }

  /**
   * Compare two objects and return changes
   */
  compareObjects(oldObj: any, newObj: any): any {
    const changes: any = {};
    const allKeys = new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]);

    for (const key of allKeys) {
      const oldValue = oldObj?.[key];
      const newValue = newObj?.[key];

      // Skip certain fields
      if (['updatedAt', 'createdAt', 'id'].includes(key)) {
        continue;
      }

      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        changes[key] = {
          old: oldValue,
          new: newValue,
        };
      }
    }

    return changes;
  }
}

