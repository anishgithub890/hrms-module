import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { DashboardService } from '../services/dashboard.service';
import { sendSuccess, sendError } from '../utils/response';

const dashboardService = new DashboardService();

export class DashboardController {
  async createDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await dashboardService.createDashboard(req.body, req.user.companyId);
      sendSuccess(res, dashboard, 'Dashboard created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getDashboards(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboards = await dashboardService.getDashboards(req.user.companyId);
      sendSuccess(res, dashboards);
    } catch (error) {
      next(error);
    }
  }

  async getDashboardById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await dashboardService.getDashboardById(req.params.id, req.user.companyId);
      sendSuccess(res, dashboard);
    } catch (error) {
      next(error);
    }
  }

  async updateDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await dashboardService.updateDashboard(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, dashboard, 'Dashboard updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await dashboardService.deleteDashboard(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Dashboard deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async setDefaultDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await dashboardService.setDefaultDashboard(req.params.id, req.user.companyId);
      sendSuccess(res, dashboard, 'Default dashboard set successfully');
    } catch (error) {
      next(error);
    }
  }

  async addWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await dashboardService.addWidget(req.params.dashboardId, req.body, req.user.companyId, req.user.id);
      sendSuccess(res, widget, 'Widget added successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await dashboardService.updateWidget(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, widget, 'Widget updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await dashboardService.deleteWidget(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Widget deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const stats = await dashboardService.getDashboardStats(req.user.companyId);
      sendSuccess(res, stats);
    } catch (error) {
      next(error);
    }
  }
}

