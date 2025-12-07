import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { PeopleAnalyticsService } from '../services/people-analytics.service';

const service = new PeopleAnalyticsService();

export class PeopleAnalyticsController {
  // People Analytics Reports
  async createPeopleAnalyticsReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const report = await service.createPeopleAnalyticsReport({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, report, 'People analytics report created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPeopleAnalyticsReports(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        type: req.query.type as string,
        isPublic: req.query.isPublic !== undefined ? req.query.isPublic === 'true' : undefined,
      };
      const result = await service.getPeopleAnalyticsReports(req.user.companyId, pagination, filters);
      sendPaginated(res, result.reports, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getPeopleAnalyticsReportById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const report = await service.getPeopleAnalyticsReportById(req.params.id, req.user.companyId);
      sendSuccess(res, report);
    } catch (error) {
      next(error);
    }
  }

  async updatePeopleAnalyticsReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const report = await service.updatePeopleAnalyticsReport(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, report, 'People analytics report updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePeopleAnalyticsReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deletePeopleAnalyticsReport(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'People analytics report deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // People Analytics Dashboards
  async createPeopleAnalyticsDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await service.createPeopleAnalyticsDashboard({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, dashboard, 'People analytics dashboard created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPeopleAnalyticsDashboards(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isPublic: req.query.isPublic !== undefined ? req.query.isPublic === 'true' : undefined,
        isDefault: req.query.isDefault !== undefined ? req.query.isDefault === 'true' : undefined,
      };
      const result = await service.getPeopleAnalyticsDashboards(req.user.companyId, pagination, filters);
      sendPaginated(res, result.dashboards, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getPeopleAnalyticsDashboardById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await service.getPeopleAnalyticsDashboardById(req.params.id, req.user.companyId);
      sendSuccess(res, dashboard);
    } catch (error) {
      next(error);
    }
  }

  async updatePeopleAnalyticsDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await service.updatePeopleAnalyticsDashboard(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, dashboard, 'People analytics dashboard updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePeopleAnalyticsDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deletePeopleAnalyticsDashboard(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'People analytics dashboard deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // People Analytics Widgets
  async createPeopleAnalyticsWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await service.createPeopleAnalyticsWidget({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, widget, 'People analytics widget created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPeopleAnalyticsWidgets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widgets = await service.getPeopleAnalyticsWidgets(req.params.dashboardId, req.user.companyId);
      sendSuccess(res, widgets);
    } catch (error) {
      next(error);
    }
  }

  async getPeopleAnalyticsWidgetById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await service.getPeopleAnalyticsWidgetById(req.params.id, req.user.companyId);
      sendSuccess(res, widget);
    } catch (error) {
      next(error);
    }
  }

  async updatePeopleAnalyticsWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await service.updatePeopleAnalyticsWidget(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, widget, 'People analytics widget updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePeopleAnalyticsWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deletePeopleAnalyticsWidget(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'People analytics widget deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

