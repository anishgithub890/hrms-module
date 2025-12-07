import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class PriceBookService {
  async createPriceBook(data: {
    name: string;
    description?: string;
    currency?: string;
    isActive?: boolean;
    isStandard?: boolean;
    validFrom?: Date;
    validTo?: Date;
    companyId: string;
    createdById: string;
  }) {
    const priceBook = await prisma.priceBook.create({
      data: {
        name: data.name,
        description: data.description,
        currency: data.currency || 'AED',
        isActive: data.isActive !== false,
        isStandard: data.isStandard || false,
        validFrom: data.validFrom,
        validTo: data.validTo,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { entries: true, assignments: true } },
      },
    });

    WebhookService.emit('price_book.created' as any, 'price_book', priceBook.id, data.companyId, priceBook);
    return priceBook;
  }

  async getPriceBooks(companyId: string, pagination: PaginationParams, filters: any = {}) {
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
    if (filters.isStandard !== undefined) where.isStandard = filters.isStandard;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [priceBooks, total] = await Promise.all([
      prisma.priceBook.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { entries: true, assignments: true } },
        },
      }),
      prisma.priceBook.count({ where }),
    ]);

    return { priceBooks, total };
  }

  async getPriceBookById(id: string, companyId: string) {
    const priceBook = await prisma.priceBook.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        entries: {
          include: {
            product: { select: { id: true, name: true, price: true } },
          },
        },
        assignments: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!priceBook) throw new AppError('Price book not found', 404);
    return priceBook;
  }

  async updatePriceBook(id: string, companyId: string, data: any) {
    await this.getPriceBookById(id, companyId);
    const updated = await prisma.priceBook.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('price_book.updated' as any, 'price_book', id, companyId, updated);
    return updated;
  }

  async deletePriceBook(id: string, companyId: string) {
    const priceBook = await this.getPriceBookById(id, companyId);
    await prisma.priceBook.delete({ where: { id } });
    WebhookService.emit('price_book.deleted' as any, 'price_book', id, companyId, { id, name: priceBook.name });
    return { message: 'Price book deleted successfully' };
  }

  async addPriceBookEntry(data: {
    priceBookId: string;
    productId: string;
    unitPrice: number;
    currency?: string;
    isActive?: boolean;
    companyId: string;
  }) {
    const priceBook = await this.getPriceBookById(data.priceBookId, data.companyId);
    const product = await prisma.product.findFirst({
      where: { id: data.productId, companyId: data.companyId },
    });
    if (!product) throw new AppError('Product not found', 404);

    const entry = await prisma.priceBookEntry.upsert({
      where: {
        priceBookId_productId: {
          priceBookId: data.priceBookId,
          productId: data.productId,
        },
      },
      update: {
        unitPrice: data.unitPrice,
        currency: data.currency || 'AED',
        isActive: data.isActive !== false,
      },
      create: {
        priceBookId: data.priceBookId,
        productId: data.productId,
        unitPrice: data.unitPrice,
        currency: data.currency || 'AED',
        isActive: data.isActive !== false,
        companyId: data.companyId,
      },
      include: {
        priceBook: { select: { id: true, name: true } },
        product: { select: { id: true, name: true, price: true } },
      },
    });

    WebhookService.emit('price_book_entry.created' as any, 'price_book_entry', entry.id, data.companyId, entry);
    return entry;
  }

  async removePriceBookEntry(priceBookId: string, productId: string, companyId: string) {
    const entry = await prisma.priceBookEntry.findUnique({
      where: {
        priceBookId_productId: {
          priceBookId,
          productId,
        },
      },
    });
    if (!entry || entry.companyId !== companyId) throw new AppError('Price book entry not found', 404);

    await prisma.priceBookEntry.delete({
      where: {
        priceBookId_productId: {
          priceBookId,
          productId,
        },
      },
    });

    WebhookService.emit('price_book_entry.deleted' as any, 'price_book_entry', entry.id, companyId, { id: entry.id });
    return { message: 'Price book entry removed successfully' };
  }

  async assignPriceBook(data: {
    priceBookId: string;
    entityType: string;
    entityId: string;
    companyId: string;
  }) {
    const priceBook = await this.getPriceBookById(data.priceBookId, data.companyId);

    const assignment = await prisma.priceBookAssignment.upsert({
      where: {
        priceBookId_entityType_entityId: {
          priceBookId: data.priceBookId,
          entityType: data.entityType,
          entityId: data.entityId,
        },
      },
      update: {},
      create: {
        priceBookId: data.priceBookId,
        entityType: data.entityType,
        entityId: data.entityId,
        companyId: data.companyId,
      },
      include: {
        priceBook: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('price_book_assignment.created' as any, 'price_book_assignment', assignment.id, data.companyId, assignment);
    return assignment;
  }

  async removePriceBookAssignment(priceBookId: string, entityType: string, entityId: string, companyId: string) {
    const assignment = await prisma.priceBookAssignment.findUnique({
      where: {
        priceBookId_entityType_entityId: {
          priceBookId,
          entityType,
          entityId,
        },
      },
    });
    if (!assignment || assignment.companyId !== companyId) throw new AppError('Price book assignment not found', 404);

    await prisma.priceBookAssignment.delete({
      where: {
        priceBookId_entityType_entityId: {
          priceBookId,
          entityType,
          entityId,
        },
      },
    });

    WebhookService.emit('price_book_assignment.deleted' as any, 'price_book_assignment', assignment.id, companyId, { id: assignment.id });
    return { message: 'Price book assignment removed successfully' };
  }
}

