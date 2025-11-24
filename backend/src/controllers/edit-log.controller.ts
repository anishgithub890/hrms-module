import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { EditLogService } from '../services/edit-log.service';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';

const editLogService = new EditLogService();

export class EditLogController {
  async getEntityLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { entityType, entityId } = req.params;
      const pagination = getPaginationParams(req.query);

      const { logs, total } = await editLogService.getEntityLogs(
        entityType,
        entityId,
        req.user.companyId,
        pagination
      );

      sendPaginated(res, logs, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getCompanyLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.entityType) filters.entityType = req.query.entityType;
      if (req.query.userId) filters.userId = req.query.userId;
      if (req.query.action) filters.action = req.query.action;
      if (req.query.startDate) filters.startDate = req.query.startDate;
      if (req.query.endDate) filters.endDate = req.query.endDate;

      const { logs, total } = await editLogService.getCompanyLogs(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, logs, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getLogById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const log = await editLogService.getLogById(req.params.id, req.user.companyId);
      sendSuccess(res, log);
    } catch (error) {
      next(error);
    }
  }
}

