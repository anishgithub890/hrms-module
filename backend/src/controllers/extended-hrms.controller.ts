import { Response, NextFunction } from 'express';
import { AuthRequest, PaginationParams } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { ExtendedHRMSService } from '../services/extended-hrms.service';

const service = new ExtendedHRMSService();

export class ExtendedHRMSController {
  // ==================== SUCCESSION & DEVELOPMENT ====================
  async createSuccessionPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.createSuccessionPlan({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, plan, 'Succession plan created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSuccessionPlans(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        positionId: req.query.positionId as string,
        employeeId: req.query.employeeId as string,
      };
      const result = await service.getSuccessionPlans(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.plans, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSuccessionPlanById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.getSuccessionPlanById(req.params.id, req.user.companyId);
      sendSuccess(res, plan);
    } catch (error) {
      next(error);
    }
  }

  async updateSuccessionPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.updateSuccessionPlan(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, plan, 'Succession plan updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSuccessionPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteSuccessionPlan(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Succession plan deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addSuccessionCandidate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const candidate = await service.addSuccessionCandidate({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, candidate, 'Succession candidate added successfully');
    } catch (error) {
      next(error);
    }
  }

  async createDevelopmentPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.createDevelopmentPlan({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, plan, 'Development plan created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getDevelopmentPlans(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        employeeId: req.query.employeeId as string,
        status: req.query.status as string,
        type: req.query.type as string,
        successionPlanId: req.query.successionPlanId as string,
      };
      const result = await service.getDevelopmentPlans(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.plans, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDevelopmentPlanById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.getDevelopmentPlanById(req.params.id, req.user.companyId);
      sendSuccess(res, plan);
    } catch (error) {
      next(error);
    }
  }

  async updateDevelopmentPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.updateDevelopmentPlan(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, plan, 'Development plan updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteDevelopmentPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteDevelopmentPlan(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Development plan deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== COMPENSATION ====================
  async createCompensationPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.createCompensationPlan({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, plan, 'Compensation plan created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCompensationPlans(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        type: req.query.type as string,
      };
      const result = await service.getCompensationPlans(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.plans, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCompensationPlanById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.getCompensationPlanById(req.params.id, req.user.companyId);
      sendSuccess(res, plan);
    } catch (error) {
      next(error);
    }
  }

  async updateCompensationPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await service.updateCompensationPlan(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, plan, 'Compensation plan updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCompensationPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteCompensationPlan(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Compensation plan deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createCompensationAllocation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const allocation = await service.createCompensationAllocation({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, allocation, 'Compensation allocation created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCompensationAllocations(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        planId: req.query.planId as string,
        employeeId: req.query.employeeId as string,
        status: req.query.status as string,
      };
      const result = await service.getCompensationAllocations(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.allocations, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCompensationAllocationById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const allocation = await service.getCompensationAllocationById(req.params.id, req.user.companyId);
      sendSuccess(res, allocation);
    } catch (error) {
      next(error);
    }
  }

  async updateCompensationAllocation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const allocation = await service.updateCompensationAllocation(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, allocation, 'Compensation allocation updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCompensationAllocation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteCompensationAllocation(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Compensation allocation deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ORGANIZATIONAL MANAGEMENT ====================
  async createPosition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const position = await service.createPosition({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, position, 'Position created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPositions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        departmentId: req.query.departmentId as string,
        costCenterId: req.query.costCenterId as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
      };
      const result = await service.getPositions(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.positions, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async createJobProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const profile = await service.createJobProfile({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, profile, 'Job profile created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getJobProfiles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        experienceLevel: req.query.experienceLevel as string,
      };
      const result = await service.getJobProfiles(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.profiles, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== TIME & ATTENDANCE ====================
  async createShift(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const shift = await service.createShift({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, shift, 'Shift created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getShifts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
      };
      const result = await service.getShifts(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.shifts, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async createRoster(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const roster = await service.createRoster({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, roster, 'Roster created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getRosters(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        departmentId: req.query.departmentId as string,
      };
      const result = await service.getRosters(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.rosters, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== SERVICE CENTER ====================
  async createServiceRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const request = await service.createServiceRequest({
        ...req.body,
        userId: req.user.id,
        companyId: req.user.companyId,
      });
      sendSuccess(res, request, 'Service request created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getServiceRequests(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        category: req.query.category as string,
        priority: req.query.priority as string,
        employeeId: req.query.employeeId as string,
        assignedToId: req.query.assignedToId as string,
      };
      const result = await service.getServiceRequests(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.requests, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getServiceRequestById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const request = await service.getServiceRequestById(req.params.id, req.user.companyId);
      sendSuccess(res, request);
    } catch (error) {
      next(error);
    }
  }

  async updateServiceRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const request = await service.updateServiceRequest(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, request, 'Service request updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async addServiceRequestComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const comment = await service.addServiceRequestComment({
        ...req.body,
        requestId: req.params.requestId,
        userId: req.user.id,
        companyId: req.user.companyId,
      });
      sendSuccess(res, comment, 'Comment added successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== TRAVEL MANAGEMENT ====================
  async createTravelRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const request = await service.createTravelRequest({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, request, 'Travel request created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTravelRequests(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        employeeId: req.query.employeeId as string,
        status: req.query.status as string,
        travelType: req.query.travelType as string,
        startDateFrom: req.query.startDateFrom as string,
        startDateTo: req.query.startDateTo as string,
      };
      const result = await service.getTravelRequests(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.requests, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }
}

