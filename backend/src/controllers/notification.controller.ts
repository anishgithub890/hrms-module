import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { NotificationService } from '../services/notification.service';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';

const notificationService = new NotificationService();

export class NotificationController {
  async createNotification(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const {
        title,
        message,
        type,
        category,
        priority,
        isGlobal,
        startDate,
        endDate,
        targetCompanyId,
      } = req.body;

      if (!title || !message) {
        return sendError(res, 'Title and message are required', 400);
      }

      const notification = await notificationService.createNotification({
        title,
        message,
        type,
        category,
        priority,
        isGlobal,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        targetCompanyId,
        createdById: req.user.id,
      });

      sendSuccess(res, notification, 'Notification created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getActiveNotifications(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const notifications = await notificationService.getActiveNotifications(
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, notifications, 'Active notifications retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getAllNotifications(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};
      
      if (req.query.isActive !== undefined) {
        filters.isActive = req.query.isActive === 'true';
      }
      if (req.query.category) {
        filters.category = req.query.category;
      }
      if (req.query.isGlobal !== undefined) {
        filters.isGlobal = req.query.isGlobal === 'true';
      }

      const result = await notificationService.getAllNotifications({
        ...pagination,
        ...filters,
      });
      sendPaginated(res, result.data, result.pagination, 'Notifications retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateNotification(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const {
        title,
        message,
        type,
        category,
        priority,
        isActive,
        isGlobal,
        startDate,
        endDate,
        targetCompanyId,
      } = req.body;

      const updateData: any = {};
      if (title !== undefined) updateData.title = title;
      if (message !== undefined) updateData.message = message;
      if (type !== undefined) updateData.type = type;
      if (category !== undefined) updateData.category = category;
      if (priority !== undefined) updateData.priority = priority;
      if (isActive !== undefined) updateData.isActive = isActive;
      if (isGlobal !== undefined) updateData.isGlobal = isGlobal;
      if (startDate !== undefined) updateData.startDate = startDate ? new Date(startDate) : null;
      if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;
      if (targetCompanyId !== undefined) updateData.targetCompanyId = targetCompanyId || null;

      const notification = await notificationService.updateNotification(
        req.params.id,
        updateData,
        req.user.id
      );
      sendSuccess(res, notification, 'Notification updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteNotification(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await notificationService.deleteNotification(req.params.id, req.user.id);
      sendSuccess(res, null, 'Notification deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

