import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';

export class CRMService {
  // ==================== LEADS ====================
  async createLead(data: any, companyId: string, userId: string) {
    return await prisma.lead.create({
      data: {
        ...data,
        companyId,
        createdById: userId,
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
        company: true,
      },
    });
  }

  async getLeads(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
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
            },
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.lead.count({ where }),
    ]);

    return { leads, total };
  }

  async getLeadById(id: string, companyId: string) {
    const lead = await prisma.lead.findFirst({
      where: { id, companyId },
      include: {
        createdBy: true,
        assignedTo: true,
        activities: true,
        customFields: {
          include: {
            customField: true,
          },
        },
      },
    });

    if (!lead) {
      throw new AppError('Lead not found', 404);
    }

    return lead;
  }

  async updateLead(id: string, data: any, companyId: string) {
    await this.getLeadById(id, companyId);

    return await prisma.lead.update({
      where: { id },
      data,
      include: {
        createdBy: true,
        assignedTo: true,
      },
    });
  }

  async deleteLead(id: string, companyId: string) {
    await this.getLeadById(id, companyId);
    await prisma.lead.delete({ where: { id } });
  }

  async convertLeadToContact(leadId: string, companyId: string, userId: string) {
    const leadData = await this.getLeadById(leadId, companyId);

    if (leadData.convertedToContactId) {
      throw new AppError('Lead already converted to contact', 400);
    }

    const contact = await prisma.contact.create({
      data: {
        firstName: leadData.firstName,
        lastName: leadData.lastName,
        email: leadData.email,
        phone: leadData.phone,
        companyName: leadData.companyName,
        jobTitle: leadData.jobTitle,
        companyId: leadData.companyId,
        createdById: userId,
      },
    });

    await prisma.lead.update({
      where: { id: leadId },
      data: { convertedToContactId: contact.id },
    });

    return contact;
  }

  // ==================== CONTACTS ====================
  async createContact(data: any, companyId: string, userId: string) {
    return await prisma.contact.create({
      data: {
        ...data,
        companyId,
        createdById: userId,
      },
      include: {
        createdBy: true,
        account: true,
      },
    });
  }

  async getContacts(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          account: true,
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.contact.count({ where }),
    ]);

    return { contacts, total };
  }

  async getContactById(id: string, companyId: string) {
    const contact = await prisma.contact.findFirst({
      where: { id, companyId },
      include: {
        account: true,
        createdBy: true,
        activities: true,
        deals: true,
        customFields: {
          include: {
            customField: true,
          },
        },
      },
    });

    if (!contact) {
      throw new AppError('Contact not found', 404);
    }

    return contact;
  }

  async updateContact(id: string, data: any, companyId: string) {
    await this.getContactById(id, companyId);
    return await prisma.contact.update({
      where: { id },
      data,
      include: {
        account: true,
        createdBy: true,
      },
    });
  }

  async deleteContact(id: string, companyId: string) {
    await this.getContactById(id, companyId);
    await prisma.contact.delete({ where: { id } });
  }

  // ==================== ACCOUNTS ====================
  async createAccount(data: any, companyId: string, userId: string) {
    return await prisma.account.create({
      data: {
        ...data,
        companyId,
        createdById: userId,
      },
      include: {
        createdBy: true,
      },
    });
  }

  async getAccounts(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [accounts, total] = await Promise.all([
      prisma.account.findMany({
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
            },
          },
          _count: {
            select: {
              contacts: true,
              deals: true,
            },
          },
        },
      }),
      prisma.account.count({ where }),
    ]);

    return { accounts, total };
  }

  async getAccountById(id: string, companyId: string) {
    const account = await prisma.account.findFirst({
      where: { id, companyId },
      include: {
        createdBy: true,
        contacts: true,
        deals: true,
        activities: true,
        customFields: {
          include: {
            customField: true,
          },
        },
      },
    });

    if (!account) {
      throw new AppError('Account not found', 404);
    }

    return account;
  }

  async updateAccount(id: string, data: any, companyId: string) {
    await this.getAccountById(id, companyId);
    return await prisma.account.update({
      where: { id },
      data,
      include: {
        createdBy: true,
      },
    });
  }

  async deleteAccount(id: string, companyId: string) {
    await this.getAccountById(id, companyId);
    await prisma.account.delete({ where: { id } });
  }

  // ==================== DEALS ====================
  async createDeal(data: any, companyId: string, userId: string) {
    return await prisma.deal.create({
      data: {
        ...data,
        companyId,
        createdById: userId,
      },
      include: {
        createdBy: true,
        assignedTo: true,
        account: true,
        contact: true,
      },
    });
  }

  async getDeals(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: true,
          assignedTo: true,
          account: true,
          contact: true,
        },
      }),
      prisma.deal.count({ where }),
    ]);

    return { deals, total };
  }

  async getDealById(id: string, companyId: string) {
    const deal = await prisma.deal.findFirst({
      where: { id, companyId },
      include: {
        createdBy: true,
        assignedTo: true,
        account: true,
        contact: true,
        activities: true,
        kanbanCard: true,
        customFields: {
          include: {
            customField: true,
          },
        },
      },
    });

    if (!deal) {
      throw new AppError('Deal not found', 404);
    }

    return deal;
  }

  async updateDeal(id: string, data: any, companyId: string) {
    await this.getDealById(id, companyId);
    return await prisma.deal.update({
      where: { id },
      data,
      include: {
        createdBy: true,
        assignedTo: true,
        account: true,
        contact: true,
      },
    });
  }

  async deleteDeal(id: string, companyId: string) {
    await this.getDealById(id, companyId);
    await prisma.deal.delete({ where: { id } });
  }

  // ==================== ACTIVITIES ====================
  async createActivity(data: any, companyId: string, userId: string) {
    return await prisma.activity.create({
      data: {
        ...data,
        companyId,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        lead: true,
        contact: true,
        account: true,
        deal: true,
      },
    });
  }

  async getActivities(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [activities, total] = await Promise.all([
      prisma.activity.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          lead: true,
          contact: true,
          account: true,
          deal: true,
        },
      }),
      prisma.activity.count({ where }),
    ]);

    return { activities, total };
  }

  async getActivityById(id: string, companyId: string) {
    const activity = await prisma.activity.findFirst({
      where: { id, companyId },
      include: {
        user: true,
        lead: true,
        contact: true,
        account: true,
        deal: true,
      },
    });

    if (!activity) {
      throw new AppError('Activity not found', 404);
    }

    return activity;
  }

  async updateActivity(id: string, data: any, companyId: string) {
    await this.getActivityById(id, companyId);
    return await prisma.activity.update({
      where: { id },
      data,
      include: {
        user: true,
        lead: true,
        contact: true,
        account: true,
        deal: true,
      },
    });
  }

  async deleteActivity(id: string, companyId: string) {
    await this.getActivityById(id, companyId);
    await prisma.activity.delete({ where: { id } });
  }

  async completeActivity(id: string, companyId: string) {
    await this.getActivityById(id, companyId);
    return await prisma.activity.update({
      where: { id },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
    });
  }
}

