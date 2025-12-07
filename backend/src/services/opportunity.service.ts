import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class OpportunityService {
  async createOpportunity(data: {
    name: string;
    stage?: string;
    probability?: number;
    amount: number;
    currency?: string;
    expectedCloseDate?: Date;
    type?: string;
    source?: string;
    nextStep?: string;
    description?: string;
    accountId?: string;
    contactId?: string;
    leadId?: string;
    quoteId?: string;
    assignedToId?: string;
    companyId: string;
    createdById: string;
  }) {
    const opportunity = await prisma.opportunity.create({
      data: {
        name: data.name,
        stage: data.stage || 'prospecting',
        probability: data.probability || 0,
        amount: data.amount,
        currency: data.currency || 'AED',
        expectedCloseDate: data.expectedCloseDate,
        type: data.type,
        source: data.source,
        nextStep: data.nextStep,
        description: data.description,
        accountId: data.accountId,
        contactId: data.contactId,
        leadId: data.leadId,
        quoteId: data.quoteId,
        assignedToId: data.assignedToId,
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
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
          },
        },
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        quote: {
          select: {
            id: true,
            quoteNumber: true,
            name: true,
          },
        },
        _count: {
          select: {
            products: true,
            activities: true,
            competitors: true,
          },
        },
      },
    });

    WebhookService.emit('opportunity.created', 'opportunity', opportunity.id, data.companyId, opportunity);
    return opportunity;
  }

  async getOpportunities(companyId: string, pagination: PaginationParams, filters: any = {}) {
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

    if (filters.stage) {
      where.stage = filters.stage;
    }

    if (filters.assignedToId) {
      where.assignedToId = filters.assignedToId;
    }

    if (filters.accountId) {
      where.accountId = filters.accountId;
    }

    if (filters.expectedCloseDateFrom) {
      where.expectedCloseDate = { ...where.expectedCloseDate, gte: new Date(filters.expectedCloseDateFrom) };
    }

    if (filters.expectedCloseDateTo) {
      where.expectedCloseDate = { ...where.expectedCloseDate, lte: new Date(filters.expectedCloseDateTo) };
    }

    if (filters.amountMin) {
      where.amount = { ...where.amount, gte: filters.amountMin };
    }

    if (filters.amountMax) {
      where.amount = { ...where.amount, lte: filters.amountMax };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [opportunities, total] = await Promise.all([
      prisma.opportunity.findMany({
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
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          account: {
            select: {
              id: true,
              name: true,
            },
          },
          contact: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          _count: {
            select: {
              products: true,
              activities: true,
              competitors: true,
            },
          },
        },
      }),
      prisma.opportunity.count({ where }),
    ]);

    return { opportunities, total };
  }

  async getOpportunityById(id: string, companyId: string) {
    const opportunity = await prisma.opportunity.findFirst({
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
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
          },
        },
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        deal: {
          select: {
            id: true,
            name: true,
            amount: true,
          },
        },
        quote: {
          select: {
            id: true,
            quoteNumber: true,
            name: true,
            totalAmount: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
        competitors: true,
        activities: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
        _count: {
          select: {
            products: true,
            activities: true,
            competitors: true,
          },
        },
      },
    });

    if (!opportunity) {
      throw new AppError('Opportunity not found', 404);
    }

    return opportunity;
  }

  async updateOpportunity(
    id: string,
    companyId: string,
    data: {
      name?: string;
      stage?: string;
      probability?: number;
      amount?: number;
      currency?: string;
      expectedCloseDate?: Date;
      actualCloseDate?: Date;
      type?: string;
      source?: string;
      nextStep?: string;
      description?: string;
      accountId?: string;
      contactId?: string;
      assignedToId?: string;
    }
  ) {
    const opportunity = await this.getOpportunityById(id, companyId);

    const updated = await prisma.opportunity.update({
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
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
          },
        },
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    WebhookService.emit('opportunity.updated', 'opportunity', id, companyId, updated);
    return updated;
  }

  async deleteOpportunity(id: string, companyId: string) {
    const opportunity = await this.getOpportunityById(id, companyId);

    await prisma.opportunity.delete({
      where: { id },
    });

    WebhookService.emit('opportunity.deleted', 'opportunity', id, companyId, { id, name: opportunity.name });
    return { message: 'Opportunity deleted successfully' };
  }

  async addOpportunityProduct(data: {
    opportunityId: string;
    productId: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    companyId: string;
  }) {
    const opportunity = await this.getOpportunityById(data.opportunityId, data.companyId);
    const product = await prisma.product.findFirst({
      where: {
        id: data.productId,
        companyId: data.companyId,
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const discount = data.discount || 0;
    const totalPrice = (data.unitPrice * data.quantity) * (1 - discount / 100);

    const opportunityProduct = await prisma.opportunityProduct.upsert({
      where: {
        opportunityId_productId: {
          opportunityId: data.opportunityId,
          productId: data.productId,
        },
      },
      update: {
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        discount,
        totalPrice,
      },
      create: {
        opportunityId: data.opportunityId,
        productId: data.productId,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        discount,
        totalPrice,
        companyId: data.companyId,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
        opportunity: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    WebhookService.emit('opportunity_product.created', 'opportunity_product', opportunityProduct.id, data.companyId, opportunityProduct);
    return opportunityProduct;
  }

  async removeOpportunityProduct(opportunityId: string, productId: string, companyId: string) {
    const product = await prisma.opportunityProduct.findUnique({
      where: {
        opportunityId_productId: {
          opportunityId,
          productId,
        },
      },
    });

    if (!product || product.companyId !== companyId) {
      throw new AppError('Opportunity product not found', 404);
    }

    await prisma.opportunityProduct.delete({
      where: {
        opportunityId_productId: {
          opportunityId,
          productId,
        },
      },
    });

    WebhookService.emit('opportunity_product.deleted', 'opportunity_product', product.id, companyId, { id: product.id });
    return { message: 'Opportunity product removed successfully' };
  }

  async addOpportunityCompetitor(data: {
    opportunityId: string;
    competitorName: string;
    strength?: string;
    weakness?: string;
    companyId: string;
  }) {
    const opportunity = await this.getOpportunityById(data.opportunityId, data.companyId);

    const competitor = await prisma.opportunityCompetitor.create({
      data: {
        opportunityId: data.opportunityId,
        competitorName: data.competitorName,
        strength: data.strength,
        weakness: data.weakness,
        companyId: data.companyId,
      },
      include: {
        opportunity: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    WebhookService.emit('opportunity_competitor.created', 'opportunity_competitor', competitor.id, data.companyId, competitor);
    return competitor;
  }

  async removeOpportunityCompetitor(id: string, companyId: string) {
    const competitor = await prisma.opportunityCompetitor.findFirst({
      where: {
        id,
        companyId,
      },
    });

    if (!competitor) {
      throw new AppError('Opportunity competitor not found', 404);
    }

    await prisma.opportunityCompetitor.delete({
      where: { id },
    });

    WebhookService.emit('opportunity_competitor.deleted', 'opportunity_competitor', id, companyId, { id });
    return { message: 'Opportunity competitor removed successfully' };
  }
}

