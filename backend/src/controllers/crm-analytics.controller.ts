import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { CRMAnalyticsService } from '../services/crm-analytics.service';

const service = new CRMAnalyticsService();

export class CRMAnalyticsController {
  // CRM Reports
  async createCrmReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const report = await service.createCrmReport({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, report, 'CRM report created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCrmReports(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        type: req.query.type as string,
        isPublic: req.query.isPublic !== undefined ? req.query.isPublic === 'true' : undefined,
      };
      const result = await service.getCrmReports(req.user.companyId, pagination, filters);
      sendPaginated(res, result.reports, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getCrmReportById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const report = await service.getCrmReportById(req.params.id, req.user.companyId);
      sendSuccess(res, report);
    } catch (error) {
      next(error);
    }
  }

  async updateCrmReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const report = await service.updateCrmReport(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, report, 'CRM report updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCrmReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteCrmReport(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'CRM report deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // CRM Dashboards
  async createCrmDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await service.createCrmDashboard({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, dashboard, 'CRM dashboard created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCrmDashboards(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isPublic: req.query.isPublic !== undefined ? req.query.isPublic === 'true' : undefined,
        isDefault: req.query.isDefault !== undefined ? req.query.isDefault === 'true' : undefined,
      };
      const result = await service.getCrmDashboards(req.user.companyId, pagination, filters);
      sendPaginated(res, result.dashboards, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getCrmDashboardById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await service.getCrmDashboardById(req.params.id, req.user.companyId);
      sendSuccess(res, dashboard);
    } catch (error) {
      next(error);
    }
  }

  async updateCrmDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await service.updateCrmDashboard(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, dashboard, 'CRM dashboard updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCrmDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteCrmDashboard(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'CRM dashboard deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // CRM Dashboard Widgets
  async createCrmDashboardWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await service.createCrmDashboardWidget({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, widget, 'CRM dashboard widget created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCrmDashboardWidgets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widgets = await service.getCrmDashboardWidgets(req.params.dashboardId, req.user.companyId);
      sendSuccess(res, widgets);
    } catch (error) {
      next(error);
    }
  }

  async getCrmDashboardWidgetById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await service.getCrmDashboardWidgetById(req.params.id, req.user.companyId);
      sendSuccess(res, widget);
    } catch (error) {
      next(error);
    }
  }

  async updateCrmDashboardWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widget = await service.updateCrmDashboardWidget(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, widget, 'CRM dashboard widget updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCrmDashboardWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteCrmDashboardWidget(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'CRM dashboard widget deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

