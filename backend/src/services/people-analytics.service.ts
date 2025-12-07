import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class PeopleAnalyticsService {
  // ==================== PEOPLE ANALYTICS REPORTS ====================
  async createPeopleAnalyticsReport(data: {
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
    const report = await prisma.peopleAnalyticsReport.create({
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

    WebhookService.emit('people_analytics_report.created' as any, 'people_analytics_report', report.id, data.companyId, report);
    return report;
  }

  async getPeopleAnalyticsReports(companyId: string, pagination: PaginationParams, filters: any = {}) {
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
      prisma.peopleAnalyticsReport.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.peopleAnalyticsReport.count({ where }),
    ]);

    return { reports, total };
  }

  async getPeopleAnalyticsReportById(id: string, companyId: string) {
    const report = await prisma.peopleAnalyticsReport.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!report) throw new AppError('People analytics report not found', 404);
    return report;
  }

  async updatePeopleAnalyticsReport(id: string, companyId: string, data: any) {
    await this.getPeopleAnalyticsReportById(id, companyId);
    const updated = await prisma.peopleAnalyticsReport.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('people_analytics_report.updated' as any, 'people_analytics_report', id, companyId, updated);
    return updated;
  }

  async deletePeopleAnalyticsReport(id: string, companyId: string) {
    const report = await this.getPeopleAnalyticsReportById(id, companyId);
    await prisma.peopleAnalyticsReport.delete({ where: { id } });
    WebhookService.emit('people_analytics_report.deleted' as any, 'people_analytics_report', id, companyId, { id, name: report.name });
    return { message: 'People analytics report deleted successfully' };
  }

  // ==================== PEOPLE ANALYTICS DASHBOARDS ====================
  async createPeopleAnalyticsDashboard(data: {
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
      await prisma.peopleAnalyticsDashboard.updateMany({
        where: {
          companyId: data.companyId,
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    const dashboard = await prisma.peopleAnalyticsDashboard.create({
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

    WebhookService.emit('people_analytics_dashboard.created' as any, 'people_analytics_dashboard', dashboard.id, data.companyId, dashboard);
    return dashboard;
  }

  async getPeopleAnalyticsDashboards(companyId: string, pagination: PaginationParams, filters: any = {}) {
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
      prisma.peopleAnalyticsDashboard.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          widgets: { take: 5 },
        },
      }),
      prisma.peopleAnalyticsDashboard.count({ where }),
    ]);

    return { dashboards, total };
  }

  async getPeopleAnalyticsDashboardById(id: string, companyId: string) {
    const dashboard = await prisma.peopleAnalyticsDashboard.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        widgets: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!dashboard) throw new AppError('People analytics dashboard not found', 404);
    return dashboard;
  }

  async updatePeopleAnalyticsDashboard(id: string, companyId: string, data: any) {
    const dashboard = await this.getPeopleAnalyticsDashboardById(id, companyId);
    
    // If setting as default, unset other defaults
    if (data.isDefault && !dashboard.isDefault) {
      await prisma.peopleAnalyticsDashboard.updateMany({
        where: {
          companyId,
          isDefault: true,
          id: { not: id },
        },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.peopleAnalyticsDashboard.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        widgets: { orderBy: { createdAt: 'asc' } },
      },
    });
    WebhookService.emit('people_analytics_dashboard.updated' as any, 'people_analytics_dashboard', id, companyId, updated);
    return updated;
  }

  async deletePeopleAnalyticsDashboard(id: string, companyId: string) {
    const dashboard = await this.getPeopleAnalyticsDashboardById(id, companyId);
    await prisma.peopleAnalyticsDashboard.delete({ where: { id } });
    WebhookService.emit('people_analytics_dashboard.deleted' as any, 'people_analytics_dashboard', id, companyId, { id, name: dashboard.name });
    return { message: 'People analytics dashboard deleted successfully' };
  }

  // ==================== PEOPLE ANALYTICS WIDGETS ====================
  async createPeopleAnalyticsWidget(data: {
    dashboardId: string;
    type: string;
    title: string;
    config: any;
    position?: any;
    size?: any;
    companyId: string;
  }) {
    const dashboard = await prisma.peopleAnalyticsDashboard.findFirst({
      where: { id: data.dashboardId, companyId: data.companyId },
    });
    if (!dashboard) throw new AppError('People analytics dashboard not found', 404);

    const widget = await prisma.peopleAnalyticsWidget.create({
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

    WebhookService.emit('people_analytics_widget.created' as any, 'people_analytics_widget', widget.id, data.companyId, widget);
    return widget;
  }

  async getPeopleAnalyticsWidgets(dashboardId: string, companyId: string) {
    const dashboard = await prisma.peopleAnalyticsDashboard.findFirst({
      where: { id: dashboardId, companyId },
    });
    if (!dashboard) throw new AppError('People analytics dashboard not found', 404);

    const widgets = await prisma.peopleAnalyticsWidget.findMany({
      where: { dashboardId, companyId },
      orderBy: { createdAt: 'asc' },
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });

    return widgets;
  }

  async getPeopleAnalyticsWidgetById(id: string, companyId: string) {
    const widget = await prisma.peopleAnalyticsWidget.findFirst({
      where: { id, companyId },
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });

    if (!widget) throw new AppError('People analytics widget not found', 404);
    return widget;
  }

  async updatePeopleAnalyticsWidget(id: string, companyId: string, data: any) {
    await this.getPeopleAnalyticsWidgetById(id, companyId);
    const updated = await prisma.peopleAnalyticsWidget.update({
      where: { id },
      data,
      include: {
        dashboard: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('people_analytics_widget.updated' as any, 'people_analytics_widget', id, companyId, updated);
    return updated;
  }

  async deletePeopleAnalyticsWidget(id: string, companyId: string) {
    const widget = await this.getPeopleAnalyticsWidgetById(id, companyId);
    await prisma.peopleAnalyticsWidget.delete({ where: { id } });
    WebhookService.emit('people_analytics_widget.deleted' as any, 'people_analytics_widget', id, companyId, { id, title: widget.title });
    return { message: 'People analytics widget deleted successfully' };
  }
}

