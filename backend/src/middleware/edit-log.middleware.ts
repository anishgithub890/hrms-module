import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { EditLogService } from '../services/edit-log.service';

const editLogService = new EditLogService();

/**
 * Middleware to log changes after update operations
 * This should be called after the update operation completes
 */
export const logEditChanges = async (
  req: AuthRequest,
  _res: Response,
  _next: NextFunction,
  entityType: string,
  entityId: string,
  oldData: any,
  newData: any
) => {
  try {
    if (!req.user) {
      return;
    }

    const changes = editLogService.compareObjects(oldData, newData);

    if (Object.keys(changes).length > 0) {
      await editLogService.logChange({
        entityType,
        entityId,
        action: 'update',
        changes,
        companyId: req.user.companyId,
        userId: req.user.id,
        ipAddress: req.ip || req.headers['x-forwarded-for'] as string,
        userAgent: req.headers['user-agent'],
      });
    }
  } catch (error) {
    // Don't throw error, just log it
    console.error('Error logging edit changes:', error);
  }
};

/**
 * Middleware to log create operations
 */
export const logCreate = async (
  req: AuthRequest,
  entityType: string,
  entityId: string,
  data: any
) => {
  try {
    if (!req.user) {
      return;
    }

    await editLogService.logChange({
      entityType,
      entityId,
      action: 'create',
      newValue: JSON.stringify(data),
      changes: { created: data },
      companyId: req.user.companyId,
      userId: req.user.id,
      ipAddress: req.ip || req.headers['x-forwarded-for'] as string,
      userAgent: req.headers['user-agent'],
    });
  } catch (error) {
    console.error('Error logging create:', error);
  }
};

/**
 * Middleware to log delete operations
 */
export const logDelete = async (
  req: AuthRequest,
  entityType: string,
  entityId: string,
  data: any
) => {
  try {
    if (!req.user) {
      return;
    }

    await editLogService.logChange({
      entityType,
      entityId,
      action: 'delete',
      oldValue: JSON.stringify(data),
      changes: { deleted: data },
      companyId: req.user.companyId,
      userId: req.user.id,
      ipAddress: req.ip || req.headers['x-forwarded-for'] as string,
      userAgent: req.headers['user-agent'],
    });
  } catch (error) {
    console.error('Error logging delete:', error);
  }
};

