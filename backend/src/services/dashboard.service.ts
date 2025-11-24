import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class DashboardService {
  async createDashboard(data: any, companyId: string) {
    return await prisma.dashboard.create({
      data: {
        ...data,
        companyId,
      },
      include: {
        widgets: true,
      },
    });
  }

  async getDashboards(companyId: string) {
    return await prisma.dashboard.findMany({
      where: { companyId },
      include: {
        widgets: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDashboardById(id: string, companyId: string) {
    const dashboard = await prisma.dashboard.findFirst({
      where: { id, companyId },
      include: {
        widgets: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!dashboard) {
      throw new AppError('Dashboard not found', 404);
    }

    return dashboard;
  }

  async updateDashboard(id: string, data: any, companyId: string) {
    await this.getDashboardById(id, companyId);
    return await prisma.dashboard.update({
      where: { id },
      data,
      include: {
        widgets: true,
      },
    });
  }

  async deleteDashboard(id: string, companyId: string) {
    await this.getDashboardById(id, companyId);
    await prisma.dashboard.delete({ where: { id } });
  }

  async setDefaultDashboard(id: string, companyId: string) {
    // Remove default from all dashboards
    await prisma.dashboard.updateMany({
      where: { companyId },
      data: { isDefault: false },
    });

    // Set this as default
    return await prisma.dashboard.update({
      where: { id },
      data: { isDefault: true },
    });
  }

  async addWidget(dashboardId: string, data: any, companyId: string, userId?: string) {
    // Verify dashboard exists
    await this.getDashboardById(dashboardId, companyId);

    return await prisma.dashboardWidget.create({
      data: {
        ...data,
        dashboardId,
        userId,
      },
    });
  }

  async updateWidget(id: string, data: any, companyId: string) {
    const widget = await prisma.dashboardWidget.findFirst({
      where: { id },
      include: {
        dashboard: true,
      },
    });

    if (!widget || widget.dashboard.companyId !== companyId) {
      throw new AppError('Widget not found', 404);
    }

    return await prisma.dashboardWidget.update({
      where: { id },
      data,
    });
  }

  async deleteWidget(id: string, companyId: string) {
    const widget = await prisma.dashboardWidget.findFirst({
      where: { id },
      include: {
        dashboard: true,
      },
    });

    if (!widget || widget.dashboard.companyId !== companyId) {
      throw new AppError('Widget not found', 404);
    }

    await prisma.dashboardWidget.delete({ where: { id } });
  }

  async getDashboardStats(companyId: string) {
    const [leadsCount, contactsCount, dealsCount, employeesCount, activeDealsValue] = await Promise.all([
      prisma.lead.count({ where: { companyId } }),
      prisma.contact.count({ where: { companyId } }),
      prisma.deal.count({ where: { companyId, stage: { not: 'closed-lost' } } }),
      prisma.employee.count({ where: { companyId, status: 'active' } }),
      prisma.deal.aggregate({
        where: { companyId, stage: { not: 'closed-lost' } },
        _sum: { value: true },
      }),
    ]);

    return {
      leadsCount,
      contactsCount,
      dealsCount,
      employeesCount,
      activeDealsValue: activeDealsValue._sum.value || 0,
    };
  }
}

