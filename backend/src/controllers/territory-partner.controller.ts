import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { TerritoryPartnerService } from '../services/territory-partner.service';

const service = new TerritoryPartnerService();

export class TerritoryPartnerController {
  // ==================== TERRITORY METHODS ====================
  async createTerritory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const territory = await service.createTerritory({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, territory, 'Territory created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTerritories(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        type: req.query.type as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        parentId: req.query.parentId as string,
      };
      const result = await service.getTerritories(req.user.companyId, pagination, filters);
      sendPaginated(res, result.territories, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getTerritoryById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const territory = await service.getTerritoryById(req.params.id, req.user.companyId);
      sendSuccess(res, territory);
    } catch (error) {
      next(error);
    }
  }

  async updateTerritory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const territory = await service.updateTerritory(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, territory, 'Territory updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteTerritory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.deleteTerritory(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Territory deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async assignTerritory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const assignment = await service.assignTerritory({
        ...req.body,
        assignedBy: req.user.id,
        companyId: req.user.companyId,
      });
      sendSuccess(res, assignment, 'Territory assigned successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== PARTNER METHODS ====================
  async createPartner(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const partner = await service.createPartner({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, partner, 'Partner created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPartners(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        type: req.query.type as string,
        status: req.query.status as string,
        tier: req.query.tier as string,
      };
      const result = await service.getPartners(req.user.companyId, pagination, filters);
      sendPaginated(res, result.partners, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getPartnerById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const partner = await service.getPartnerById(req.params.id, req.user.companyId);
      sendSuccess(res, partner);
    } catch (error) {
      next(error);
    }
  }

  async updatePartner(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const partner = await service.updatePartner(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, partner, 'Partner updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePartner(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.deletePartner(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Partner deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createPartnerProgram(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const program = await service.createPartnerProgram({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, program, 'Partner program created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPartnerPrograms(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        type: req.query.type as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
      };
      const result = await service.getPartnerPrograms(req.user.companyId, pagination, filters);
      sendPaginated(res, result.programs, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }
}

