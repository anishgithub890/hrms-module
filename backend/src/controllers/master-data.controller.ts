import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { MasterDataService } from '../services/master-data.service';
import { sendSuccess, sendError } from '../utils/response';

const masterDataService = new MasterDataService();

export class MasterDataController {
  // Activity Sources
  async createActivitySource(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const source = await masterDataService.createActivitySource(req.body, req.user.companyId);
      sendSuccess(res, source, 'Activity source created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getActivitySources(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const sources = await masterDataService.getActivitySources(req.user.companyId);
      sendSuccess(res, sources);
    } catch (error) {
      next(error);
    }
  }

  async updateActivitySource(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const source = await masterDataService.updateActivitySource(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, source, 'Activity source updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteActivitySource(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await masterDataService.deleteActivitySource(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Activity source deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Statuses
  async createStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const status = await masterDataService.createStatus(req.body, req.user.companyId);
      sendSuccess(res, status, 'Status created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getStatuses(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const statuses = await masterDataService.getStatuses(req.user.companyId, req.query.type as string);
      sendSuccess(res, statuses);
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const status = await masterDataService.updateStatus(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, status, 'Status updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await masterDataService.deleteStatus(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Status deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Custom Fields
  async createCustomField(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const field = await masterDataService.createCustomField(req.body, req.user.companyId);
      sendSuccess(res, field, 'Custom field created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getCustomFields(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const fields = await masterDataService.getCustomFields(req.user.companyId, req.query.entityType as string);
      sendSuccess(res, fields);
    } catch (error) {
      next(error);
    }
  }

  async updateCustomField(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const field = await masterDataService.updateCustomField(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, field, 'Custom field updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCustomField(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await masterDataService.deleteCustomField(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Custom field deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

