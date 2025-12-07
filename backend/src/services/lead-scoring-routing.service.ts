import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class LeadScoringRoutingService {
  // ==================== LEAD SCORING RULES ====================
  async createLeadScoringRule(data: {
    name: string;
    description?: string;
    criteria: any; // JSON criteria
    isActive?: boolean;
    priority?: number;
    companyId: string;
    createdById: string;
  }) {
    const rule = await prisma.leadScoringRule.create({
      data: {
        name: data.name,
        description: data.description,
        criteria: data.criteria,
        isActive: data.isActive !== false,
        priority: data.priority || 0,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('lead_scoring_rule.created' as any, 'lead_scoring_rule', rule.id, data.companyId, rule);
    return rule;
  }

  async getLeadScoringRules(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { priority: 'asc', createdAt: 'desc' };

    const [rules, total] = await Promise.all([
      prisma.leadScoringRule.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.leadScoringRule.count({ where }),
    ]);

    return { rules, total };
  }

  async getLeadScoringRuleById(id: string, companyId: string) {
    const rule = await prisma.leadScoringRule.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!rule) throw new AppError('Lead scoring rule not found', 404);
    return rule;
  }

  async updateLeadScoringRule(id: string, companyId: string, data: any) {
    await this.getLeadScoringRuleById(id, companyId);
    const updated = await prisma.leadScoringRule.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('lead_scoring_rule.updated' as any, 'lead_scoring_rule', id, companyId, updated);
    return updated;
  }

  async deleteLeadScoringRule(id: string, companyId: string) {
    const rule = await this.getLeadScoringRuleById(id, companyId);
    await prisma.leadScoringRule.delete({ where: { id } });
    WebhookService.emit('lead_scoring_rule.deleted' as any, 'lead_scoring_rule', id, companyId, { id, name: rule.name });
    return { message: 'Lead scoring rule deleted successfully' };
  }

  // ==================== LEAD ROUTING RULES ====================
  async createLeadRoutingRule(data: {
    name: string;
    description?: string;
    criteria: any; // JSON criteria
    routingType?: string;
    assignToId?: string;
    territoryId?: string;
    isActive?: boolean;
    priority?: number;
    companyId: string;
    createdById: string;
  }) {
    const rule = await prisma.leadRoutingRule.create({
      data: {
        name: data.name,
        description: data.description,
        criteria: data.criteria,
        routingType: data.routingType || 'round_robin',
        assignToId: data.assignToId,
        territoryId: data.territoryId,
        isActive: data.isActive !== false,
        priority: data.priority || 0,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        territory: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('lead_routing_rule.created' as any, 'lead_routing_rule', rule.id, data.companyId, rule);
    return rule;
  }

  async getLeadRoutingRules(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isActive !== undefined) where.isActive = filters.isActive;
    if (filters.routingType) where.routingType = filters.routingType;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { priority: 'asc', createdAt: 'desc' };

    const [rules, total] = await Promise.all([
      prisma.leadRoutingRule.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          assignTo: { select: { id: true, firstName: true, lastName: true, email: true } },
          territory: { select: { id: true, name: true } },
        },
      }),
      prisma.leadRoutingRule.count({ where }),
    ]);

    return { rules, total };
  }

  async getLeadRoutingRuleById(id: string, companyId: string) {
    const rule = await prisma.leadRoutingRule.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        territory: { select: { id: true, name: true } },
      },
    });

    if (!rule) throw new AppError('Lead routing rule not found', 404);
    return rule;
  }

  async updateLeadRoutingRule(id: string, companyId: string, data: any) {
    await this.getLeadRoutingRuleById(id, companyId);
    const updated = await prisma.leadRoutingRule.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        territory: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('lead_routing_rule.updated' as any, 'lead_routing_rule', id, companyId, updated);
    return updated;
  }

  async deleteLeadRoutingRule(id: string, companyId: string) {
    const rule = await this.getLeadRoutingRuleById(id, companyId);
    await prisma.leadRoutingRule.delete({ where: { id } });
    WebhookService.emit('lead_routing_rule.deleted' as any, 'lead_routing_rule', id, companyId, { id, name: rule.name });
    return { message: 'Lead routing rule deleted successfully' };
  }
}

