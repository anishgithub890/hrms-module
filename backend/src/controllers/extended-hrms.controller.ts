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

  async getPositionById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const position = await service.getPositionById(req.params.id, req.user.companyId);
      sendSuccess(res, position);
    } catch (error) {
      next(error);
    }
  }

  async updatePosition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const position = await service.updatePosition(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, position, 'Position updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePosition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deletePosition(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Position deleted successfully');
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

  async getJobProfileById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const profile = await service.getJobProfileById(req.params.id, req.user.companyId);
      sendSuccess(res, profile);
    } catch (error) {
      next(error);
    }
  }

  async updateJobProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const profile = await service.updateJobProfile(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, profile, 'Job profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteJobProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteJobProfile(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Job profile deleted successfully');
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

  async getShiftById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const shift = await service.getShiftById(req.params.id, req.user.companyId);
      sendSuccess(res, shift);
    } catch (error) {
      next(error);
    }
  }

  async updateShift(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const shift = await service.updateShift(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, shift, 'Shift updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteShift(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteShift(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Shift deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getRosterById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const roster = await service.getRosterById(req.params.id, req.user.companyId);
      sendSuccess(res, roster);
    } catch (error) {
      next(error);
    }
  }

  async updateRoster(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const roster = await service.updateRoster(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, roster, 'Roster updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteRoster(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteRoster(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Roster deleted successfully');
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

  async getTravelRequestById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const request = await service.getTravelRequestById(req.params.id, req.user.companyId);
      sendSuccess(res, request);
    } catch (error) {
      next(error);
    }
  }

  async updateTravelRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const request = await service.updateTravelRequest(req.params.id, req.user.companyId, {
        ...req.body,
        approvedBy: req.body.status === 'approved' ? req.user.id : undefined,
      });
      sendSuccess(res, request, 'Travel request updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteTravelRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteTravelRequest(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Travel request deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== COST CENTERS ====================
  async createCostCenter(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const costCenter = await service.createCostCenter({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, costCenter, 'Cost center created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCostCenters(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive as string,
        parentId: req.query.parentId as string,
      };
      const result = await service.getCostCenters(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.costCenters, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCostCenterById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const costCenter = await service.getCostCenterById(req.params.id, req.user.companyId);
      sendSuccess(res, costCenter);
    } catch (error) {
      next(error);
    }
  }

  async updateCostCenter(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const costCenter = await service.updateCostCenter(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, costCenter, 'Cost center updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCostCenter(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteCostCenter(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Cost center deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ORGANIZATIONAL UNITS ====================
  async createOrganizationalUnit(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const unit = await service.createOrganizationalUnit({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, unit, 'Organizational unit created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOrganizationalUnits(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive as string,
        type: req.query.type as string,
        parentId: req.query.parentId as string,
      };
      const result = await service.getOrganizationalUnits(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.units, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrganizationalUnitById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const unit = await service.getOrganizationalUnitById(req.params.id, req.user.companyId);
      sendSuccess(res, unit);
    } catch (error) {
      next(error);
    }
  }

  async updateOrganizationalUnit(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const unit = await service.updateOrganizationalUnit(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, unit, 'Organizational unit updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteOrganizationalUnit(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteOrganizationalUnit(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Organizational unit deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== TRAVEL EXPENSES ====================
  async createTravelExpense(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const expense = await service.createTravelExpense({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, expense, 'Travel expense created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTravelExpenses(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        requestId: req.query.requestId as string,
        category: req.query.category as string,
        status: req.query.status as string,
      };
      const result = await service.getTravelExpenses(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.expenses, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTravelExpenseById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const expense = await service.getTravelExpenseById(req.params.id, req.user.companyId);
      sendSuccess(res, expense);
    } catch (error) {
      next(error);
    }
  }

  async updateTravelExpense(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const expense = await service.updateTravelExpense(req.params.id, req.user.companyId, {
        ...req.body,
        approvedBy: req.body.status === 'approved' ? req.user.id : undefined,
      });
      sendSuccess(res, expense, 'Travel expense updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteTravelExpense(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteTravelExpense(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Travel expense deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== TRAVEL ADVANCES ====================
  async createTravelAdvance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const advance = await service.createTravelAdvance({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, advance, 'Travel advance created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTravelAdvances(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        requestId: req.query.requestId as string,
        status: req.query.status as string,
      };
      const result = await service.getTravelAdvances(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.advances, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTravelAdvanceById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const advance = await service.getTravelAdvanceById(req.params.id, req.user.companyId);
      sendSuccess(res, advance);
    } catch (error) {
      next(error);
    }
  }

  async updateTravelAdvance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const advance = await service.updateTravelAdvance(req.params.id, req.user.companyId, {
        ...req.body,
        approvedBy: req.body.status === 'approved' ? req.user.id : undefined,
      });
      sendSuccess(res, advance, 'Travel advance updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteTravelAdvance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteTravelAdvance(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Travel advance deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ROSTER SHIFTS ====================
  async createRosterShift(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rosterShift = await service.createRosterShift({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, rosterShift, 'Roster shift created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getRosterShifts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        rosterId: req.query.rosterId as string,
        shiftId: req.query.shiftId as string,
        employeeId: req.query.employeeId as string,
        status: req.query.status as string,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };
      const result = await service.getRosterShifts(
        req.user.companyId,
        pagination as PaginationParams,
        filters
      );
      sendPaginated(res, result.rosterShifts, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getRosterShiftById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rosterShift = await service.getRosterShiftById(req.params.id, req.user.companyId);
      sendSuccess(res, rosterShift);
    } catch (error) {
      next(error);
    }
  }

  async updateRosterShift(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const rosterShift = await service.updateRosterShift(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, rosterShift, 'Roster shift updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteRosterShift(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteRosterShift(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Roster shift deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

