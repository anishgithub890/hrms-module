import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { OpportunityService } from '../services/opportunity.service';

const opportunityService = new OpportunityService();

export class OpportunityController {
  async createOpportunity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const opportunity = await opportunityService.createOpportunity({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });

      sendSuccess(res, opportunity, 'Opportunity created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOpportunities(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        stage: req.query.stage as string,
        assignedToId: req.query.assignedToId as string,
        accountId: req.query.accountId as string,
        expectedCloseDateFrom: req.query.expectedCloseDateFrom as string,
        expectedCloseDateTo: req.query.expectedCloseDateTo as string,
        amountMin: req.query.amountMin ? parseFloat(req.query.amountMin as string) : undefined,
        amountMax: req.query.amountMax ? parseFloat(req.query.amountMax as string) : undefined,
      };

      const result = await opportunityService.getOpportunities(req.user.companyId, pagination, filters);
      sendPaginated(res, result.opportunities, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getOpportunityById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const opportunity = await opportunityService.getOpportunityById(req.params.id, req.user.companyId);
      sendSuccess(res, opportunity);
    } catch (error) {
      next(error);
    }
  }

  async updateOpportunity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const opportunity = await opportunityService.updateOpportunity(
        req.params.id,
        req.user.companyId,
        req.body
      );

      sendSuccess(res, opportunity, 'Opportunity updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteOpportunity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const result = await opportunityService.deleteOpportunity(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Opportunity deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addOpportunityProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const product = await opportunityService.addOpportunityProduct({
        ...req.body,
        opportunityId: req.params.opportunityId,
        companyId: req.user.companyId,
      });

      sendSuccess(res, product, 'Product added to opportunity successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeOpportunityProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { productId } = req.body;
      const result = await opportunityService.removeOpportunityProduct(
        req.params.opportunityId,
        productId,
        req.user.companyId
      );

      sendSuccess(res, result, 'Product removed from opportunity successfully');
    } catch (error) {
      next(error);
    }
  }

  async addOpportunityCompetitor(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const competitor = await opportunityService.addOpportunityCompetitor({
        ...req.body,
        opportunityId: req.params.opportunityId,
        companyId: req.user.companyId,
      });

      sendSuccess(res, competitor, 'Competitor added to opportunity successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeOpportunityCompetitor(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const result = await opportunityService.removeOpportunityCompetitor(
        req.params.id,
        req.user.companyId
      );

      sendSuccess(res, result, 'Competitor removed from opportunity successfully');
    } catch (error) {
      next(error);
    }
  }
}

