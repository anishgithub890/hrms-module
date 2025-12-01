import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { DashboardService } from '../services/dashboard.service';
import { sendSuccess, sendError } from '../utils/response';

const dashboardService = new DashboardService();

export class DashboardController {
  async createDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can create dashboards
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can create dashboards', 403);
      }

      const dashboard = await dashboardService.createDashboard(req.body, req.user.companyId);
      sendSuccess(res, dashboard, 'Dashboard created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async createTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only super admins can create templates
      if (!req.user.isSuperAdmin) {
        return sendError(res, 'Only super admins can create dashboard templates', 403);
      }

      const dashboard = await dashboardService.createTemplate(req.body);
      sendSuccess(res, dashboard, 'Dashboard template created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getTemplates(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const templates = await dashboardService.getTemplates();
      sendSuccess(res, templates);
    } catch (error) {
      next(error);
    }
  }

  async selectTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can select templates
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can select dashboard templates', 403);
      }

      const dashboard = await dashboardService.selectTemplate(
        req.params.templateId,
        req.user.companyId
      );
      sendSuccess(res, dashboard, 'Dashboard template selected successfully', 201);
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
      
      // Only company admins and super admins can update dashboards
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can update dashboards', 403);
      }

      const dashboard = await dashboardService.updateDashboard(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, dashboard, 'Dashboard updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can delete dashboards
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can delete dashboards', 403);
      }

      await dashboardService.deleteDashboard(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Dashboard deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async setDefaultDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can set default dashboard
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can set default dashboard', 403);
      }

      const dashboard = await dashboardService.setDefaultDashboard(req.params.id, req.user.companyId);
      sendSuccess(res, dashboard, 'Default dashboard set successfully');
    } catch (error) {
      next(error);
    }
  }

  async getDefaultDashboard(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const dashboard = await dashboardService.getDefaultDashboard(req.user.companyId);
      sendSuccess(res, dashboard);
    } catch (error) {
      next(error);
    }
  }

  async updateWidgetLayout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can update widget layouts
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can update widget layouts', 403);
      }

      const { widgets } = req.body;
      if (!Array.isArray(widgets)) {
        return sendError(res, 'Widgets must be an array', 400);
      }

      const dashboard = await dashboardService.updateWidgetLayout(
        req.params.dashboardId,
        widgets,
        req.user.companyId
      );
      sendSuccess(res, dashboard, 'Widget layout updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateDashboardLayout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can update dashboard layouts
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can update dashboard layouts', 403);
      }

      const { layout } = req.body;
      const dashboard = await dashboardService.updateDashboardLayout(
        req.params.id,
        layout,
        req.user.companyId
      );
      sendSuccess(res, dashboard, 'Dashboard layout updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async addWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can add widgets
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can add widgets', 403);
      }

      const widget = await dashboardService.addWidget(req.params.dashboardId, req.body, req.user.companyId, req.user.id);
      sendSuccess(res, widget, 'Widget added successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can update widgets
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can update widgets', 403);
      }

      const widget = await dashboardService.updateWidget(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, widget, 'Widget updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteWidget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins and super admins can delete widgets
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can delete widgets', 403);
      }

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

  async getWidgetData(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const data = await dashboardService.getWidgetData(
        req.params.widgetId,
        req.user.companyId || req.user.company?.id || ''
      );
      sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  async getAvailableWidgets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const widgets = await dashboardService.getAvailableWidgets();
      sendSuccess(res, widgets);
    } catch (error) {
      next(error);
    }
  }

  async addWidgetFromTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      
      // Only company admins can add widgets
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only company admins can add widgets', 403);
      }

      const widget = await dashboardService.addWidgetFromTemplate(
        req.params.dashboardId,
        req.body.templateWidgetId,
        req.user.companyId || req.user.company?.id || '',
        req.body.position,
        req.body.size
      );
      sendSuccess(res, widget, 'Widget added successfully', 201);
    } catch (error) {
      next(error);
    }
  }
}

