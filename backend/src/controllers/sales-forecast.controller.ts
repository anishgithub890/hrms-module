import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { SalesForecastService } from '../services/sales-forecast.service';

const service = new SalesForecastService();

export class SalesForecastController {
  async createSalesForecast(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const forecast = await service.createSalesForecast({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, forecast, 'Sales forecast created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSalesForecasts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        period: req.query.period as string,
        status: req.query.status as string,
        forecastType: req.query.forecastType as string,
      };
      const result = await service.getSalesForecasts(req.user.companyId, pagination, filters);
      sendPaginated(res, result.forecasts, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSalesForecastById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const forecast = await service.getSalesForecastById(req.params.id, req.user.companyId);
      sendSuccess(res, forecast);
    } catch (error) {
      next(error);
    }
  }

  async updateSalesForecast(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const forecast = await service.updateSalesForecast(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, forecast, 'Sales forecast updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSalesForecast(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.deleteSalesForecast(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Sales forecast deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addSalesForecastItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const item = await service.addSalesForecastItem({
        ...req.body,
        forecastId: req.params.forecastId,
        companyId: req.user.companyId,
      });
      sendSuccess(res, item, 'Sales forecast item added successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateSalesForecastItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const item = await service.updateSalesForecastItem(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, item, 'Sales forecast item updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSalesForecastItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.deleteSalesForecastItem(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Sales forecast item deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addSalesForecastAdjustment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const adjustment = await service.addSalesForecastAdjustment({
        ...req.body,
        forecastId: req.params.forecastId,
        adjustedBy: req.user.id,
        companyId: req.user.companyId,
      });
      sendSuccess(res, adjustment, 'Sales forecast adjustment added successfully');
    } catch (error) {
      next(error);
    }
  }
}

