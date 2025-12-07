import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class SalesProcessService {
  // ==================== SALES PROCESS ====================
  async createSalesProcess(data: {
    name: string;
    description?: string;
    entityType?: string;
    isActive?: boolean;
    isDefault?: boolean;
    companyId: string;
    createdById: string;
  }) {
    // If setting as default, unset other defaults
    if (data.isDefault) {
      await prisma.salesProcess.updateMany({
        where: {
          companyId: data.companyId,
          entityType: data.entityType || 'deal',
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    const process = await prisma.salesProcess.create({
      data: {
        name: data.name,
        description: data.description,
        entityType: data.entityType || 'deal',
        isActive: data.isActive !== false,
        isDefault: data.isDefault || false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        stages: { orderBy: { order: 'asc' } },
      },
    });

    WebhookService.emit('sales_process.created' as any, 'sales_process', process.id, data.companyId, process);
    return process;
  }

  async getSalesProcesses(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.entityType) where.entityType = filters.entityType;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;
    if (filters.isDefault !== undefined) where.isDefault = filters.isDefault;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [processes, total] = await Promise.all([
      prisma.salesProcess.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          stages: { orderBy: { order: 'asc' } },
        },
      }),
      prisma.salesProcess.count({ where }),
    ]);

    return { processes, total };
  }

  async getSalesProcessById(id: string, companyId: string) {
    const process = await prisma.salesProcess.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        stages: { orderBy: { order: 'asc' } },
      },
    });

    if (!process) throw new AppError('Sales process not found', 404);
    return process;
  }

  async updateSalesProcess(id: string, companyId: string, data: any) {
    const process = await this.getSalesProcessById(id, companyId);
    
    // If setting as default, unset other defaults
    if (data.isDefault && !process.isDefault) {
      await prisma.salesProcess.updateMany({
        where: {
          companyId,
          entityType: process.entityType,
          isDefault: true,
          id: { not: id },
        },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.salesProcess.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        stages: { orderBy: { order: 'asc' } },
      },
    });
    WebhookService.emit('sales_process.updated' as any, 'sales_process', id, companyId, updated);
    return updated;
  }

  async deleteSalesProcess(id: string, companyId: string) {
    const process = await this.getSalesProcessById(id, companyId);
    await prisma.salesProcess.delete({ where: { id } });
    WebhookService.emit('sales_process.deleted' as any, 'sales_process', id, companyId, { id, name: process.name });
    return { message: 'Sales process deleted successfully' };
  }

  // ==================== SALES PROCESS STAGES ====================
  async createSalesProcessStage(data: {
    processId: string;
    name: string;
    description?: string;
    order: number;
    probability?: number;
    isRequired?: boolean;
    exitCriteria?: any;
    companyId: string;
  }) {
    const process = await prisma.salesProcess.findFirst({
      where: { id: data.processId, companyId: data.companyId },
    });
    if (!process) throw new AppError('Sales process not found', 404);

    const stage = await prisma.salesProcessStage.create({
      data: {
        processId: data.processId,
        name: data.name,
        description: data.description,
        order: data.order,
        probability: data.probability || 0,
        isRequired: data.isRequired || false,
        exitCriteria: data.exitCriteria,
        companyId: data.companyId,
      },
      include: {
        process: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('sales_process_stage.created' as any, 'sales_process_stage', stage.id, data.companyId, stage);
    return stage;
  }

  async getSalesProcessStages(processId: string, companyId: string) {
    const process = await prisma.salesProcess.findFirst({
      where: { id: processId, companyId },
    });
    if (!process) throw new AppError('Sales process not found', 404);

    const stages = await prisma.salesProcessStage.findMany({
      where: { processId, companyId },
      orderBy: { order: 'asc' },
      include: {
        process: { select: { id: true, name: true } },
      },
    });

    return stages;
  }

  async getSalesProcessStageById(id: string, companyId: string) {
    const stage = await prisma.salesProcessStage.findFirst({
      where: { id, companyId },
      include: {
        process: { select: { id: true, name: true } },
      },
    });

    if (!stage) throw new AppError('Sales process stage not found', 404);
    return stage;
  }

  async updateSalesProcessStage(id: string, companyId: string, data: any) {
    await this.getSalesProcessStageById(id, companyId);
    const updated = await prisma.salesProcessStage.update({
      where: { id },
      data,
      include: {
        process: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('sales_process_stage.updated' as any, 'sales_process_stage', id, companyId, updated);
    return updated;
  }

  async deleteSalesProcessStage(id: string, companyId: string) {
    const stage = await this.getSalesProcessStageById(id, companyId);
    await prisma.salesProcessStage.delete({ where: { id } });
    WebhookService.emit('sales_process_stage.deleted' as any, 'sales_process_stage', id, companyId, { id, name: stage.name });
    return { message: 'Sales process stage deleted successfully' };
  }
}

