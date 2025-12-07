import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { KnowledgeBaseService } from '../services/knowledge-base.service';

const service = new KnowledgeBaseService();

export class KnowledgeBaseController {
  async createKnowledgeBaseArticle(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const article = await service.createKnowledgeBase({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, article, 'Knowledge base article created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getKnowledgeBaseArticles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        category: req.query.category as string,
        isPublished: req.query.isPublished !== undefined ? req.query.isPublished === 'true' : undefined,
      };
      const result = await service.getKnowledgeBaseArticles(req.user.companyId, pagination, filters);
      sendPaginated(res, result.articles, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getKnowledgeBaseArticleById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const incrementViews = req.query.incrementViews === 'true';
      const article = await service.getKnowledgeBaseArticleById(req.params.id, req.user.companyId, incrementViews);
      sendSuccess(res, article);
    } catch (error) {
      next(error);
    }
  }

  async updateKnowledgeBaseArticle(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const article = await service.updateKnowledgeBaseArticle(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, article, 'Knowledge base article updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteKnowledgeBaseArticle(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteKnowledgeBaseArticle(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Knowledge base article deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async markKnowledgeBaseArticleHelpful(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const isHelpful = req.body.isHelpful !== false;
      const article = await service.markKnowledgeBaseArticleHelpful(req.params.id, req.user.companyId, isHelpful);
      sendSuccess(res, article, `Article marked as ${isHelpful ? 'helpful' : 'not helpful'}`);
    } catch (error) {
      next(error);
    }
  }
}

