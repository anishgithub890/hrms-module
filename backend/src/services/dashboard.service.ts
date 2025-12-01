import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class DashboardService {
  async createDashboard(data: any, companyId: string) {
    return await prisma.dashboard.create({
      data: {
        ...data,
        companyId,
        isTemplate: false,
      },
      include: {
        widgets: true,
      },
    });
  }

  async createTemplate(data: any) {
    return await prisma.dashboard.create({
      data: {
        ...data,
        companyId: null,
        isTemplate: true,
      },
      include: {
        widgets: true,
      },
    });
  }

  async getDashboards(companyId: string) {
    return await prisma.dashboard.findMany({
      where: { companyId, isTemplate: false },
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

  async getTemplates() {
    return await prisma.dashboard.findMany({
      where: { isTemplate: true },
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

  async getAvailableWidgets() {
    // Get all widgets from all templates
    const templates = await prisma.dashboard.findMany({
      where: { isTemplate: true },
      include: {
        widgets: true,
      },
    });

    // Flatten all widgets from all templates
    const allWidgets = templates.flatMap((template) =>
      template.widgets.map((widget) => ({
        ...widget,
        templateId: template.id,
        templateName: template.name,
      }))
    );

    return allWidgets;
  }

  async addWidgetFromTemplate(
    dashboardId: string,
    templateWidgetId: string,
    companyId: string,
    position?: any,
    size?: any
  ) {
    // Verify dashboard belongs to company
    await this.getDashboardById(dashboardId, companyId);

    // Get the widget from template
    const templateWidget = await prisma.dashboardWidget.findFirst({
      where: {
        id: templateWidgetId,
        dashboard: {
          isTemplate: true,
        },
      },
      include: {
        dashboard: true,
      },
    });

    if (!templateWidget) {
      throw new AppError('Template widget not found', 404);
    }

    // Check if widget already exists in dashboard (by title and type)
    const existing = await prisma.dashboardWidget.findFirst({
      where: {
        dashboardId,
        title: templateWidget.title,
        type: templateWidget.type,
      },
    });

    if (existing) {
      throw new AppError('Widget already exists in this dashboard', 400);
    }

    // Create widget from template
    const widget = await prisma.dashboardWidget.create({
      data: {
        dashboardId,
        type: templateWidget.type,
        title: templateWidget.title,
        config: templateWidget.config as any,
        position: (position || templateWidget.position || undefined) as any,
        size: (size || templateWidget.size || undefined) as any,
      },
    });

    return widget;
  }

  async selectTemplate(templateId: string, companyId: string) {
    // Get the template with widgets
    const template = await prisma.dashboard.findFirst({
      where: { id: templateId, isTemplate: true },
      include: {
        widgets: true,
      },
    });

    if (!template) {
      throw new AppError('Template not found', 404);
    }

    // Check if company already has this template
    const existing = await prisma.dashboard.findFirst({
      where: {
        companyId,
        name: template.name,
        isTemplate: false,
      },
    });

    if (existing) {
      throw new AppError('Dashboard with this template already exists for your company', 400);
    }

    // Create dashboard from template
    const dashboard = await prisma.dashboard.create({
      data: {
        name: template.name,
        description: template.description,
        companyId,
        isTemplate: false,
        isDefault: false,
        layout: template.layout || undefined,
      },
      include: {
        widgets: true,
      },
    });

    // Copy widgets from template
    if (template.widgets && template.widgets.length > 0) {
      await prisma.dashboardWidget.createMany({
        data: template.widgets.map((widget: any) => ({
          dashboardId: dashboard.id,
          type: widget.type,
          title: widget.title,
          config: widget.config as any,
          position: (widget.position || undefined) as any,
          size: (widget.size || undefined) as any,
        })),
      });
    }

    // Return the created dashboard with widgets
    return await this.getDashboardById(dashboard.id, companyId);
  }

  async getDashboardById(id: string, companyId: string) {
    const dashboard = await prisma.dashboard.findFirst({
      where: {
        id,
        OR: [
          { companyId },
          { isTemplate: true }, // Allow access to templates
        ],
      },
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

  async getDefaultDashboard(companyId: string) {
    const dashboard = await prisma.dashboard.findFirst({
      where: { companyId, isDefault: true, isTemplate: false },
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

    // If no default, get the first dashboard or create a default one
    if (!dashboard) {
      const firstDashboard = await prisma.dashboard.findFirst({
        where: { companyId, isTemplate: false },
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
        orderBy: { createdAt: 'asc' },
      });

      if (firstDashboard) {
        // Set first dashboard as default
        await prisma.dashboard.update({
          where: { id: firstDashboard.id },
          data: { isDefault: true },
        });
        return { ...firstDashboard, isDefault: true };
      }

      return null;
    }

    return dashboard;
  }

  async updateWidgetLayout(dashboardId: string, widgets: Array<{ id: string; position?: any; size?: any }>, companyId: string) {
    // Verify dashboard exists
    await this.getDashboardById(dashboardId, companyId);

    // Update all widgets in batch
    await Promise.all(
      widgets.map((widget) =>
        prisma.dashboardWidget.update({
          where: { id: widget.id },
          data: {
            position: widget.position || undefined,
            size: widget.size || undefined,
          },
        })
      )
    );

    return this.getDashboardById(dashboardId, companyId);
  }

  async updateDashboardLayout(id: string, layout: any, companyId: string) {
    await this.getDashboardById(id, companyId);
    return await prisma.dashboard.update({
      where: { id },
      data: { layout },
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

  async getWidgetData(widgetId: string, companyId: string) {
    const widget = await prisma.dashboardWidget.findFirst({
      where: { id: widgetId },
      include: {
        dashboard: true,
      },
    });

    if (!widget) {
      throw new AppError('Widget not found', 404);
    }

    // Verify access (company dashboard or template)
    if (widget.dashboard.companyId && widget.dashboard.companyId !== companyId) {
      throw new AppError('Access denied', 403);
    }

    const config = widget.config as any;
    const dataSource = config?.dataSource || config?.source;
    const widgetType = widget.type;

    switch (dataSource) {
      case 'leads':
        return await this.getLeadsData(companyId, widgetType, config);
      case 'deals':
        return await this.getDealsData(companyId, widgetType, config);
      case 'contacts':
        return await this.getContactsData(companyId, widgetType, config);
      case 'accounts':
        return await this.getAccountsData(companyId, widgetType, config);
      case 'employees':
        return await this.getEmployeesData(companyId, widgetType, config);
      case 'departments':
        return await this.getDepartmentsData(companyId, widgetType, config);
      case 'payrolls':
        return await this.getPayrollsData(companyId, widgetType, config);
      case 'leave_requests':
        return await this.getLeaveRequestsData(companyId, widgetType, config);
      case 'attendances':
        return await this.getAttendancesData(companyId, widgetType, config);
      case 'revenue':
        return await this.getRevenueData(companyId, widgetType, config);
      default:
        // Return static config data if no dataSource
        return config;
    }
  }

  private async getLeadsData(companyId: string, widgetType: string, config: any) {
    const leads = await prisma.lead.findMany({
      where: { companyId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
        value: true,
        currency: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: config?.maxRows || 10,
    });

    if (widgetType === 'chart') {
      // Group by status
      const statusCounts = leads.reduce((acc: any, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      }, {});

      return {
        labels: Object.keys(statusCounts),
        data: Object.values(statusCounts),
        datasets: [{
          label: 'Leads by Status',
          data: Object.values(statusCounts),
        }],
      };
    }

    return leads;
  }

  private async getDealsData(companyId: string, widgetType: string, config: any) {
    const deals = await prisma.deal.findMany({
      where: { companyId },
      select: {
        id: true,
        title: true,
        value: true,
        currency: true,
        stage: true,
        expectedCloseDate: true,
        createdAt: true,
      },
      orderBy: { value: 'desc' },
      take: config?.maxRows || 10,
    });

    if (widgetType === 'chart') {
      // Group by stage
      const stageCounts = deals.reduce((acc: any, deal) => {
        acc[deal.stage] = (acc[deal.stage] || 0) + 1;
        return acc;
      }, {});

      return {
        labels: Object.keys(stageCounts),
        data: Object.values(stageCounts),
        datasets: [{
          label: 'Deals by Stage',
          data: Object.values(stageCounts),
        }],
      };
    }

    return deals;
  }

  private async getContactsData(companyId: string, _widgetType: string, config: any) {
    const contacts = await prisma.contact.findMany({
      where: { companyId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        companyName: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: config?.maxRows || 10,
    });

    return contacts;
  }

  private async getAccountsData(companyId: string, _widgetType: string, config: any) {
    const accounts = await prisma.account.findMany({
      where: { companyId },
      select: {
        id: true,
        name: true,
        email: true,
        industry: true,
        annualRevenue: true,
        currency: true,
        createdAt: true,
      },
      orderBy: { annualRevenue: 'desc' },
      take: config?.maxRows || 10,
    });

    return accounts;
  }

  private async getEmployeesData(companyId: string, _widgetType: string, config: any) {
    const employees = await prisma.employee.findMany({
      where: { companyId, status: 'active' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        departmentId: true,
        designationId: true,
        department: {
          select: { name: true },
        },
        designation: {
          select: { name: true },
        },
      },
      take: config?.maxRows || 10,
    });

    return employees;
  }

  private async getDepartmentsData(companyId: string, widgetType: string, _config: any) {
    const departments = await prisma.department.findMany({
      where: { companyId },
      include: {
        _count: {
          select: { employees: true },
        },
      },
    });

    if (widgetType === 'chart') {
      return {
        labels: departments.map((d) => d.name),
        data: departments.map((d) => d._count.employees),
        datasets: [{
          label: 'Employees by Department',
          data: departments.map((d) => d._count.employees),
        }],
      };
    }

    return departments.map((d) => ({
      id: d.id,
      name: d.name,
      employeeCount: d._count.employees,
    }));
  }

  private async getPayrollsData(companyId: string, _widgetType: string, config: any) {
    const payrolls = await prisma.payroll.findMany({
      where: { companyId },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: config?.maxRows || 10,
    });

    return payrolls.map((p) => ({
      id: p.id,
      employee: `${p.employee.firstName} ${p.employee.lastName}`,
      month: p.month,
      year: p.year,
      amount: p.netSalary,
      currency: p.currency,
      status: p.status,
    }));
  }

  private async getLeaveRequestsData(companyId: string, _widgetType: string, config: any) {
    const leaveRequests = await prisma.leaveRequest.findMany({
      where: { companyId },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: config?.maxRows || 10,
    });

    return leaveRequests.map((lr) => ({
      id: lr.id,
      employee: `${lr.employee.firstName} ${lr.employee.lastName}`,
      type: lr.type,
      days: lr.days,
      status: lr.status,
      startDate: lr.startDate,
      endDate: lr.endDate,
    }));
  }

  private async getAttendancesData(companyId: string, _widgetType: string, _config: any) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendances = await prisma.attendance.findMany({
      where: {
        companyId,
        date: {
          gte: today,
        },
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return {
      total: attendances.length,
      present: attendances.filter((a) => a.status === 'present').length,
      absent: attendances.filter((a) => a.status === 'absent').length,
      late: attendances.filter((a) => a.status === 'late').length,
    };
  }

  private async getRevenueData(companyId: string, widgetType: string, _config: any) {
    // Get revenue from deals for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const deals = await prisma.deal.findMany({
      where: {
        companyId,
        stage: 'closed-won',
        actualCloseDate: {
          gte: sixMonthsAgo,
        },
      },
      select: {
        value: true,
        currency: true,
        actualCloseDate: true,
      },
      orderBy: { actualCloseDate: 'asc' },
    });

    if (widgetType === 'chart') {
      // Group by month
      const monthlyRevenue = deals.reduce((acc: any, deal) => {
        if (!deal.actualCloseDate) return acc;
        const month = new Date(deal.actualCloseDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        acc[month] = (acc[month] || 0) + Number(deal.value);
        return acc;
      }, {});

      return {
        labels: Object.keys(monthlyRevenue),
        data: Object.values(monthlyRevenue),
        datasets: [{
          label: 'Revenue',
          data: Object.values(monthlyRevenue),
        }],
      };
    }

    const totalRevenue = deals.reduce((sum, deal) => sum + Number(deal.value), 0);
    return { totalRevenue, count: deals.length };
  }
}

