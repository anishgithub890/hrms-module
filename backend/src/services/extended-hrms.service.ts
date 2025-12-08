import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class ExtendedHRMSService {
  // ==================== SUCCESSION & DEVELOPMENT ====================
  async createSuccessionPlan(data: {
    name: string;
    description?: string;
    positionId?: string;
    employeeId?: string;
    status?: string;
    priority?: string;
    companyId: string;
    createdById: string;
  }) {
    const plan = await prisma.successionPlan.create({
      data: {
        name: data.name,
        description: data.description,
        positionId: data.positionId,
        employeeId: data.employeeId,
        status: data.status || 'draft',
        priority: data.priority || 'medium',
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        position: { select: { id: true, title: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { candidates: true, developmentPlans: true } },
      },
    });

    WebhookService.emit('succession_plan.created' as any, 'succession_plan', plan.id, data.companyId, plan);
    return plan;
  }

  async getSuccessionPlans(companyId: string, pagination: PaginationParams, filters: any = {}) {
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
    if (filters.positionId) where.positionId = filters.positionId;
    if (filters.employeeId) where.employeeId = filters.employeeId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [plans, total] = await Promise.all([
      prisma.successionPlan.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          position: { select: { id: true, title: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { candidates: true, developmentPlans: true } },
        },
      }),
      prisma.successionPlan.count({ where }),
    ]);

    return { plans, total };
  }

  async getSuccessionPlanById(id: string, companyId: string) {
    const plan = await prisma.successionPlan.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        position: { select: { id: true, title: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { candidates: true, developmentPlans: true } },
      },
    });
    if (!plan) throw new AppError('Succession plan not found', 404);
    return plan;
  }

  async updateSuccessionPlan(id: string, companyId: string, data: any) {
    await this.getSuccessionPlanById(id, companyId);
    const updated = await prisma.successionPlan.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        positionId: data.positionId,
        employeeId: data.employeeId,
        status: data.status,
        priority: data.priority,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        position: { select: { id: true, title: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { candidates: true, developmentPlans: true } },
      },
    });
    WebhookService.emit('succession_plan.updated' as any, 'succession_plan', id, companyId, updated);
    return updated;
  }

  async deleteSuccessionPlan(id: string, companyId: string) {
    await this.getSuccessionPlanById(id, companyId);
    await prisma.successionPlan.delete({ where: { id } });
    WebhookService.emit('succession_plan.deleted' as any, 'succession_plan', id, companyId, { id });
    return { message: 'Succession plan deleted successfully' };
  }

  async addSuccessionCandidate(data: {
    planId: string;
    employeeId: string;
    readiness?: string;
    potential?: string;
    risk?: string;
    notes?: string;
    companyId: string;
  }) {
    const plan = await prisma.successionPlan.findFirst({
      where: { id: data.planId, companyId: data.companyId },
    });
    if (!plan) throw new AppError('Succession plan not found', 404);

    const candidate = await prisma.successionCandidate.upsert({
      where: {
        planId_employeeId: {
          planId: data.planId,
          employeeId: data.employeeId,
        },
      },
      update: {
        readiness: data.readiness || 'low',
        potential: data.potential || 'medium',
        risk: data.risk || 'low',
        notes: data.notes,
      },
      create: {
        planId: data.planId,
        employeeId: data.employeeId,
        readiness: data.readiness || 'low',
        potential: data.potential || 'medium',
        risk: data.risk || 'low',
        notes: data.notes,
        companyId: data.companyId,
      },
      include: {
        plan: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('succession_candidate.created' as any, 'succession_candidate', candidate.id, data.companyId, candidate);
    return candidate;
  }

  async createDevelopmentPlan(data: {
    employeeId: string;
    title: string;
    description?: string;
    type?: string;
    startDate: Date;
    endDate: Date;
    status?: string;
    successionPlanId?: string;
    companyId: string;
    createdById: string;
  }) {
    const plan = await prisma.developmentPlan.create({
      data: {
        employeeId: data.employeeId,
        title: data.title,
        description: data.description,
        type: data.type || 'career',
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status || 'draft',
        progress: 0,
        successionPlanId: data.successionPlanId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        successionPlan: { select: { id: true, name: true } },
        _count: { select: { activities: true, milestones: true } },
      },
    });

    WebhookService.emit('development_plan.created' as any, 'development_plan', plan.id, data.companyId, plan);
    return plan;
  }

  async getDevelopmentPlans(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    if (filters.successionPlanId) where.successionPlanId = filters.successionPlanId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [plans, total] = await Promise.all([
      prisma.developmentPlan.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          successionPlan: { select: { id: true, name: true } },
          _count: { select: { activities: true, milestones: true } },
        },
      }),
      prisma.developmentPlan.count({ where }),
    ]);

    return { plans, total };
  }

  async getDevelopmentPlanById(id: string, companyId: string) {
    const plan = await prisma.developmentPlan.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        successionPlan: { select: { id: true, name: true } },
        _count: { select: { activities: true, milestones: true } },
      },
    });
    if (!plan) throw new AppError('Development plan not found', 404);
    return plan;
  }

  async updateDevelopmentPlan(id: string, companyId: string, data: any) {
    await this.getDevelopmentPlanById(id, companyId);
    const updated = await prisma.developmentPlan.update({
      where: { id },
      data: {
        employeeId: data.employeeId,
        title: data.title,
        description: data.description,
        type: data.type,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        status: data.status,
        progress: data.progress,
        successionPlanId: data.successionPlanId,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        successionPlan: { select: { id: true, name: true } },
        _count: { select: { activities: true, milestones: true } },
      },
    });
    WebhookService.emit('development_plan.updated' as any, 'development_plan', id, companyId, updated);
    return updated;
  }

  async deleteDevelopmentPlan(id: string, companyId: string) {
    await this.getDevelopmentPlanById(id, companyId);
    await prisma.developmentPlan.delete({ where: { id } });
    WebhookService.emit('development_plan.deleted' as any, 'development_plan', id, companyId, { id });
    return { message: 'Development plan deleted successfully' };
  }

  // ==================== COMPENSATION MANAGEMENT ====================
  async createCompensationPlan(data: {
    name: string;
    description?: string;
    type?: string;
    status?: string;
    startDate: Date;
    endDate: Date;
    eligibilityCriteria?: any;
    calculationMethod?: string;
    companyId: string;
    createdById: string;
  }) {
    const plan = await prisma.compensationPlan.create({
      data: {
        name: data.name,
        description: data.description,
        type: data.type || 'variable_pay',
        status: data.status || 'draft',
        startDate: data.startDate,
        endDate: data.endDate,
        eligibilityCriteria: data.eligibilityCriteria,
        calculationMethod: data.calculationMethod,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { components: true, allocations: true } },
      },
    });

    WebhookService.emit('compensation_plan.created' as any, 'compensation_plan', plan.id, data.companyId, plan);
    return plan;
  }

  async getCompensationPlans(companyId: string, pagination: PaginationParams, filters: any = {}) {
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

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [plans, total] = await Promise.all([
      prisma.compensationPlan.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { components: true, allocations: true } },
        },
      }),
      prisma.compensationPlan.count({ where }),
    ]);

    return { plans, total };
  }

  async getCompensationPlanById(id: string, companyId: string) {
    const plan = await prisma.compensationPlan.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { components: true, allocations: true } },
      },
    });
    if (!plan) throw new AppError('Compensation plan not found', 404);
    return plan;
  }

  async updateCompensationPlan(id: string, companyId: string, data: any) {
    await this.getCompensationPlanById(id, companyId);
    const updated = await prisma.compensationPlan.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        type: data.type,
        status: data.status,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        eligibilityCriteria: data.eligibilityCriteria,
        calculationMethod: data.calculationMethod,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { components: true, allocations: true } },
      },
    });
    WebhookService.emit('compensation_plan.updated' as any, 'compensation_plan', id, companyId, updated);
    return updated;
  }

  async deleteCompensationPlan(id: string, companyId: string) {
    await this.getCompensationPlanById(id, companyId);
    await prisma.compensationPlan.delete({ where: { id } });
    WebhookService.emit('compensation_plan.deleted' as any, 'compensation_plan', id, companyId, { id });
    return { message: 'Compensation plan deleted successfully' };
  }

  async createCompensationAllocation(data: {
    planId: string;
    componentId?: string;
    employeeId: string;
    amount: number;
    currency?: string;
    percentage?: number;
    status?: string;
    notes?: string;
    companyId: string;
    createdById: string;
  }) {
    const allocation = await prisma.compensationAllocation.create({
      data: {
        planId: data.planId,
        componentId: data.componentId,
        employeeId: data.employeeId,
        amount: data.amount,
        currency: data.currency || 'AED',
        percentage: data.percentage,
        status: data.status || 'pending',
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        component: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('compensation_allocation.created' as any, 'compensation_allocation', allocation.id, data.companyId, allocation);
    return allocation;
  }

  async getCompensationAllocations(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.planId) where.planId = filters.planId;
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.status) where.status = filters.status;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [allocations, total] = await Promise.all([
      prisma.compensationAllocation.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          plan: { select: { id: true, name: true } },
          component: { select: { id: true, name: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.compensationAllocation.count({ where }),
    ]);

    return { allocations, total };
  }

  async getCompensationAllocationById(id: string, companyId: string) {
    const allocation = await prisma.compensationAllocation.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        component: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    if (!allocation) throw new AppError('Compensation allocation not found', 404);
    return allocation;
  }

  async updateCompensationAllocation(id: string, companyId: string, data: any) {
    await this.getCompensationAllocationById(id, companyId);
    const updated = await prisma.compensationAllocation.update({
      where: { id },
      data: {
        planId: data.planId,
        componentId: data.componentId,
        employeeId: data.employeeId,
        amount: data.amount,
        currency: data.currency,
        percentage: data.percentage,
        status: data.status,
        notes: data.notes,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        component: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('compensation_allocation.updated' as any, 'compensation_allocation', id, companyId, updated);
    return updated;
  }

  async deleteCompensationAllocation(id: string, companyId: string) {
    await this.getCompensationAllocationById(id, companyId);
    await prisma.compensationAllocation.delete({ where: { id } });
    WebhookService.emit('compensation_allocation.deleted' as any, 'compensation_allocation', id, companyId, { id });
    return { message: 'Compensation allocation deleted successfully' };
  }

  // ==================== ORGANIZATIONAL MANAGEMENT ====================
  async createPosition(data: {
    code: string;
    title: string;
    jobProfileId?: string;
    departmentId?: string;
    costCenterId?: string;
    reportsToId?: string;
    employeeId?: string;
    status?: string;
    isActive?: boolean;
    startDate?: Date;
    endDate?: Date;
    companyId: string;
  }) {
    const existing = await prisma.position.findUnique({
      where: {
        companyId_code: {
          companyId: data.companyId,
          code: data.code,
        },
      },
    });
    if (existing) throw new AppError('Position with this code already exists', 400);

    const position = await prisma.position.create({
      data: {
        code: data.code,
        title: data.title,
        jobProfileId: data.jobProfileId,
        departmentId: data.departmentId,
        costCenterId: data.costCenterId,
        reportsToId: data.reportsToId,
        employeeId: data.employeeId,
        status: data.status || 'vacant',
        isActive: data.isActive !== false,
        startDate: data.startDate,
        endDate: data.endDate,
        companyId: data.companyId,
      },
      include: {
        jobProfile: { select: { id: true, title: true } },
        department: { select: { id: true, name: true } },
        costCenter: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        reportsTo: { select: { id: true, title: true } },
      },
    });

    WebhookService.emit('position.created' as any, 'position', position.id, data.companyId, position);
    return position;
  }

  async getPositions(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { code: { contains: filters.search, mode: 'insensitive' } },
        { title: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.costCenterId) where.costCenterId = filters.costCenterId;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [positions, total] = await Promise.all([
      prisma.position.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          jobProfile: { select: { id: true, title: true } },
          department: { select: { id: true, name: true } },
          costCenter: { select: { id: true, name: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.position.count({ where }),
    ]);

    return { positions, total };
  }

  async createJobProfile(data: {
    code: string;
    title: string;
    description?: string;
    requirements?: string;
    responsibilities?: string;
    qualifications?: string;
    experienceLevel?: string;
    salaryRangeMin?: number;
    salaryRangeMax?: number;
    currency?: string;
    isActive?: boolean;
    companyId: string;
  }) {
    const existing = await prisma.jobProfile.findUnique({
      where: {
        companyId_code: {
          companyId: data.companyId,
          code: data.code,
        },
      },
    });
    if (existing) throw new AppError('Job profile with this code already exists', 400);

    const profile = await prisma.jobProfile.create({
      data: {
        code: data.code,
        title: data.title,
        description: data.description,
        requirements: data.requirements,
        responsibilities: data.responsibilities,
        qualifications: data.qualifications,
        experienceLevel: data.experienceLevel,
        salaryRangeMin: data.salaryRangeMin,
        salaryRangeMax: data.salaryRangeMax,
        currency: data.currency || 'AED',
        isActive: data.isActive !== false,
        companyId: data.companyId,
      },
      include: {
        _count: { select: { positions: true, requisitions: true } },
      },
    });

    WebhookService.emit('job_profile.created' as any, 'job_profile', profile.id, data.companyId, profile);
    return profile;
  }

  async getJobProfiles(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { code: { contains: filters.search, mode: 'insensitive' } },
        { title: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isActive !== undefined) where.isActive = filters.isActive;
    if (filters.experienceLevel) where.experienceLevel = filters.experienceLevel;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [profiles, total] = await Promise.all([
      prisma.jobProfile.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          _count: { select: { positions: true, requisitions: true } },
        },
      }),
      prisma.jobProfile.count({ where }),
    ]);

    return { profiles, total };
  }

  // ==================== TIME & ATTENDANCE ====================
  async createShift(data: {
    name: string;
    code?: string;
    startTime: Date;
    endTime: Date;
    breakDuration?: number;
    isNightShift?: boolean;
    isFlexible?: boolean;
    companyId: string;
  }) {
    if (data.code) {
      const existing = await prisma.shift.findUnique({
        where: {
          companyId_code: {
            companyId: data.companyId,
            code: data.code,
          },
        },
      });
      if (existing) throw new AppError('Shift with this code already exists', 400);
    }

    const shift = await prisma.shift.create({
      data: {
        name: data.name,
        code: data.code,
        startTime: data.startTime,
        endTime: data.endTime,
        breakDuration: data.breakDuration || 0,
        isNightShift: data.isNightShift || false,
        isFlexible: data.isFlexible || false,
        companyId: data.companyId,
      },
      include: {
        _count: { select: { rosters: true } },
      },
    });

    WebhookService.emit('shift.created' as any, 'shift', shift.id, data.companyId, shift);
    return shift;
  }

  async getShifts(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { code: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [shifts, total] = await Promise.all([
      prisma.shift.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          _count: { select: { rosters: true } },
        },
      }),
      prisma.shift.count({ where }),
    ]);

    return { shifts, total };
  }

  async createRoster(data: {
    name: string;
    periodStart: Date;
    periodEnd: Date;
    status?: string;
    departmentId?: string;
    companyId: string;
    createdById: string;
  }) {
    const roster = await prisma.roster.create({
      data: {
        name: data.name,
        periodStart: data.periodStart,
        periodEnd: data.periodEnd,
        status: data.status || 'draft',
        departmentId: data.departmentId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        _count: { select: { shifts: true } },
      },
    });

    WebhookService.emit('roster.created' as any, 'roster', roster.id, data.companyId, roster);
    return roster;
  }

  async getRosters(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.departmentId) where.departmentId = filters.departmentId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [rosters, total] = await Promise.all([
      prisma.roster.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          department: { select: { id: true, name: true } },
          _count: { select: { shifts: true } },
        },
      }),
      prisma.roster.count({ where }),
    ]);

    return { rosters, total };
  }

  // ==================== SERVICE CENTER ====================
  async createServiceRequest(data: {
    ticketNumber: string;
    title: string;
    description?: string;
    category: string;
    priority?: string;
    status?: string;
    employeeId?: string;
    userId?: string;
    assignedToId?: string;
    attachments?: any;
    companyId: string;
  }) {
    const existing = await prisma.serviceRequest.findUnique({
      where: { ticketNumber: data.ticketNumber },
    });
    if (existing) throw new AppError('Service request with this ticket number already exists', 400);

    const request = await prisma.serviceRequest.create({
      data: {
        ticketNumber: data.ticketNumber,
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority || 'medium',
        status: data.status || 'open',
        employeeId: data.employeeId,
        userId: data.userId,
        assignedToId: data.assignedToId,
        attachments: data.attachments,
        companyId: data.companyId,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { comments: true, history: true } },
      },
    });

    WebhookService.emit('service_request.created' as any, 'service_request', request.id, data.companyId, request);
    return request;
  }

  async getServiceRequests(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { ticketNumber: { contains: filters.search, mode: 'insensitive' } },
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.category) where.category = filters.category;
    if (filters.priority) where.priority = filters.priority;
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.assignedToId) where.assignedToId = filters.assignedToId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [requests, total] = await Promise.all([
      prisma.serviceRequest.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { comments: true, history: true } },
        },
      }),
      prisma.serviceRequest.count({ where }),
    ]);

    return { requests, total };
  }

  async getServiceRequestById(id: string, companyId: string) {
    const request = await prisma.serviceRequest.findFirst({
      where: { id, companyId },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        history: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
      },
    });

    if (!request) throw new AppError('Service request not found', 404);
    return request;
  }

  async updateServiceRequest(id: string, companyId: string, data: any) {
    await this.getServiceRequestById(id, companyId);
    const updated = await prisma.serviceRequest.update({
      where: { id },
      data: {
        ...data,
        resolvedAt: data.status === 'resolved' && !data.resolvedAt ? new Date() : data.resolvedAt,
        closedAt: data.status === 'closed' && !data.closedAt ? new Date() : data.closedAt,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('service_request.updated' as any, 'service_request', id, companyId, updated);
    return updated;
  }

  async addServiceRequestComment(data: {
    requestId: string;
    comment: string;
    isInternal?: boolean;
    userId: string;
    companyId: string;
  }) {
    await this.getServiceRequestById(data.requestId, data.companyId);

    const comment = await prisma.serviceRequestComment.create({
      data: {
        requestId: data.requestId,
        comment: data.comment,
        isInternal: data.isInternal || false,
        userId: data.userId,
        companyId: data.companyId,
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        request: { select: { id: true, ticketNumber: true, title: true } },
      },
    });

    WebhookService.emit('service_request_comment.created' as any, 'service_request_comment', comment.id, data.companyId, comment);
    return comment;
  }

  // ==================== TRAVEL MANAGEMENT ====================
  async createTravelRequest(data: {
    employeeId: string;
    purpose: string;
    destination: string;
    startDate: Date;
    endDate: Date;
    travelType?: string;
    status?: string;
    estimatedCost?: number;
    currency?: string;
    notes?: string;
    companyId: string;
    createdById: string;
  }) {
    const request = await prisma.travelRequest.create({
      data: {
        employeeId: data.employeeId,
        purpose: data.purpose,
        destination: data.destination,
        startDate: data.startDate,
        endDate: data.endDate,
        travelType: data.travelType || 'domestic',
        status: data.status || 'pending',
        estimatedCost: data.estimatedCost,
        currency: data.currency || 'AED',
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { expenses: true, advances: true } },
      },
    });

    WebhookService.emit('travel_request.created' as any, 'travel_request', request.id, data.companyId, request);
    return request;
  }

  async getTravelRequests(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.status) where.status = filters.status;
    if (filters.travelType) where.travelType = filters.travelType;
    if (filters.startDateFrom) where.startDate = { ...where.startDate, gte: new Date(filters.startDateFrom) };
    if (filters.startDateTo) where.startDate = { ...where.startDate, lte: new Date(filters.startDateTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [requests, total] = await Promise.all([
      prisma.travelRequest.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { expenses: true, advances: true } },
        },
      }),
      prisma.travelRequest.count({ where }),
    ]);

    return { requests, total };
  }
}

