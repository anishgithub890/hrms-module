import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class EmployeeJourneyService {
  // ==================== EMPLOYEE JOURNEYS ====================
  async createEmployeeJourney(data: {
    name: string;
    description?: string;
    trigger?: string;
    isActive?: boolean;
    companyId: string;
    createdById: string;
  }) {
    const journey = await prisma.employeeJourney.create({
      data: {
        name: data.name,
        description: data.description,
        trigger: data.trigger || 'manual',
        isActive: data.isActive !== false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        steps: { orderBy: { order: 'asc' } },
        _count: { select: { instances: true } },
      },
    });

    WebhookService.emit('employee_journey.created' as any, 'employee_journey', journey.id, data.companyId, journey);
    return journey;
  }

  async getEmployeeJourneys(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.trigger) where.trigger = filters.trigger;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [journeys, total] = await Promise.all([
      prisma.employeeJourney.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          steps: { take: 5, orderBy: { order: 'asc' } },
          _count: { select: { instances: true } },
        },
      }),
      prisma.employeeJourney.count({ where }),
    ]);

    return { journeys, total };
  }

  async getEmployeeJourneyById(id: string, companyId: string) {
    const journey = await prisma.employeeJourney.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        steps: { orderBy: { order: 'asc' } },
        instances: {
          take: 10,
          orderBy: { startedAt: 'desc' },
          include: {
            employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
      },
    });

    if (!journey) throw new AppError('Employee journey not found', 404);
    return journey;
  }

  async updateEmployeeJourney(id: string, companyId: string, data: any) {
    await this.getEmployeeJourneyById(id, companyId);
    const updated = await prisma.employeeJourney.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        steps: { orderBy: { order: 'asc' } },
      },
    });
    WebhookService.emit('employee_journey.updated' as any, 'employee_journey', id, companyId, updated);
    return updated;
  }

  async deleteEmployeeJourney(id: string, companyId: string) {
    const journey = await this.getEmployeeJourneyById(id, companyId);
    await prisma.employeeJourney.delete({ where: { id } });
    WebhookService.emit('employee_journey.deleted' as any, 'employee_journey', id, companyId, { id, name: journey.name });
    return { message: 'Employee journey deleted successfully' };
  }

  // ==================== EMPLOYEE JOURNEY STEPS ====================
  async createEmployeeJourneyStep(data: {
    journeyId: string;
    title: string;
    description?: string;
    type?: string;
    order: number;
    dueDays?: number;
    isRequired?: boolean;
    assigneeType?: string;
    action?: string;
    config?: any;
    companyId: string;
  }) {
    const journey = await prisma.employeeJourney.findFirst({
      where: { id: data.journeyId, companyId: data.companyId },
    });
    if (!journey) throw new AppError('Employee journey not found', 404);

    const step = await prisma.employeeJourneyStep.create({
      data: {
        journeyId: data.journeyId,
        title: data.title,
        description: data.description,
        type: data.type || 'task',
        order: data.order,
        dueDays: data.dueDays,
        isRequired: data.isRequired !== false,
        assigneeType: data.assigneeType,
        action: data.action,
        config: data.config,
        companyId: data.companyId,
      },
      include: {
        journey: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('employee_journey_step.created' as any, 'employee_journey_step', step.id, data.companyId, step);
    return step;
  }

  async getEmployeeJourneySteps(journeyId: string, companyId: string) {
    const journey = await prisma.employeeJourney.findFirst({
      where: { id: journeyId, companyId },
    });
    if (!journey) throw new AppError('Employee journey not found', 404);

    const steps = await prisma.employeeJourneyStep.findMany({
      where: { journeyId, companyId },
      orderBy: { order: 'asc' },
      include: {
        journey: { select: { id: true, name: true } },
      },
    });

    return steps;
  }

  async getEmployeeJourneyStepById(id: string, companyId: string) {
    const step = await prisma.employeeJourneyStep.findFirst({
      where: { id, companyId },
      include: {
        journey: { select: { id: true, name: true } },
      },
    });

    if (!step) throw new AppError('Employee journey step not found', 404);
    return step;
  }

  async updateEmployeeJourneyStep(id: string, companyId: string, data: any) {
    await this.getEmployeeJourneyStepById(id, companyId);
    const updated = await prisma.employeeJourneyStep.update({
      where: { id },
      data,
      include: {
        journey: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('employee_journey_step.updated' as any, 'employee_journey_step', id, companyId, updated);
    return updated;
  }

  async deleteEmployeeJourneyStep(id: string, companyId: string) {
    const step = await this.getEmployeeJourneyStepById(id, companyId);
    await prisma.employeeJourneyStep.delete({ where: { id } });
    WebhookService.emit('employee_journey_step.deleted' as any, 'employee_journey_step', id, companyId, { id, title: step.title });
    return { message: 'Employee journey step deleted successfully' };
  }

  // ==================== EMPLOYEE JOURNEY INSTANCES ====================
  async createEmployeeJourneyInstance(data: {
    journeyId: string;
    employeeId: string;
    companyId: string;
  }) {
    const journey = await prisma.employeeJourney.findFirst({
      where: { id: data.journeyId, companyId: data.companyId },
    });
    if (!journey) throw new AppError('Employee journey not found', 404);

    // Create instance
    const instance = await prisma.employeeJourneyInstance.create({
      data: {
        journeyId: data.journeyId,
        employeeId: data.employeeId,
        status: 'not_started',
        progress: 0,
        companyId: data.companyId,
      },
      include: {
        journey: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    // Create step instances for all steps in the journey
    const steps = await prisma.employeeJourneyStep.findMany({
      where: { journeyId: data.journeyId, companyId: data.companyId },
      orderBy: { order: 'asc' },
    });

    if (steps.length > 0) {
      await prisma.employeeJourneyStepInstance.createMany({
        data: steps.map((step) => ({
          instanceId: instance.id,
          stepId: step.id,
          status: 'pending',
          companyId: data.companyId,
        })),
      });
    }

    const updatedInstance = await prisma.employeeJourneyInstance.findFirst({
      where: { id: instance.id },
      include: {
        journey: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        steps: {
          include: {
            step: { select: { id: true, title: true, order: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    WebhookService.emit('employee_journey_instance.created' as any, 'employee_journey_instance', instance.id, data.companyId, updatedInstance);
    return updatedInstance;
  }

  async getEmployeeJourneyInstances(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.journeyId) where.journeyId = filters.journeyId;
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.status) where.status = filters.status;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { startedAt: 'desc' };

    const [instances, total] = await Promise.all([
      prisma.employeeJourneyInstance.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          journey: { select: { id: true, name: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.employeeJourneyInstance.count({ where }),
    ]);

    return { instances, total };
  }

  async getEmployeeJourneyInstanceById(id: string, companyId: string) {
    const instance = await prisma.employeeJourneyInstance.findFirst({
      where: { id, companyId },
      include: {
        journey: {
          include: {
            steps: { orderBy: { order: 'asc' } },
          },
        },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        steps: {
          include: {
            step: { select: { id: true, title: true, order: true, type: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!instance) throw new AppError('Employee journey instance not found', 404);
    return instance;
  }

  async updateEmployeeJourneyInstance(id: string, companyId: string, data: any) {
    await this.getEmployeeJourneyInstanceById(id, companyId);
    
    // Calculate progress if status changed
    if (data.status === 'completed' && !data.completedAt) {
      data.completedAt = new Date();
    }

    const updated = await prisma.employeeJourneyInstance.update({
      where: { id },
      data,
      include: {
        journey: { select: { id: true, name: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('employee_journey_instance.updated' as any, 'employee_journey_instance', id, companyId, updated);
    return updated;
  }

  async deleteEmployeeJourneyInstance(id: string, companyId: string) {
    await this.getEmployeeJourneyInstanceById(id, companyId);
    await prisma.employeeJourneyInstance.delete({ where: { id } });
    WebhookService.emit('employee_journey_instance.deleted' as any, 'employee_journey_instance', id, companyId, { id });
    return { message: 'Employee journey instance deleted successfully' };
  }

  // ==================== EMPLOYEE JOURNEY STEP INSTANCES ====================
  async updateEmployeeJourneyStepInstance(id: string, companyId: string, data: any) {
    const stepInstance = await prisma.employeeJourneyStepInstance.findFirst({
      where: { id, companyId },
      include: {
        instance: { select: { id: true } },
        step: { select: { id: true, title: true } },
      },
    });
    if (!stepInstance) throw new AppError('Employee journey step instance not found', 404);

    // Update step instance
    const updated = await prisma.employeeJourneyStepInstance.update({
      where: { id },
      data: {
        ...data,
        completedAt: data.status === 'completed' && !data.completedAt ? new Date() : data.completedAt,
      },
      include: {
        instance: { select: { id: true } },
        step: { select: { id: true, title: true } },
      },
    });

    // Update journey instance progress
    const allSteps = await prisma.employeeJourneyStepInstance.findMany({
      where: { instanceId: stepInstance.instanceId, companyId },
    });
    const completedSteps = allSteps.filter((s) => s.status === 'completed').length;
    const totalSteps = allSteps.length;
    const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

    const instanceStatus = progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'not_started';

    await prisma.employeeJourneyInstance.update({
      where: { id: stepInstance.instanceId },
      data: {
        progress,
        status: instanceStatus,
        completedAt: progress === 100 ? new Date() : undefined,
      },
    });

    WebhookService.emit('employee_journey_step_instance.updated' as any, 'employee_journey_step_instance', id, companyId, updated);
    return updated;
  }

  async getEmployeeJourneyStepInstanceById(id: string, companyId: string) {
    const stepInstance = await prisma.employeeJourneyStepInstance.findFirst({
      where: { id, companyId },
      include: {
        instance: {
          include: {
            journey: { select: { id: true, name: true } },
            employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        step: { select: { id: true, title: true, order: true, type: true } },
      },
    });

    if (!stepInstance) throw new AppError('Employee journey step instance not found', 404);
    return stepInstance;
  }
}

