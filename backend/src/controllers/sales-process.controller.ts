import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { SalesProcessService } from '../services/sales-process.service';

const service = new SalesProcessService();

export class SalesProcessController {
  // Sales Process
  async createSalesProcess(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const process = await service.createSalesProcess({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, process, 'Sales process created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSalesProcesses(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        entityType: req.query.entityType as string,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
        isDefault: req.query.isDefault !== undefined ? req.query.isDefault === 'true' : undefined,
      };
      const result = await service.getSalesProcesses(req.user.companyId, pagination, filters);
      sendPaginated(res, result.processes, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getSalesProcessById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const process = await service.getSalesProcessById(req.params.id, req.user.companyId);
      sendSuccess(res, process);
    } catch (error) {
      next(error);
    }
  }

  async updateSalesProcess(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const process = await service.updateSalesProcess(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, process, 'Sales process updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSalesProcess(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteSalesProcess(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Sales process deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Sales Process Stages
  async createSalesProcessStage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const stage = await service.createSalesProcessStage({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, stage, 'Sales process stage created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSalesProcessStages(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const stages = await service.getSalesProcessStages(req.params.processId, req.user.companyId);
      sendSuccess(res, stages);
    } catch (error) {
      next(error);
    }
  }

  async getSalesProcessStageById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const stage = await service.getSalesProcessStageById(req.params.id, req.user.companyId);
      sendSuccess(res, stage);
    } catch (error) {
      next(error);
    }
  }

  async updateSalesProcessStage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const stage = await service.updateSalesProcessStage(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, stage, 'Sales process stage updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSalesProcessStage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteSalesProcessStage(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Sales process stage deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

