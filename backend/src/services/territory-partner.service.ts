import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class TerritoryPartnerService {
  // ==================== TERRITORY MANAGEMENT ====================
  async createTerritory(data: {
    name: string;
    code?: string;
    description?: string;
    type?: string;
    parentId?: string;
    managerId?: string;
    isActive?: boolean;
    companyId: string;
  }) {
    if (data.code) {
      const existing = await prisma.territory.findUnique({
        where: {
          companyId_code: {
            companyId: data.companyId,
            code: data.code,
          },
        },
      });
      if (existing) throw new AppError('Territory with this code already exists', 400);
    }

    const territory = await prisma.territory.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        type: data.type || 'geographic',
        parentId: data.parentId,
        managerId: data.managerId,
        isActive: data.isActive !== false,
        companyId: data.companyId,
      },
      include: {
        parent: { select: { id: true, name: true } },
        _count: { select: { assignments: true, forecastItems: true, children: true } },
      },
    });

    WebhookService.emit('territory.created' as any, 'territory', territory.id, data.companyId, territory);
    return territory;
  }

  async getTerritories(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { code: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.type) where.type = filters.type;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;
    if (filters.parentId !== undefined) where.parentId = filters.parentId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [territories, total] = await Promise.all([
      prisma.territory.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          parent: { select: { id: true, name: true } },
          _count: { select: { assignments: true, forecastItems: true, children: true } },
        },
      }),
      prisma.territory.count({ where }),
    ]);

    return { territories, total };
  }

  async getTerritoryById(id: string, companyId: string) {
    const territory = await prisma.territory.findFirst({
      where: { id, companyId },
      include: {
        parent: { select: { id: true, name: true } },
        children: { select: { id: true, name: true, code: true } },
        assignments: {
          take: 10,
          orderBy: { assignedAt: 'desc' },
        },
        forecastItems: {
          take: 10,
          include: {
            forecast: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!territory) throw new AppError('Territory not found', 404);
    return territory;
  }

  async updateTerritory(id: string, companyId: string, data: any) {
    await this.getTerritoryById(id, companyId);
    const updated = await prisma.territory.update({
      where: { id },
      data,
      include: {
        parent: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('territory.updated' as any, 'territory', id, companyId, updated);
    return updated;
  }

  async deleteTerritory(id: string, companyId: string) {
    const territory = await this.getTerritoryById(id, companyId);
    await prisma.territory.delete({ where: { id } });
    WebhookService.emit('territory.deleted' as any, 'territory', id, companyId, { id, name: territory.name });
    return { message: 'Territory deleted successfully' };
  }

  async assignTerritory(data: {
    territoryId: string;
    entityType: string;
    entityId: string;
    assignedBy?: string;
    companyId: string;
  }) {
    const territory = await this.getTerritoryById(data.territoryId, data.companyId);

    const assignment = await prisma.territoryAssignment.upsert({
      where: {
        territoryId_entityType_entityId: {
          territoryId: data.territoryId,
          entityType: data.entityType,
          entityId: data.entityId,
        },
      },
      update: {
        assignedBy: data.assignedBy,
      },
      create: {
        territoryId: data.territoryId,
        entityType: data.entityType,
        entityId: data.entityId,
        assignedBy: data.assignedBy,
        companyId: data.companyId,
      },
      include: {
        territory: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('territory_assignment.created' as any, 'territory_assignment', assignment.id, data.companyId, assignment);
    return assignment;
  }

  // ==================== PARTNER MANAGEMENT ====================
  async createPartner(data: {
    name: string;
    type?: string;
    tier?: string;
    status?: string;
    accountId?: string;
    partnerProgramId?: string;
    commissionRate?: number;
    startDate: Date;
    endDate?: Date;
    notes?: string;
    companyId: string;
    createdById: string;
  }) {
    const partner = await prisma.partner.create({
      data: {
        name: data.name,
        type: data.type || 'reseller',
        tier: data.tier,
        status: data.status || 'active',
        accountId: data.accountId,
        partnerProgramId: data.partnerProgramId,
        commissionRate: data.commissionRate,
        startDate: data.startDate,
        endDate: data.endDate,
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        program: { select: { id: true, name: true } },
        _count: { select: { deals: true, referrals: true } },
      },
    });

    WebhookService.emit('partner.created' as any, 'partner', partner.id, data.companyId, partner);
    return partner;
  }

  async getPartners(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.type) where.type = filters.type;
    if (filters.status) where.status = filters.status;
    if (filters.tier) where.tier = filters.tier;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [partners, total] = await Promise.all([
      prisma.partner.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          account: { select: { id: true, name: true } },
          program: { select: { id: true, name: true } },
          _count: { select: { deals: true, referrals: true } },
        },
      }),
      prisma.partner.count({ where }),
    ]);

    return { partners, total };
  }

  async getPartnerById(id: string, companyId: string) {
    const partner = await prisma.partner.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        program: { select: { id: true, name: true } },
        deals: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: { id: true, name: true, amount: true, status: true },
        },
        referrals: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!partner) throw new AppError('Partner not found', 404);
    return partner;
  }

  async updatePartner(id: string, companyId: string, data: any) {
    await this.getPartnerById(id, companyId);
    const updated = await prisma.partner.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('partner.updated' as any, 'partner', id, companyId, updated);
    return updated;
  }

  async deletePartner(id: string, companyId: string) {
    const partner = await this.getPartnerById(id, companyId);
    await prisma.partner.delete({ where: { id } });
    WebhookService.emit('partner.deleted' as any, 'partner', id, companyId, { id, name: partner.name });
    return { message: 'Partner deleted successfully' };
  }

  async createPartnerProgram(data: {
    name: string;
    description?: string;
    type: string;
    commissionStructure?: any;
    requirements?: any;
    isActive?: boolean;
    companyId: string;
    createdById: string;
  }) {
    const program = await prisma.partnerProgram.create({
      data: {
        name: data.name,
        description: data.description,
        type: data.type,
        commissionStructure: data.commissionStructure,
        requirements: data.requirements,
        isActive: data.isActive !== false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { partners: true } },
      },
    });

    WebhookService.emit('partner_program.created' as any, 'partner_program', program.id, data.companyId, program);
    return program;
  }

  async getPartnerPrograms(companyId: string, pagination: PaginationParams, filters: any = {}) {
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
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [programs, total] = await Promise.all([
      prisma.partnerProgram.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { partners: true } },
        },
      }),
      prisma.partnerProgram.count({ where }),
    ]);

    return { programs, total };
  }
}

