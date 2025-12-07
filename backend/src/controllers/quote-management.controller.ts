import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { QuoteManagementService } from '../services/quote-management.service';

const service = new QuoteManagementService();

export class QuoteManagementController {
  async createQuoteVersion(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const version = await service.createQuoteVersion({
        ...req.body,
        quoteId: req.params.quoteId,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, version, 'Quote version created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getQuoteVersions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const result = await service.getQuoteVersions(req.params.quoteId, req.user.companyId, pagination);
      sendPaginated(res, result.versions, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }
}

