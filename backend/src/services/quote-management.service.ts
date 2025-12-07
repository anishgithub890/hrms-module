import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class QuoteManagementService {
  async createQuoteVersion(data: {
    quoteId: string;
    version: number;
    changes?: any;
    companyId: string;
    createdById: string;
  }) {
    const quote = await prisma.quote.findFirst({
      where: { id: data.quoteId, companyId: data.companyId },
    });
    if (!quote) throw new AppError('Quote not found', 404);

    const version = await prisma.quoteVersion.create({
      data: {
        quoteId: data.quoteId,
        version: data.version,
        changes: data.changes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        quote: { select: { id: true, quoteNumber: true, name: true } },
      },
    });

    WebhookService.emit('quote_version.created' as any, 'quote_version', version.id, data.companyId, version);
    return version;
  }

  async getQuoteVersions(quoteId: string, companyId: string, pagination: PaginationParams) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const quote = await prisma.quote.findFirst({
      where: { id: quoteId, companyId },
    });
    if (!quote) throw new AppError('Quote not found', 404);

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { version: 'desc' };

    const [versions, total] = await Promise.all([
      prisma.quoteVersion.findMany({
        where: { quoteId, companyId },
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          quote: { select: { id: true, quoteNumber: true, name: true } },
        },
      }),
      prisma.quoteVersion.count({ where: { quoteId, companyId } }),
    ]);

    return { versions, total };
  }
}

