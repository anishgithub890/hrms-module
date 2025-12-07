import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { LeadScoringRoutingService } from '../services/lead-scoring-routing.service';

const service = new LeadScoringRoutingService();

export class LeadScoringRoutingController {
  // Lead Scoring Rules
  async createLeadScoringRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rule = await service.createLeadScoringRule({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, rule, 'Lead scoring rule created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getLeadScoringRules(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      };
      const result = await service.getLeadScoringRules(req.user.companyId, pagination, filters);
      sendPaginated(res, result.rules, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getLeadScoringRuleById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rule = await service.getLeadScoringRuleById(req.params.id, req.user.companyId);
      sendSuccess(res, rule);
    } catch (error) {
      next(error);
    }
  }

  async updateLeadScoringRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rule = await service.updateLeadScoringRule(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, rule, 'Lead scoring rule updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteLeadScoringRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteLeadScoringRule(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Lead scoring rule deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Lead Routing Rules
  async createLeadRoutingRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rule = await service.createLeadRoutingRule({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, rule, 'Lead routing rule created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getLeadRoutingRules(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
        routingType: req.query.routingType as string,
      };
      const result = await service.getLeadRoutingRules(req.user.companyId, pagination, filters);
      sendPaginated(res, result.rules, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getLeadRoutingRuleById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rule = await service.getLeadRoutingRuleById(req.params.id, req.user.companyId);
      sendSuccess(res, rule);
    } catch (error) {
      next(error);
    }
  }

  async updateLeadRoutingRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rule = await service.updateLeadRoutingRule(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, rule, 'Lead routing rule updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteLeadRoutingRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteLeadRoutingRule(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Lead routing rule deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

