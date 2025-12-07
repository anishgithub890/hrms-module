import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class AccountContactRelationshipsService {
  // ==================== ACCOUNT RELATIONSHIPS ====================
  async createAccountRelationship(data: {
    accountId: string;
    relatedAccountId: string;
    relationshipType: string;
    description?: string;
    isActive?: boolean;
    companyId: string;
    createdById: string;
  }) {
    if (data.accountId === data.relatedAccountId) {
      throw new AppError('Account cannot be related to itself', 400);
    }

    const relationship = await prisma.accountRelationship.create({
      data: {
        accountId: data.accountId,
        relatedAccountId: data.relatedAccountId,
        relationshipType: data.relationshipType,
        description: data.description,
        isActive: data.isActive !== false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        relatedAccount: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('account_relationship.created' as any, 'account_relationship', relationship.id, data.companyId, relationship);
    return relationship;
  }

  async getAccountRelationships(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.accountId) where.accountId = filters.accountId;
    if (filters.relatedAccountId) where.relatedAccountId = filters.relatedAccountId;
    if (filters.relationshipType) where.relationshipType = filters.relationshipType;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [relationships, total] = await Promise.all([
      prisma.accountRelationship.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          account: { select: { id: true, name: true } },
          relatedAccount: { select: { id: true, name: true } },
        },
      }),
      prisma.accountRelationship.count({ where }),
    ]);

    return { relationships, total };
  }

  async getAccountRelationshipById(id: string, companyId: string) {
    const relationship = await prisma.accountRelationship.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        relatedAccount: { select: { id: true, name: true } },
      },
    });

    if (!relationship) throw new AppError('Account relationship not found', 404);
    return relationship;
  }

  async updateAccountRelationship(id: string, companyId: string, data: any) {
    await this.getAccountRelationshipById(id, companyId);
    const updated = await prisma.accountRelationship.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        relatedAccount: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('account_relationship.updated' as any, 'account_relationship', id, companyId, updated);
    return updated;
  }

  async deleteAccountRelationship(id: string, companyId: string) {
    const relationship = await this.getAccountRelationshipById(id, companyId);
    await prisma.accountRelationship.delete({ where: { id } });
    WebhookService.emit('account_relationship.deleted' as any, 'account_relationship', id, companyId, { id });
    return { message: 'Account relationship deleted successfully' };
  }

  // ==================== CONTACT RELATIONSHIPS ====================
  async createContactRelationship(data: {
    contactId: string;
    relatedContactId: string;
    relationshipType: string;
    description?: string;
    isActive?: boolean;
    companyId: string;
    createdById: string;
  }) {
    if (data.contactId === data.relatedContactId) {
      throw new AppError('Contact cannot be related to itself', 400);
    }

    const relationship = await prisma.contactRelationship.create({
      data: {
        contactId: data.contactId,
        relatedContactId: data.relatedContactId,
        relationshipType: data.relationshipType,
        description: data.description,
        isActive: data.isActive !== false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        relatedContact: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('contact_relationship.created' as any, 'contact_relationship', relationship.id, data.companyId, relationship);
    return relationship;
  }

  async getContactRelationships(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.contactId) where.contactId = filters.contactId;
    if (filters.relatedContactId) where.relatedContactId = filters.relatedContactId;
    if (filters.relationshipType) where.relationshipType = filters.relationshipType;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [relationships, total] = await Promise.all([
      prisma.contactRelationship.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          contact: { select: { id: true, firstName: true, lastName: true, email: true } },
          relatedContact: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.contactRelationship.count({ where }),
    ]);

    return { relationships, total };
  }

  async getContactRelationshipById(id: string, companyId: string) {
    const relationship = await prisma.contactRelationship.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        relatedContact: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!relationship) throw new AppError('Contact relationship not found', 404);
    return relationship;
  }

  async updateContactRelationship(id: string, companyId: string, data: any) {
    await this.getContactRelationshipById(id, companyId);
    const updated = await prisma.contactRelationship.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        relatedContact: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('contact_relationship.updated' as any, 'contact_relationship', id, companyId, updated);
    return updated;
  }

  async deleteContactRelationship(id: string, companyId: string) {
    const relationship = await this.getContactRelationshipById(id, companyId);
    await prisma.contactRelationship.delete({ where: { id } });
    WebhookService.emit('contact_relationship.deleted' as any, 'contact_relationship', id, companyId, { id });
    return { message: 'Contact relationship deleted successfully' };
  }
}

