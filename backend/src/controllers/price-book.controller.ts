import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { PriceBookService } from '../services/price-book.service';

const service = new PriceBookService();

export class PriceBookController {
  async createPriceBook(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const priceBook = await service.createPriceBook({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, priceBook, 'Price book created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPriceBooks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        isStandard: req.query.isStandard ? req.query.isStandard === 'true' : undefined,
      };
      const result = await service.getPriceBooks(req.user.companyId, pagination, filters);
      sendPaginated(res, result.priceBooks, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPriceBookById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const priceBook = await service.getPriceBookById(req.params.id, req.user.companyId);
      sendSuccess(res, priceBook);
    } catch (error) {
      next(error);
    }
  }

  async updatePriceBook(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const priceBook = await service.updatePriceBook(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, priceBook, 'Price book updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePriceBook(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.deletePriceBook(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Price book deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addPriceBookEntry(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const entry = await service.addPriceBookEntry({
        ...req.body,
        priceBookId: req.params.priceBookId,
        companyId: req.user.companyId,
      });
      sendSuccess(res, entry, 'Price book entry added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removePriceBookEntry(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const { productId } = req.body;
      const result = await service.removePriceBookEntry(
        req.params.priceBookId,
        productId,
        req.user.companyId
      );
      sendSuccess(res, result, 'Price book entry removed successfully');
    } catch (error) {
      next(error);
    }
  }

  async assignPriceBook(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const assignment = await service.assignPriceBook({
        ...req.body,
        priceBookId: req.params.priceBookId,
        companyId: req.user.companyId,
      });
      sendSuccess(res, assignment, 'Price book assigned successfully');
    } catch (error) {
      next(error);
    }
  }

  async removePriceBookAssignment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const { entityType, entityId } = req.body;
      const result = await service.removePriceBookAssignment(
        req.params.priceBookId,
        entityType,
        entityId,
        req.user.companyId
      );
      sendSuccess(res, result, 'Price book assignment removed successfully');
    } catch (error) {
      next(error);
    }
  }
}

