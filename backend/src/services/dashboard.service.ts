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
        },
      },
    });

    if (!dashboard) {
      throw new AppError('Dashboard not found', 404);
    }

    // Sort widgets: those with order first (sorted by order), then those without (sorted by createdAt)
    const sortedWidgets = [...dashboard.widgets].sort((a, b) => {
      const aPosition = a.position as any;
      const bPosition = b.position as any;
      const aOrder = aPosition?.order;
      const bOrder = bPosition?.order;
      
      if (aOrder !== undefined && bOrder !== undefined) {
        return aOrder - bOrder;
      }
      if (aOrder !== undefined) return -1;
      if (bOrder !== undefined) return 1;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    return {
      ...dashboard,
      widgets: sortedWidgets,
    };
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
        
        // Sort widgets by order
        const sortedWidgets = [...firstDashboard.widgets].sort((a, b) => {
          const aPosition = a.position as any;
          const bPosition = b.position as any;
          const aOrder = aPosition?.order;
          const bOrder = bPosition?.order;
          if (aOrder !== undefined && bOrder !== undefined) {
            return aOrder - bOrder;
          }
          if (aOrder !== undefined) return -1;
          if (bOrder !== undefined) return 1;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });
        
        return { ...firstDashboard, isDefault: true, widgets: sortedWidgets };
      }

      return null;
    }

    // Sort widgets by order
    const sortedWidgets = [...dashboard.widgets].sort((a, b) => {
      const aPosition = a.position as any;
      const bPosition = b.position as any;
      const aOrder = aPosition?.order;
      const bOrder = bPosition?.order;
      if (aOrder !== undefined && bOrder !== undefined) {
        return aOrder - bOrder;
      }
      if (aOrder !== undefined) return -1;
      if (bOrder !== undefined) return 1;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    return {
      ...dashboard,
      widgets: sortedWidgets,
    };
  }

  async updateWidgetLayout(dashboardId: string, widgets: Array<{ id: string; position?: any; size?: any }>, companyId: string) {
    // Verify dashboard exists
    await this.getDashboardById(dashboardId, companyId);

    // Update all widgets in batch with order in position
    await Promise.all(
      widgets.map((widget, index) => {
        const currentPosition = widget.position || {};
        const updatedPosition = {
          ...currentPosition,
          order: index, // Store order in position JSON
        };
        
        return prisma.dashboardWidget.update({
          where: { id: widget.id },
          data: {
            position: updatedPosition,
            size: widget.size || undefined,
          },
        });
      })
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

    // Debug logging for deals widget
    if (dataSource === 'deals' && (widgetType === 'metric' || widgetType === 'kpi')) {
      console.log('[Dashboard] Widget Data Request:', {
        widgetId,
        widgetTitle: widget.title,
        widgetType,
        config,
        companyId,
      });
    }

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
      case 'hr_activities':
        // For activity widgets, return formatted HR activities
        if (widgetType === 'activity') {
          return await this.getHRActivityData(companyId, widgetType, config);
        }
        // For other widget types, return leave requests data
        return await this.getLeaveRequestsData(companyId, widgetType, config);
      case 'leave_requests':
        // For activity widgets, return formatted HR activities
        if (widgetType === 'activity') {
          return await this.getHRActivityData(companyId, widgetType, config);
        }
        // For other widget types, return leave requests data
        return await this.getLeaveRequestsData(companyId, widgetType, config);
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
        companyName: true,
        status: true,
        value: true,
        currency: true,
        createdAt: true,
        updatedAt: true,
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

    // For metric/kpi widgets, return count
    if (widgetType === 'metric' || widgetType === 'kpi') {
      // Check if it's conversion rate calculation
      if (config?.title?.toLowerCase().includes('conversion')) {
        // Get total leads and total deals
        const [totalLeads, totalDeals] = await Promise.all([
          prisma.lead.count({ where: { companyId } }),
          prisma.deal.count({ where: { companyId, stage: { not: 'closed-lost' } } }),
        ]);
        const conversionRate = totalLeads > 0 ? Math.round((totalDeals / totalLeads) * 100) : 0;
        return conversionRate;
      }
      return leads.length;
    }

    return leads;
  }

  private async getDealsData(companyId: string, widgetType: string, config: any) {
    // ============================================================
    // STEP 1: Build base where clause with company filter
    // ============================================================
    const where: any = { companyId };
    
    // ============================================================
    // STEP 2: Detect widget type and determine filtering requirements
    // ============================================================
    
    // Check if widget should show only active deals (excludes both closed-lost and closed-won)
    // Active deals include: prospecting, qualification, proposal, negotiation
    // Active deals exclude: closed-lost, closed-won
    const isActiveDeals = 
      config?.title?.toLowerCase().includes('active') ||      // ✅ Matches "Active Deals"
      config?.title?.toLowerCase().includes('pipeline') ||    // ✅ Matches "Pipeline Value"
      config?.filterActive === true;                           // ✅ Explicit flag from config
    
    // Check if widget should show only won deals
    const isWonDeals = 
      config?.title?.toLowerCase().includes('won') ||
      config?.filterStage === 'closed-won';
    
    // ============================================================
    // STEP 3: Apply stage filtering based on widget requirements
    // ============================================================
    
    if (isActiveDeals) {
      // Filter: Exclude both closed-lost AND closed-won deals
      // This includes all active/in-progress stages:
      //   - prospecting (default stage for new deals)
      //   - qualification
      //   - proposal
      //   - negotiation
      // This excludes:
      //   - closed-lost
      //   - closed-won
      where.stage = { 
        notIn: ['closed-lost', 'closed-won'] 
      };
      
      // Debug logging
      console.log('[Dashboard] Active Deals Filter:', {
        companyId,
        isActiveDeals,
        filterStage: where.stage,
        widgetTitle: config?.title,
      });
      
      // Alternative explicit approach (commented out for flexibility):
      // where.stage = { in: ['prospecting', 'qualification', 'proposal', 'negotiation'] };
      // Using { notIn: ['closed-lost', 'closed-won'] } is better because it automatically includes any new stages added in the future
    } else if (isWonDeals) {
      // Filter: Only show closed-won deals
      where.stage = 'closed-won';
    }
    // If neither condition is met, show all deals (no stage filter)

    // For metric/kpi widgets, we need to count ALL deals, not just limited results
    if (widgetType === 'metric' || widgetType === 'kpi') {
      // Check for growth rate calculation
      if (config?.title?.toLowerCase().includes('growth')) {
        // Calculate growth: compare current month deals vs previous month
        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        const [currentMonthDeals, previousMonthDeals] = await Promise.all([
          prisma.deal.count({
            where: {
              companyId,
              stage: 'closed-won',
              actualCloseDate: { gte: currentMonthStart },
            },
          }),
          prisma.deal.count({
            where: {
              companyId,
              stage: 'closed-won',
              actualCloseDate: {
                gte: previousMonthStart,
                lte: previousMonthEnd,
              },
            },
          }),
        ]);

        if (previousMonthDeals === 0) {
          return currentMonthDeals > 0 ? 100 : 0;
        }
        const growthRate = Math.round(((currentMonthDeals - previousMonthDeals) / previousMonthDeals) * 100);
        return growthRate;
      }

      // For value/revenue/pipeline widgets, we need to aggregate all deals
      if (config?.title?.toLowerCase().includes('value') || 
          config?.title?.toLowerCase().includes('revenue') ||
          config?.title?.toLowerCase().includes('pipeline')) {
        const result = await prisma.deal.aggregate({
          where,
          _sum: { value: true },
        });
        return Number(result._sum.value || 0);
      }

      // For average deal size, we need all deals
      if (config?.title?.toLowerCase().includes('average')) {
        const [sumResult, count] = await Promise.all([
          prisma.deal.aggregate({
            where,
            _sum: { value: true },
          }),
          prisma.deal.count({ where }),
        ]);
        const totalValue = Number(sumResult._sum.value || 0);
        return count > 0 ? Math.round(totalValue / count) : 0;
      }

      // ============================================================
      // STEP 4: For count widgets (like Active Deals), count ALL matching deals
      // ============================================================
      // This ensures we get the accurate total count, not limited by maxRows
      // Example: If there are 25 active deals, this returns 25 (not 10)
      const count = await prisma.deal.count({ where });
      
      // Debug logging
      if (isActiveDeals) {
        // Also get all deals to see what stages exist
        const allDeals = await prisma.deal.findMany({
          where: { companyId },
          select: { id: true, title: true, stage: true },
        });
        console.log('[Dashboard] Active Deals Count:', {
          activeCount: count,
          totalDeals: allDeals.length,
          deals: allDeals.map(d => ({ title: d.title, stage: d.stage })),
          filter: where,
        });
      }
      
      return count;
    }

    // For chart, table, and list widgets, fetch limited results
    const deals = await prisma.deal.findMany({
      where,
      select: {
        id: true,
        title: true,
        value: true,
        currency: true,
        stage: true,
        expectedCloseDate: true,
        actualCloseDate: true,
        createdAt: true,
        updatedAt: true,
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

  private async getAccountsData(companyId: string, widgetType: string, config: any) {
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

    // For metric/kpi widgets, return count
    if (widgetType === 'metric' || widgetType === 'kpi') {
      return accounts.length;
    }

    return accounts;
  }

  private async getEmployeesData(companyId: string, widgetType: string, config: any) {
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

    // For metric/kpi widgets, return count
    if (widgetType === 'metric' || widgetType === 'kpi') {
      return employees.length;
    }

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

  private async getPayrollsData(companyId: string, widgetType: string, config: any) {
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

    const formatted = payrolls.map((p) => ({
      id: p.id,
      employee: `${p.employee.firstName} ${p.employee.lastName}`,
      month: p.month,
      year: p.year,
      monthYear: `${p.month}/${p.year}`, // Combined month/year for display
      amount: p.netSalary,
      currency: p.currency || 'AED',
      status: p.status,
      formattedAmount: `${Number(p.netSalary || 0).toLocaleString()} ${p.currency || 'AED'}`,
    }));

    // For metric/kpi widgets, return count or total amount
    if (widgetType === 'metric' || widgetType === 'kpi') {
      if (config?.title?.toLowerCase().includes('total') || config?.title?.toLowerCase().includes('amount')) {
        const totalAmount = formatted.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        return totalAmount;
      }
      return formatted.length;
    }

    return formatted;
  }

  private async getLeaveRequestsData(companyId: string, widgetType: string, config: any) {
    // Check if widget should show only pending requests
    const isPendingWidget = 
      config?.title?.toLowerCase().includes('pending') ||
      config?.dataSource === 'leave_requests_pending' ||
      config?.filterStatus === 'pending';

    // Build where clause - filter by status if it's a pending widget
    const where: any = { companyId };
    if (isPendingWidget) {
      where.status = 'pending';
    }

    const leaveRequests = await prisma.leaveRequest.findMany({
      where,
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

    const formatted = leaveRequests.map((lr) => ({
      id: lr.id,
      employee: `${lr.employee.firstName} ${lr.employee.lastName}`,
      type: lr.type,
      days: lr.days,
      status: lr.status,
      startDate: lr.startDate,
      endDate: lr.endDate,
    }));

    // For metric/kpi widgets, return pending count or total
    if (widgetType === 'metric' || widgetType === 'kpi') {
      if (isPendingWidget) {
        // Return count of pending requests (already filtered in query)
        return formatted.length;
      }
      // For other widgets, return total count
      return formatted.length;
    }

    return formatted;
  }

  private async getAttendancesData(companyId: string, widgetType: string, config: any) {
    // Check if this is an Attendance Rate widget (needs percentage calculation)
    const isAttendanceRate = config?.title?.toLowerCase().includes('attendance rate') ||
                           config?.title?.toLowerCase().includes('attendance percentage');

    if (isAttendanceRate && (widgetType === 'metric' || widgetType === 'kpi')) {
      // Calculate monthly attendance percentage
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      // Get all employees in the company
      const totalEmployees = await prisma.employee.count({
        where: { companyId },
      });

      if (totalEmployees === 0) {
        return 0;
      }

      // Get all attendance records for the current month
      const attendances = await prisma.attendance.findMany({
        where: {
          companyId,
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
      });

      // Count present days (present, half-day counts as 0.5)
      let totalPresentDays = 0;
      attendances.forEach((att) => {
        if (att.status === 'present') {
          totalPresentDays += 1;
        } else if (att.status === 'half-day') {
          totalPresentDays += 0.5;
        }
      });

      // Calculate expected attendance days (working days in month * number of employees)
      // For simplicity, we'll use actual days in month (can be refined to exclude weekends/holidays)
      const daysInMonth = monthEnd.getDate();
      const expectedAttendanceDays = daysInMonth * totalEmployees;

      // Calculate percentage
      const attendanceRate = expectedAttendanceDays > 0
        ? Math.round((totalPresentDays / expectedAttendanceDays) * 100)
        : 0;

      return attendanceRate;
    }

    // For other attendance widgets, use existing logic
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

    const attendanceData = {
      total: attendances.length,
      present: attendances.filter((a) => a.status === 'present').length,
      absent: attendances.filter((a) => a.status === 'absent').length,
      late: attendances.filter((a) => a.status === 'late').length,
    };

    // For metric/kpi widgets, return present count or total
    if (widgetType === 'metric' || widgetType === 'kpi') {
      if (config?.title?.toLowerCase().includes('attendance')) {
        return attendanceData.present;
      }
      return attendanceData.total;
    }

    return attendanceData;
  }

  private async getHRActivityData(companyId: string, _widgetType: string, config: any) {
    const maxItems = config?.maxItems || 10;
    const activities: any[] = [];

    // Get recent leave requests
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
      take: Math.ceil(maxItems * 0.6), // 60% leave requests
    });

    // Format leave requests as activities
    leaveRequests.forEach((lr) => {
      const leaveTypeMap: Record<string, string> = {
        annual: 'Annual Leave',
        medical_cert: 'Medical Leave (Certified)',
        medical_non_cert: 'Medical Leave (Non-Certified)',
        comp_off: 'Compensatory Off',
        sick: 'Sick Leave',
        casual: 'Casual Leave',
        maternity: 'Maternity Leave',
        paternity: 'Paternity Leave',
        unpaid: 'Unpaid Leave',
      };

      const leaveType = leaveTypeMap[lr.type] || lr.type;
      const statusMap: Record<string, string> = {
        pending: 'submitted',
        approved: 'approved',
        rejected: 'rejected',
        cancelled: 'cancelled',
      };

      activities.push({
        id: lr.id,
        title: `${lr.employee.firstName} ${lr.employee.lastName} ${statusMap[lr.status] || lr.status} ${leaveType} (${lr.days} day${lr.days > 1 ? 's' : ''})`,
        time: lr.createdAt,
        type: 'leave_request',
        status: lr.status,
        employee: `${lr.employee.firstName} ${lr.employee.lastName}`,
        leaveType: leaveType,
        days: lr.days,
      });
    });

    // Get recent attendance records (check-ins, check-outs)
    const recentAttendances = await prisma.attendance.findMany({
      where: {
        companyId,
        date: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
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
      orderBy: { createdAt: 'desc' },
      take: Math.ceil(maxItems * 0.3), // 30% attendance
    });

    // Format attendance as activities
    recentAttendances.forEach((att) => {
      if (att.status === 'present' && att.checkIn) {
        activities.push({
          id: att.id,
          title: `${att.employee.firstName} ${att.employee.lastName} checked in`,
          time: att.checkIn,
          type: 'attendance',
          employee: `${att.employee.firstName} ${att.employee.lastName}`,
        });
      }
    });

    // Get recent employee additions
    const recentEmployees = await prisma.employee.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
      take: Math.ceil(maxItems * 0.1), // 10% new employees
    });

    // Format employee additions as activities
    recentEmployees.forEach((emp) => {
      activities.push({
        id: emp.id,
        title: `New employee onboarded: ${emp.firstName} ${emp.lastName}`,
        time: emp.createdAt,
        type: 'employee',
        employee: `${emp.firstName} ${emp.lastName}`,
      });
    });

    // Sort all activities by time (most recent first) and limit
    activities.sort((a, b) => {
      const timeA = a.time instanceof Date ? a.time.getTime() : new Date(a.time).getTime();
      const timeB = b.time instanceof Date ? b.time.getTime() : new Date(b.time).getTime();
      return timeB - timeA;
    });

    return activities.slice(0, maxItems);
  }

  private async getRevenueData(companyId: string, widgetType: string, config: any) {
    // Check if this is a "Monthly Revenue" widget (current month only)
    const isMonthlyRevenue = config?.title?.toLowerCase().includes('monthly') ||
                            config?.description?.toLowerCase().includes('monthly');

    // Build where clause
    const where: any = {
      companyId,
      stage: 'closed-won',
    };

    if (isMonthlyRevenue) {
      // For monthly revenue, filter by current month
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      monthEnd.setHours(23, 59, 59, 999);

      where.OR = [
        // Deal closed this month (has actualCloseDate)
        {
          actualCloseDate: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        // Or deal updated this month (fallback if no actualCloseDate)
        {
          AND: [
            { actualCloseDate: null },
            {
              updatedAt: {
                gte: monthStart,
                lte: monthEnd,
              },
            },
          ],
        },
      ];
    }
    // For "Total Revenue", show all closed-won deals (no date filter)

    const deals = await prisma.deal.findMany({
      where,
      select: {
        value: true,
        currency: true,
        actualCloseDate: true,
        updatedAt: true,
      },
      orderBy: [
        { actualCloseDate: 'asc' },
        { updatedAt: 'desc' },
      ],
    });

    // For metric/kpi widgets, return total revenue
    if (widgetType === 'metric' || widgetType === 'kpi') {
      const totalRevenue = deals.reduce((sum, deal) => sum + Number(deal.value || 0), 0);
      
      // Debug logging for revenue widgets
      if (config?.title?.toLowerCase().includes('revenue')) {
        console.log('[Dashboard] Revenue Calculation:', {
          companyId,
          widgetTitle: config?.title,
          isMonthlyRevenue,
          totalDeals: deals.length,
          totalRevenue,
          deals: deals.map(d => ({
            value: d.value,
            actualCloseDate: d.actualCloseDate,
            updatedAt: d.updatedAt,
          })),
        });
      }
      
      return totalRevenue;
    }

    if (widgetType === 'chart') {
      // Group by month for revenue trend
      // For charts, show last 6 months of data
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      sixMonthsAgo.setDate(1); // Start of month

      const chartDeals = deals.filter((deal) => {
        const dealDate = deal.actualCloseDate || deal.updatedAt;
        return dealDate && new Date(dealDate) >= sixMonthsAgo;
      });

      const monthlyRevenue = chartDeals.reduce((acc: any, deal) => {
        const dealDate = deal.actualCloseDate || deal.updatedAt;
        if (!dealDate) return acc;
        const month = new Date(dealDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        acc[month] = (acc[month] || 0) + Number(deal.value || 0);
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

