import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class WorkforcePlanningService {
  // ==================== WORKFORCE PLANS ====================
  async createWorkforcePlan(data: {
    name: string;
    description?: string;
    type?: string;
    startDate: Date;
    endDate: Date;
    status?: string;
    scenario?: string;
    companyId: string;
    createdById: string;
  }) {
    const plan = await prisma.workforcePlan.create({
      data: {
        name: data.name,
        description: data.description,
        type: data.type || 'strategic',
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status || 'draft',
        scenario: data.scenario,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { positions: true, budgets: true } },
      },
    });

    WebhookService.emit('workforce_plan.created' as any, 'workforce_plan', plan.id, data.companyId, plan);
    return plan;
  }

  async getWorkforcePlans(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    if (filters.scenario) where.scenario = filters.scenario;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [plans, total] = await Promise.all([
      prisma.workforcePlan.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { positions: true, budgets: true } },
        },
      }),
      prisma.workforcePlan.count({ where }),
    ]);

    return { plans, total };
  }

  async getWorkforcePlanById(id: string, companyId: string) {
    const plan = await prisma.workforcePlan.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        positions: {
          include: {
            position: { select: { id: true, title: true } },
            jobProfile: { select: { id: true, title: true } },
            department: { select: { id: true, name: true } },
          },
        },
        budgets: {
          orderBy: { year: 'asc', quarter: 'asc' },
        },
      },
    });

    if (!plan) throw new AppError('Workforce plan not found', 404);
    return plan;
  }

  async updateWorkforcePlan(id: string, companyId: string, data: any) {
    await this.getWorkforcePlanById(id, companyId);
    const updated = await prisma.workforcePlan.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('workforce_plan.updated' as any, 'workforce_plan', id, companyId, updated);
    return updated;
  }

  async deleteWorkforcePlan(id: string, companyId: string) {
    const plan = await this.getWorkforcePlanById(id, companyId);
    await prisma.workforcePlan.delete({ where: { id } });
    WebhookService.emit('workforce_plan.deleted' as any, 'workforce_plan', id, companyId, { id, name: plan.name });
    return { message: 'Workforce plan deleted successfully' };
  }

  // ==================== WORKFORCE PLAN POSITIONS ====================
  async addWorkforcePlanPosition(data: {
    planId: string;
    positionId?: string;
    jobProfileId?: string;
    departmentId?: string;
    currentHeadcount: number;
    plannedHeadcount: number;
    quarter?: number;
    year: number;
    reason?: string;
    priority?: string;
    companyId: string;
  }) {
    const plan = await prisma.workforcePlan.findFirst({
      where: { id: data.planId, companyId: data.companyId },
    });
    if (!plan) throw new AppError('Workforce plan not found', 404);

    const gap = data.plannedHeadcount - data.currentHeadcount;

    const position = await prisma.workforcePlanPosition.create({
      data: {
        planId: data.planId,
        positionId: data.positionId,
        jobProfileId: data.jobProfileId,
        departmentId: data.departmentId,
        currentHeadcount: data.currentHeadcount,
        plannedHeadcount: data.plannedHeadcount,
        gap,
        quarter: data.quarter,
        year: data.year,
        reason: data.reason,
        priority: data.priority || 'medium',
        companyId: data.companyId,
      },
      include: {
        plan: { select: { id: true, name: true } },
        position: { select: { id: true, title: true } },
        jobProfile: { select: { id: true, title: true } },
        department: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('workforce_plan_position.created' as any, 'workforce_plan_position', position.id, data.companyId, position);
    return position;
  }

  async getWorkforcePlanPositions(planId: string, companyId: string) {
    const plan = await prisma.workforcePlan.findFirst({
      where: { id: planId, companyId },
    });
    if (!plan) throw new AppError('Workforce plan not found', 404);

    const positions = await prisma.workforcePlanPosition.findMany({
      where: { planId, companyId },
      include: {
        position: { select: { id: true, title: true } },
        jobProfile: { select: { id: true, title: true } },
        department: { select: { id: true, name: true } },
      },
      orderBy: { year: 'asc', quarter: 'asc' },
    });

    return positions;
  }

  async updateWorkforcePlanPosition(id: string, companyId: string, data: any) {
    const position = await prisma.workforcePlanPosition.findFirst({
      where: { id, companyId },
    });
    if (!position) throw new AppError('Workforce plan position not found', 404);

    // Recalculate gap if headcount changed
    if (data.plannedHeadcount !== undefined || data.currentHeadcount !== undefined) {
      const plannedHeadcount = data.plannedHeadcount ?? position.plannedHeadcount;
      const currentHeadcount = data.currentHeadcount ?? position.currentHeadcount;
      data.gap = plannedHeadcount - currentHeadcount;
    }

    const updated = await prisma.workforcePlanPosition.update({
      where: { id },
      data,
      include: {
        plan: { select: { id: true, name: true } },
        position: { select: { id: true, title: true } },
        jobProfile: { select: { id: true, title: true } },
        department: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('workforce_plan_position.updated' as any, 'workforce_plan_position', id, companyId, updated);
    return updated;
  }

  async deleteWorkforcePlanPosition(id: string, companyId: string) {
    const position = await prisma.workforcePlanPosition.findFirst({
      where: { id, companyId },
    });
    if (!position) throw new AppError('Workforce plan position not found', 404);

    await prisma.workforcePlanPosition.delete({ where: { id } });
    WebhookService.emit('workforce_plan_position.deleted' as any, 'workforce_plan_position', id, companyId, { id });
    return { message: 'Workforce plan position deleted successfully' };
  }

  // ==================== WORKFORCE BUDGETS ====================
  async addWorkforceBudget(data: {
    planId: string;
    category: string;
    amount: number;
    currency?: string;
    quarter?: number;
    year: number;
    notes?: string;
    companyId: string;
  }) {
    const plan = await prisma.workforcePlan.findFirst({
      where: { id: data.planId, companyId: data.companyId },
    });
    if (!plan) throw new AppError('Workforce plan not found', 404);

    const budget = await prisma.workforceBudget.create({
      data: {
        planId: data.planId,
        category: data.category,
        amount: data.amount,
        currency: data.currency || 'AED',
        quarter: data.quarter,
        year: data.year,
        notes: data.notes,
        companyId: data.companyId,
      },
      include: {
        plan: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('workforce_budget.created' as any, 'workforce_budget', budget.id, data.companyId, budget);
    return budget;
  }

  async getWorkforceBudgets(planId: string, companyId: string) {
    const plan = await prisma.workforcePlan.findFirst({
      where: { id: planId, companyId },
    });
    if (!plan) throw new AppError('Workforce plan not found', 404);

    const budgets = await prisma.workforceBudget.findMany({
      where: { planId, companyId },
      include: {
        plan: { select: { id: true, name: true } },
      },
      orderBy: { year: 'asc', quarter: 'asc', category: 'asc' },
    });

    return budgets;
  }

  async updateWorkforceBudget(id: string, companyId: string, data: any) {
    const budget = await prisma.workforceBudget.findFirst({
      where: { id, companyId },
    });
    if (!budget) throw new AppError('Workforce budget not found', 404);

    const updated = await prisma.workforceBudget.update({
      where: { id },
      data,
      include: {
        plan: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('workforce_budget.updated' as any, 'workforce_budget', id, companyId, updated);
    return updated;
  }

  async deleteWorkforceBudget(id: string, companyId: string) {
    const budget = await prisma.workforceBudget.findFirst({
      where: { id, companyId },
    });
    if (!budget) throw new AppError('Workforce budget not found', 404);

    await prisma.workforceBudget.delete({ where: { id } });
    WebhookService.emit('workforce_budget.deleted' as any, 'workforce_budget', id, companyId, { id });
    return { message: 'Workforce budget deleted successfully' };
  }
}

