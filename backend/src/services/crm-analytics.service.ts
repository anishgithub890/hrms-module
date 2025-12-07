import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class CRMAnalyticsService {
  // ==================== CRM REPORTS ====================
  async createCrmReport(data: {
    name: string;
    type: string;
    description?: string;
    filters?: any;
    metrics?: any;
    data?: any;
    chartConfig?: any;
    isPublic?: boolean;
    companyId: string;
    createdById: string;
  }) {
    const report = await prisma.crmReport.create({
      data: {
        name: data.name,
        type: data.type,
        description: data.description,
        filters: data.filters,
        metrics: data.metrics,
        data: data.data,
        chartConfig: data.chartConfig,
        isPublic: data.isPublic || false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('crm_report.created' as any, 'crm_report', report.id, data.companyId, report);
    return report;
  }

  async getCrmReports(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.type) where.type = filters.type;
    if (filters.isPublic !== undefined) where.isPublic = filters.isPublic;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [reports, total] = await Promise.all([
      prisma.crmReport.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.crmReport.count({ where }),
    ]);

    return { reports, total };
  }

  async getCrmReportById(id: string, companyId: string) {
    const report = await prisma.crmReport.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!report) throw new AppError('CRM report not found', 404);
    return report;
  }

  async updateCrmReport(id: string, companyId: string, data: any) {
    await this.getCrmReportById(id, companyId);
    const updated = await prisma.crmReport.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('crm_report.updated' as any, 'crm_report', id, companyId, updated);
    return updated;
  }

  async deleteCrmReport(id: string, companyId: string) {
    const report = await this.getCrmReportById(id, companyId);
    await prisma.crmReport.delete({ where: { id } });
    WebhookService.emit('crm_report.deleted' as any, 'crm_report', id, companyId, { id, name: report.name });
    return { message: 'CRM report deleted successfully' };
  }

  // ==================== CRM DASHBOARDS ====================
  async createCrmDashboard(data: {
    name: string;
    description?: string;
    layout?: any;
    isDefault?: boolean;
    isPublic?: boolean;
    companyId: string;
    createdById: string;
  }) {
    // If setting as default, unset other defaults
    if (data.isDefault) {
      await prisma.crmDashboard.updateMany({
        where: {
          companyId: data.companyId,
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    const dashboard = await prisma.crmDashboard.create({
      data: {
        name: data.name,
        description: data.description,
        layout: data.layout,
        isDefault: data.isDefault || false,
        isPublic: data.isPublic || false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        widgets: { orderBy: { createdAt: 'asc' } },
      },
    });

    WebhookService.emit('crm_dashboard.created' as any, 'crm_dashboard', dashboard.id, data.companyId, dashboard);
    return dashboard;
  }

  async getCrmDashboards(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isPublic !== undefined) where.isPublic = filters.isPublic;
    if (filters.isDefault !== undefined) where.isDefault = filters.isDefault;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [dashboards, total] = await Promise.all([
      prisma.crmDashboard.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          widgets: { take: 5 },
        },
      }),
      prisma.crmDashboard.count({ where }),
    ]);

    return { dashboards, total };
  }

  async getCrmDashboardById(id: string, companyId: string) {
    const dashboard = await prisma.crmDashboard.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        widgets: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!dashboard) throw new AppError('CRM dashboard not found', 404);
    return dashboard;
  }

  async updateCrmDashboard(id: string, companyId: string, data: any) {
    const dashboard = await this.getCrmDashboardById(id, companyId);
    
    // If setting as default, unset other defaults
    if (data.isDefault && !dashboard.isDefault) {
      await prisma.crmDashboard.updateMany({
        where: {
          companyId,
          isDefault: true,
          id: { not: id },
        },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.crmDashboard.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        widgets: { orderBy: { createdAt: 'asc' } },
      },
    });
    WebhookService.emit('crm_dashboard.updated' as any, 'crm_dashboard', id, companyId, updated);
    return updated;
  }

  async deleteCrmDashboard(id: string, companyId: string) {
    const dashboard = await this.getCrmDashboardById(id, companyId);
    await prisma.crmDashboard.delete({ where: { id } });
    WebhookService.emit('crm_dashboard.deleted' as any, 'crm_dashboard', id, companyId, { id, name: dashboard.name });
    return { message: 'CRM dashboard deleted successfully' };
  }

  // ==================== CRM DASHBOARD WIDGETS ====================
  async createCrmDashboardWidget(data: {
    dashboardId: string;
    type: string;
    title: string;
    config: any;
    position?: any;
    size?: any;
    companyId: string;
  }) {
    const dashboard = await prisma.crmDashboard.findFirst({
      where: { id: data.dashboardId, companyId: data.companyId },
    });
    if (!dashboard) throw new AppError('CRM dashboard not found', 404);

    const widget = await prisma.crmDashboardWidget.create({
      data: {
        dashboardId: data.dashboardId,
        type: data.type,
        title: data.title,
        config: data.config,
        position: data.position,
        size: data.size,
        companyId: data.companyId,
      },
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('crm_dashboard_widget.created' as any, 'crm_dashboard_widget', widget.id, data.companyId, widget);
    return widget;
  }

  async getCrmDashboardWidgets(dashboardId: string, companyId: string) {
    const dashboard = await prisma.crmDashboard.findFirst({
      where: { id: dashboardId, companyId },
    });
    if (!dashboard) throw new AppError('CRM dashboard not found', 404);

    const widgets = await prisma.crmDashboardWidget.findMany({
      where: { dashboardId, companyId },
      orderBy: { createdAt: 'asc' },
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });

    return widgets;
  }

  async getCrmDashboardWidgetById(id: string, companyId: string) {
    const widget = await prisma.crmDashboardWidget.findFirst({
      where: { id, companyId },
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });

    if (!widget) throw new AppError('CRM dashboard widget not found', 404);
    return widget;
  }

  async updateCrmDashboardWidget(id: string, companyId: string, data: any) {
    await this.getCrmDashboardWidgetById(id, companyId);
    const updated = await prisma.crmDashboardWidget.update({
      where: { id },
      data,
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('crm_dashboard_widget.updated' as any, 'crm_dashboard_widget', id, companyId, updated);
    return updated;
  }

  async deleteCrmDashboardWidget(id: string, companyId: string) {
    const widget = await this.getCrmDashboardWidgetById(id, companyId);
    await prisma.crmDashboardWidget.delete({ where: { id } });
    WebhookService.emit('crm_dashboard_widget.deleted' as any, 'crm_dashboard_widget', id, companyId, { id, title: widget.title });
    return { message: 'CRM dashboard widget deleted successfully' };
  }
}

