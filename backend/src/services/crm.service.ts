import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class CRMService {
  // ==================== LEADS ====================
  async createLead(data: any, companyId: string, userId: string) {
    // Get company to get default currency
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { currency: true },
    });

    // Use company's default currency if currency not provided
    const currency = data.currency || company?.currency || 'AED';

    return await prisma.lead.create({
      data: {
        ...data,
        currency, // Always set currency from company default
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
          delegations: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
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
        delegations: {
          include: {
            user: true,
          },
        },
        activities: true,
        attachments: true,
        tags: {
          include: {
            tag: true,
          },
        },
        noteEntries: true,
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

    // Get company to get default currency if currency is being updated
    if (data.currency === undefined || data.currency === null || data.currency === '') {
      const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { currency: true },
      });
      // Only set currency if it wasn't explicitly provided
      if (company?.currency) {
        data.currency = company.currency;
      }
    }

    // Handle delegatedUserIds separately
    const { delegatedUserIds, ...updateData } = data;
    
    // Update lead first
    const lead = await prisma.lead.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: true,
        assignedTo: true,
        delegations: {
          include: {
            user: true,
          },
        },
      },
    });

      // Handle delegation updates if delegatedUserIds is provided
      if (delegatedUserIds !== undefined) {
        // Delete existing delegations
        await prisma.leadDelegation.deleteMany({
          where: { leadId: id },
        });

        // Create new delegations
        if (Array.isArray(delegatedUserIds) && delegatedUserIds.length > 0) {
          await prisma.leadDelegation.createMany({
            data: delegatedUserIds.map((userId: string) => ({
              leadId: id,
              userId: userId,
            })),
          });
        }

      // Fetch updated lead with delegations
      return await prisma.lead.findUnique({
        where: { id },
        include: {
          createdBy: true,
          assignedTo: true,
          delegations: {
            include: {
              user: true,
            },
          },
        },
      });
    }

    return lead;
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
        linkedinUrl: leadData.linkedinUrl,
        twitterUrl: leadData.twitterUrl,
        facebookUrl: leadData.facebookUrl,
        website: leadData.website,
        companyId: leadData.companyId,
        createdById: userId,
      },
    });

    await prisma.lead.update({
      where: { id: leadId },
      data: { 
        convertedToContactId: contact.id,
        convertedAt: new Date(),
      },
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
        attachments: true,
        tags: {
          include: {
            tag: true,
          },
        },
        noteEntries: true,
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
    // Get company to get default currency
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { currency: true },
    });

    // Use company's default currency if currency not provided
    const currency = data.currency || company?.currency || 'AED';

    return await prisma.account.create({
      data: {
        ...data,
        currency, // Always set currency from company default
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
        parentAccount: true,
        childAccounts: true,
        contacts: true,
        deals: true,
        activities: true,
        attachments: true,
        tags: {
          include: {
            tag: true,
          },
        },
        noteEntries: true,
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

    // Get company to get default currency if currency is being updated
    if (data.currency === undefined || data.currency === null || data.currency === '') {
      const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { currency: true },
      });
      // Only set currency if it wasn't explicitly provided
      if (company?.currency) {
        data.currency = company.currency;
      }
    }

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
    // Get company to get default currency
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { currency: true },
    });

    // Use company's default currency if currency not provided
    const currency = data.currency || company?.currency || 'AED';

    const deal = await prisma.deal.create({
      data: {
        ...data,
        currency, // Always set currency from company default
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

    // Emit webhook for deal creation
    WebhookService.emit('deal.created', 'deal', deal.id, companyId, deal, userId);

    return deal;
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
        products: {
          include: {
            product: true,
          },
        },
        attachments: true,
        tags: {
          include: {
            tag: true,
          },
        },
        noteEntries: true,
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

    // Get company to get default currency if currency is being updated
    if (data.currency === undefined || data.currency === null || data.currency === '') {
      const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { currency: true },
      });
      // Only set currency if it wasn't explicitly provided
      if (company?.currency) {
        data.currency = company.currency;
      }
    }

    const deal = await prisma.deal.update({
      where: { id },
      data,
      include: {
        createdBy: true,
        assignedTo: true,
        account: true,
        contact: true,
      },
    });

    // Emit webhook for deal update
    WebhookService.emit('deal.updated', 'deal', deal.id, companyId, deal);

    // Emit specific webhooks for stage changes
    if (data.stage === 'closed-won') {
      WebhookService.emit('deal.won', 'deal', deal.id, companyId, deal);
    } else if (data.stage === 'closed-lost') {
      WebhookService.emit('deal.lost', 'deal', deal.id, companyId, deal);
    }

    return deal;
  }

  async deleteDeal(id: string, companyId: string) {
    const deal = await this.getDealById(id, companyId);
    await prisma.deal.delete({ where: { id } });
    
    // Emit webhook for deal deletion
    WebhookService.emit('deal.deleted', 'deal', id, companyId, deal);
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
        attachments: true,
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

  // ==================== TAGS ====================
  async createTag(data: { name: string; color: string }, companyId: string) {
    return await prisma.tag.create({
      data: {
        ...data,
        companyId,
      },
    });
  }

  async getTags(companyId: string) {
    return await prisma.tag.findMany({
      where: { companyId },
      orderBy: { name: 'asc' },
    });
  }

  async addTagToLead(leadId: string, tagId: string, companyId: string) {
    await this.getLeadById(leadId, companyId);
    return await prisma.leadTag.create({
      data: {
        leadId,
        tagId,
      },
      include: {
        tag: true,
      },
    });
  }

  async removeTagFromLead(leadId: string, tagId: string, companyId: string) {
    await this.getLeadById(leadId, companyId);
    await prisma.leadTag.deleteMany({
      where: { leadId, tagId },
    });
  }

  async addTagToContact(contactId: string, tagId: string, companyId: string) {
    await this.getContactById(contactId, companyId);
    return await prisma.contactTag.create({
      data: {
        contactId,
        tagId,
      },
      include: {
        tag: true,
      },
    });
  }

  async removeTagFromContact(contactId: string, tagId: string, companyId: string) {
    await this.getContactById(contactId, companyId);
    await prisma.contactTag.deleteMany({
      where: { contactId, tagId },
    });
  }

  async addTagToAccount(accountId: string, tagId: string, companyId: string) {
    await this.getAccountById(accountId, companyId);
    return await prisma.accountTag.create({
      data: {
        accountId,
        tagId,
      },
      include: {
        tag: true,
      },
    });
  }

  async removeTagFromAccount(accountId: string, tagId: string, companyId: string) {
    await this.getAccountById(accountId, companyId);
    await prisma.accountTag.deleteMany({
      where: { accountId, tagId },
    });
  }

  async addTagToDeal(dealId: string, tagId: string, companyId: string) {
    await this.getDealById(dealId, companyId);
    return await prisma.dealTag.create({
      data: {
        dealId,
        tagId,
      },
      include: {
        tag: true,
      },
    });
  }

  async removeTagFromDeal(dealId: string, tagId: string, companyId: string) {
    await this.getDealById(dealId, companyId);
    await prisma.dealTag.deleteMany({
      where: { dealId, tagId },
    });
  }

  // ==================== ATTACHMENTS ====================
  async createAttachment(
    data: {
      fileName: string;
      filePath: string;
      fileSize?: number;
      mimeType?: string;
      entityType: string;
      entityId: string;
      description?: string;
    },
    companyId: string,
    userId: string
  ) {
    // Set the appropriate foreign key based on entityType
    const attachmentData: any = {
      ...data,
      companyId,
      uploadedById: userId,
    };

    // Set the appropriate foreign key
    if (data.entityType === 'lead') {
      attachmentData.leadId = data.entityId;
    } else if (data.entityType === 'contact') {
      attachmentData.contactId = data.entityId;
    } else if (data.entityType === 'account') {
      attachmentData.accountId = data.entityId;
    } else if (data.entityType === 'deal') {
      attachmentData.dealId = data.entityId;
    } else if (data.entityType === 'activity') {
      attachmentData.activityId = data.entityId;
    }

    return await prisma.attachment.create({
      data: attachmentData,
      include: {
        uploadedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async getAttachments(entityType: string, entityId: string, companyId: string) {
    const where: any = {
      companyId,
      entityType,
      entityId,
    };

    return await prisma.attachment.findMany({
      where,
      include: {
        uploadedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteAttachment(id: string, companyId: string) {
    const attachment = await prisma.attachment.findFirst({
      where: { id, companyId },
    });

    if (!attachment) {
      throw new AppError('Attachment not found', 404);
    }

    await prisma.attachment.delete({ where: { id } });
  }

  // ==================== NOTES ====================
  async createNote(
    data: {
      content: string;
      entityType: string;
      entityId: string;
      isPrivate?: boolean;
    },
    companyId: string,
    userId: string
  ) {
    // Set the appropriate foreign key based on entityType
    const noteData: any = {
      ...data,
      companyId,
      createdById: userId,
    };

    // Set the appropriate foreign key
    if (data.entityType === 'lead') {
      noteData.leadId = data.entityId;
    } else if (data.entityType === 'contact') {
      noteData.contactId = data.entityId;
    } else if (data.entityType === 'account') {
      noteData.accountId = data.entityId;
    } else if (data.entityType === 'deal') {
      noteData.dealId = data.entityId;
    }

    return await prisma.note.create({
      data: noteData,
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
  }

  async getNotes(entityType: string, entityId: string, companyId: string, userId?: string) {
    const where: any = {
      companyId,
      entityType,
      entityId,
    };

    // If user is provided, show private notes only if they created them
    if (userId) {
      where.OR = [
        { isPrivate: false },
        { isPrivate: true, createdById: userId },
      ];
    } else {
      where.isPrivate = false;
    }

    return await prisma.note.findMany({
      where,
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
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateNote(id: string, data: { content: string }, companyId: string, userId: string) {
    const note = await prisma.note.findFirst({
      where: { id, companyId },
    });

    if (!note) {
      throw new AppError('Note not found', 404);
    }

    // Only creator can update
    if (note.createdById !== userId) {
      throw new AppError('You can only update your own notes', 403);
    }

    return await prisma.note.update({
      where: { id },
      data,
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
  }

  async deleteNote(id: string, companyId: string, userId: string) {
    const note = await prisma.note.findFirst({
      where: { id, companyId },
    });

    if (!note) {
      throw new AppError('Note not found', 404);
    }

    // Only creator can delete
    if (note.createdById !== userId) {
      throw new AppError('You can only delete your own notes', 403);
    }

    await prisma.note.delete({ where: { id } });
  }

  // ==================== LEAD FOLLOW-UPS ====================
  async createLeadFollowup(leadId: string, data: any, companyId: string, userId: string) {
    // Verify lead exists and belongs to company
    await this.getLeadById(leadId, companyId);

    const followup = await prisma.leadFollowup.create({
      data: {
        ...data,
        leadId,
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
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    // Update lead's lastContactedAt and nextFollowUpDate if provided
    if (data.completedAt || data.scheduledAt) {
      const updateData: any = {};
      if (data.completedAt) {
        updateData.lastContactedAt = new Date(data.completedAt);
      }
      if (data.scheduledAt && data.status === 'scheduled') {
        updateData.nextFollowUpDate = new Date(data.scheduledAt);
      }
      
      if (Object.keys(updateData).length > 0) {
        await prisma.lead.update({
          where: { id: leadId },
          data: updateData,
        });
      }
    }

    // Emit webhook
    WebhookService.emit('lead_followup.created', 'lead_followup', followup.id, companyId, followup, userId);

    return followup;
  }

  async getLeadFollowups(leadId: string, companyId: string) {
    // Verify lead exists and belongs to company
    await this.getLeadById(leadId, companyId);

    return await prisma.leadFollowup.findMany({
      where: {
        leadId,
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
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getLeadFollowupById(id: string, companyId: string) {
    const followup = await prisma.leadFollowup.findFirst({
      where: { id, companyId },
      include: {
        createdBy: {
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
      },
    });

    if (!followup) {
      throw new AppError('Follow-up not found', 404);
    }

    return followup;
  }

  async updateLeadFollowup(id: string, data: any, companyId: string, userId: string) {
    const followup = await this.getLeadFollowupById(id, companyId);

    // Only creator can update
    if (followup.createdById !== userId) {
      throw new AppError('You can only update your own follow-ups', 403);
    }

    const updated = await prisma.leadFollowup.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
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
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    // Update lead's lastContactedAt and nextFollowUpDate if status changed
    if (data.status === 'completed' && data.completedAt) {
      await prisma.lead.update({
        where: { id: followup.leadId },
        data: {
          lastContactedAt: new Date(data.completedAt),
        },
      });
    }

    // Emit webhook
    WebhookService.emit('lead_followup.updated', 'lead_followup', updated.id, companyId, updated, userId);

    return updated;
  }

  async deleteLeadFollowup(id: string, companyId: string, userId: string) {
    const followup = await this.getLeadFollowupById(id, companyId);

    // Only creator can delete
    if (followup.createdById !== userId) {
      throw new AppError('You can only delete your own follow-ups', 403);
    }

    await prisma.leadFollowup.delete({ where: { id } });

    // Emit webhook
    WebhookService.emit('lead_followup.deleted', 'lead_followup', followup.id, companyId, followup, userId);
  }

  async getLatestLeadFollowup(leadId: string, companyId: string) {
    // Verify lead exists and belongs to company
    await this.getLeadById(leadId, companyId);

    return await prisma.leadFollowup.findFirst({
      where: {
        leadId,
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
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}

