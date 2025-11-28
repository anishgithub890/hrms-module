import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class NotificationService {
  /**
   * Create a new notification
   */
  async createNotification(data: {
    title: string;
    message: string;
    type?: string;
    category?: string;
    priority?: string;
    isGlobal?: boolean;
    startDate?: Date;
    endDate?: Date;
    targetCompanyId?: string;
    createdById: string;
  }) {
    // Verify user is super admin
    const user = await prisma.user.findUnique({
      where: { id: data.createdById },
    });

    if (!user || !user.isSuperAdmin) {
      throw new AppError('Only super admins can create notifications', 403);
    }

    // Validate dates
    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      throw new AppError('Start date must be before end date', 400);
    }

    const notification = await prisma.notification.create({
      data: {
        title: data.title,
        message: data.message,
        type: data.type || 'info',
        category: data.category || 'general',
        priority: data.priority || 'normal',
        isGlobal: data.isGlobal || false,
        startDate: data.startDate,
        endDate: data.endDate,
        targetCompanyId: data.targetCompanyId,
        createdById: data.createdById,
        isActive: true,
      },
      include: {
        createdBy: {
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
          },
        },
      },
    });

    // Emit webhook - if global, emit to all; otherwise to specific company
    if (notification.isGlobal) {
      WebhookService.emitToAll('notification.created', 'notification', notification.id, notification);
    } else if (notification.targetCompanyId) {
      WebhookService.emit('notification.created', 'notification', notification.id, notification.targetCompanyId, notification);
    }

    return notification;
  }

  /**
   * Get active notifications for a user
   */
  async getActiveNotifications(companyId: string, userId: string) {
    const now = new Date();

    return await prisma.notification.findMany({
      where: {
        isActive: true,
        OR: [
          { isGlobal: true },
          { targetCompanyId: companyId },
        ],
        AND: [
          {
            OR: [
              { startDate: null },
              { startDate: { lte: now } },
            ],
          },
          {
            OR: [
              { endDate: null },
              { endDate: { gte: now } },
            ],
          },
        ],
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  /**
   * Get all notifications (for super admin)
   */
  async getAllNotifications(params?: PaginationParams & {
    isActive?: boolean;
    category?: string;
    isGlobal?: boolean;
  }) {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params?.isActive !== undefined) {
      where.isActive = params.isActive;
    }
    if (params?.category) {
      where.category = params.category;
    }
    if (params?.isGlobal !== undefined) {
      where.isGlobal = params.isGlobal;
    }

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        include: {
          createdBy: {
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
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update a notification
   */
  async updateNotification(
    notificationId: string,
    data: {
      title?: string;
      message?: string;
      type?: string;
      category?: string;
      priority?: string;
      isActive?: boolean;
      isGlobal?: boolean;
      startDate?: Date | null;
      endDate?: Date | null;
      targetCompanyId?: string | null;
    },
    userId: string
  ) {
    // Verify user is super admin
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isSuperAdmin) {
      throw new AppError('Only super admins can update notifications', 403);
    }

    // Validate dates
    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      throw new AppError('Start date must be before end date', 400);
    }

    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data,
      include: {
        createdBy: {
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
          },
        },
      },
    });

    // Emit webhook - if global, emit to all; otherwise to specific company
    if (notification.isGlobal) {
      WebhookService.emitToAll('notification.updated', 'notification', notification.id, notification);
    } else if (notification.targetCompanyId) {
      WebhookService.emit('notification.updated', 'notification', notification.id, notification.targetCompanyId, notification);
    }

    return notification;
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string, userId: string) {
    // Verify user is super admin
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isSuperAdmin) {
      throw new AppError('Only super admins can delete notifications', 403);
    }

    // Get notification before deleting to emit webhook
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    await prisma.notification.delete({
      where: { id: notificationId },
    });

    // Emit webhook - if global, emit to all; otherwise to specific company
    if (notification) {
      if (notification.isGlobal) {
        WebhookService.emitToAll('notification.deleted', 'notification', notification.id, { id: notification.id });
      } else if (notification.targetCompanyId) {
        WebhookService.emit('notification.deleted', 'notification', notification.id, notification.targetCompanyId, { id: notification.id });
      }
    }
  }
}

