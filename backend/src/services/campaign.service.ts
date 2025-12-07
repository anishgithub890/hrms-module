import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class CampaignService {
  async createCampaign(data: {
    name: string;
    description?: string;
    type: string;
    status?: string;
    startDate: Date;
    endDate: Date;
    budget?: number;
    currency?: string;
    expectedRevenue?: number;
    targetAudience?: any;
    companyId: string;
    createdById: string;
  }) {
    const campaign = await prisma.campaign.create({
      data: {
        name: data.name,
        description: data.description,
        type: data.type,
        status: data.status || 'draft',
        startDate: data.startDate,
        endDate: data.endDate,
        budget: data.budget,
        currency: data.currency || 'AED',
        expectedRevenue: data.expectedRevenue,
        actualRevenue: 0,
        actualCost: 0,
        targetAudience: data.targetAudience,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    WebhookService.emit('campaign.created', 'campaign', campaign.id, data.companyId, campaign);
    return campaign;
  }

  async getCampaigns(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.startDate) {
      where.startDate = { gte: new Date(filters.startDate) };
    }

    if (filters.endDate) {
      where.endDate = { lte: new Date(filters.endDate) };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          _count: {
            select: {
              members: true,
              activities: true,
            },
          },
        },
      }),
      prisma.campaign.count({ where }),
    ]);

    return { campaigns, total };
  }

  async getCampaignById(id: string, companyId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        members: {
          include: {
            campaign: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        activities: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
        _count: {
          select: {
            members: true,
            activities: true,
          },
        },
      },
    });

    if (!campaign) {
      throw new AppError('Campaign not found', 404);
    }

    return campaign;
  }

  async updateCampaign(
    id: string,
    companyId: string,
    data: {
      name?: string;
      description?: string;
      type?: string;
      status?: string;
      startDate?: Date;
      endDate?: Date;
      budget?: number;
      currency?: string;
      expectedRevenue?: number;
      actualRevenue?: number;
      actualCost?: number;
      targetAudience?: any;
    }
  ) {
    const campaign = await this.getCampaignById(id, companyId);

    const updated = await prisma.campaign.update({
      where: { id },
      data: {
        ...data,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    WebhookService.emit('campaign.updated', 'campaign', id, companyId, updated);
    return updated;
  }

  async deleteCampaign(id: string, companyId: string) {
    const campaign = await this.getCampaignById(id, companyId);

    await prisma.campaign.delete({
      where: { id },
    });

    WebhookService.emit('campaign.deleted', 'campaign', id, companyId, { id, name: campaign.name });
    return { message: 'Campaign deleted successfully' };
  }

  async addCampaignMember(data: {
    campaignId: string;
    entityType: string;
    entityId: string;
    status?: string;
    companyId: string;
  }) {
    const campaign = await this.getCampaignById(data.campaignId, data.companyId);

    const member = await prisma.campaignMember.upsert({
      where: {
        campaignId_entityType_entityId: {
          campaignId: data.campaignId,
          entityType: data.entityType,
          entityId: data.entityId,
        },
      },
      update: {
        status: data.status || 'subscribed',
      },
      create: {
        campaignId: data.campaignId,
        entityType: data.entityType,
        entityId: data.entityId,
        status: data.status || 'subscribed',
        companyId: data.companyId,
      },
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    WebhookService.emit('campaign_member.created', 'campaign_member', member.id, data.companyId, member);
    return member;
  }

  async removeCampaignMember(campaignId: string, entityType: string, entityId: string, companyId: string) {
    const member = await prisma.campaignMember.findUnique({
      where: {
        campaignId_entityType_entityId: {
          campaignId,
          entityType,
          entityId,
        },
      },
    });

    if (!member || member.companyId !== companyId) {
      throw new AppError('Campaign member not found', 404);
    }

    await prisma.campaignMember.delete({
      where: {
        campaignId_entityType_entityId: {
          campaignId,
          entityType,
          entityId,
        },
      },
    });

    WebhookService.emit('campaign_member.deleted', 'campaign_member', member.id, companyId, { id: member.id });
    return { message: 'Campaign member removed successfully' };
  }

  async getCampaignMembers(campaignId: string, companyId: string, pagination: PaginationParams) {
    const { page, limit } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const campaign = await this.getCampaignById(campaignId, companyId);

    const [members, total] = await Promise.all([
      prisma.campaignMember.findMany({
        where: {
          campaignId,
          companyId,
        },
        skip,
        take: limit || 10,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          campaign: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.campaignMember.count({
        where: {
          campaignId,
          companyId,
        },
      }),
    ]);

    return { members, total };
  }
}

