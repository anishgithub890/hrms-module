import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { WorkforcePlanningService } from '../services/workforce-planning.service';

const service = new WorkforcePlanningService();

export class WorkforcePlanningController {
  // Workforce Plans
  async createWorkforcePlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.createWorkforcePlan({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, plan, 'Workforce plan created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getWorkforcePlans(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        type: req.query.type as string,
        scenario: req.query.scenario as string,
      };
      const result = await service.getWorkforcePlans(req.user.companyId, pagination, filters);
      sendPaginated(res, result.plans, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getWorkforcePlanById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.getWorkforcePlanById(req.params.id, req.user.companyId);
      sendSuccess(res, plan);
    } catch (error) {
      next(error);
    }
  }

  async updateWorkforcePlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.updateWorkforcePlan(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, plan, 'Workforce plan updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteWorkforcePlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteWorkforcePlan(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Workforce plan deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Workforce Plan Positions
  async addWorkforcePlanPosition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const position = await service.addWorkforcePlanPosition({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, position, 'Workforce plan position added successfully');
    } catch (error) {
      next(error);
    }
  }

  async getWorkforcePlanPositions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const positions = await service.getWorkforcePlanPositions(req.params.planId, req.user.companyId);
      sendSuccess(res, positions);
    } catch (error) {
      next(error);
    }
  }

  async updateWorkforcePlanPosition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const position = await service.updateWorkforcePlanPosition(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, position, 'Workforce plan position updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteWorkforcePlanPosition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteWorkforcePlanPosition(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Workforce plan position deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Workforce Budgets
  async addWorkforceBudget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const budget = await service.addWorkforceBudget({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, budget, 'Workforce budget added successfully');
    } catch (error) {
      next(error);
    }
  }

  async getWorkforceBudgets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const budgets = await service.getWorkforceBudgets(req.params.planId, req.user.companyId);
      sendSuccess(res, budgets);
    } catch (error) {
      next(error);
    }
  }

  async updateWorkforceBudget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const budget = await service.updateWorkforceBudget(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, budget, 'Workforce budget updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteWorkforceBudget(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteWorkforceBudget(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Workforce budget deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

