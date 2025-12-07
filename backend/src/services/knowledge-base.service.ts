import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class KnowledgeBaseService {
  async createKnowledgeBase(data: {
    title: string;
    content: string;
    category: string;
    tags?: any;
    isPublished?: boolean;
    companyId: string;
    createdById: string;
  }) {
    const article = await prisma.knowledgeBase.create({
      data: {
        title: data.title,
        content: data.content,
        category: data.category,
        tags: data.tags,
        isPublished: data.isPublished || false,
        views: 0,
        helpful: 0,
        notHelpful: 0,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('knowledge_base.created' as any, 'knowledge_base', article.id, data.companyId, article);
    return article;
  }

  async getKnowledgeBaseArticles(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { content: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.category) where.category = filters.category;
    if (filters.isPublished !== undefined) where.isPublished = filters.isPublished;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [articles, total] = await Promise.all([
      prisma.knowledgeBase.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.knowledgeBase.count({ where }),
    ]);

    return { articles, total };
  }

  async getKnowledgeBaseArticleById(id: string, companyId: string, incrementViews: boolean = false) {
    const article = await prisma.knowledgeBase.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!article) throw new AppError('Knowledge base article not found', 404);

    // Increment views if requested
    if (incrementViews) {
      await prisma.knowledgeBase.update({
        where: { id },
        data: { views: { increment: 1 } },
      });
      article.views += 1;
    }

    return article;
  }

  async updateKnowledgeBaseArticle(id: string, companyId: string, data: any) {
    await this.getKnowledgeBaseArticleById(id, companyId);
    const updated = await prisma.knowledgeBase.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('knowledge_base.updated' as any, 'knowledge_base', id, companyId, updated);
    return updated;
  }

  async deleteKnowledgeBaseArticle(id: string, companyId: string) {
    const article = await this.getKnowledgeBaseArticleById(id, companyId);
    await prisma.knowledgeBase.delete({ where: { id } });
    WebhookService.emit('knowledge_base.deleted' as any, 'knowledge_base', id, companyId, { id, title: article.title });
    return { message: 'Knowledge base article deleted successfully' };
  }

  async markKnowledgeBaseArticleHelpful(id: string, companyId: string, isHelpful: boolean) {
    const article = await this.getKnowledgeBaseArticleById(id, companyId);
    const updated = await prisma.knowledgeBase.update({
      where: { id },
      data: isHelpful
        ? { helpful: { increment: 1 } }
        : { notHelpful: { increment: 1 } },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    return updated;
  }
}

