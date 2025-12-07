import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { EmployeeJourneyService } from '../services/employee-journey.service';

const service = new EmployeeJourneyService();

export class EmployeeJourneyController {
  // Employee Journeys
  async createEmployeeJourney(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const journey = await service.createEmployeeJourney({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, journey, 'Employee journey created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeJourneys(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        trigger: req.query.trigger as string,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      };
      const result = await service.getEmployeeJourneys(req.user.companyId, pagination, filters);
      sendPaginated(res, result.journeys, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeJourneyById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const journey = await service.getEmployeeJourneyById(req.params.id, req.user.companyId);
      sendSuccess(res, journey);
    } catch (error) {
      next(error);
    }
  }

  async updateEmployeeJourney(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const journey = await service.updateEmployeeJourney(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, journey, 'Employee journey updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteEmployeeJourney(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteEmployeeJourney(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Employee journey deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Employee Journey Steps
  async createEmployeeJourneyStep(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const step = await service.createEmployeeJourneyStep({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, step, 'Employee journey step created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeJourneySteps(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const steps = await service.getEmployeeJourneySteps(req.params.journeyId, req.user.companyId);
      sendSuccess(res, steps);
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeJourneyStepById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const step = await service.getEmployeeJourneyStepById(req.params.id, req.user.companyId);
      sendSuccess(res, step);
    } catch (error) {
      next(error);
    }
  }

  async updateEmployeeJourneyStep(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const step = await service.updateEmployeeJourneyStep(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, step, 'Employee journey step updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteEmployeeJourneyStep(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteEmployeeJourneyStep(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Employee journey step deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Employee Journey Instances
  async createEmployeeJourneyInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await service.createEmployeeJourneyInstance({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, instance, 'Employee journey instance created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeJourneyInstances(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        journeyId: req.query.journeyId as string,
        employeeId: req.query.employeeId as string,
        status: req.query.status as string,
      };
      const result = await service.getEmployeeJourneyInstances(req.user.companyId, pagination, filters);
      sendPaginated(res, result.instances, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeJourneyInstanceById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await service.getEmployeeJourneyInstanceById(req.params.id, req.user.companyId);
      sendSuccess(res, instance);
    } catch (error) {
      next(error);
    }
  }

  async updateEmployeeJourneyInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await service.updateEmployeeJourneyInstance(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, instance, 'Employee journey instance updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteEmployeeJourneyInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteEmployeeJourneyInstance(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Employee journey instance deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Employee Journey Step Instances
  async updateEmployeeJourneyStepInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const stepInstance = await service.updateEmployeeJourneyStepInstance(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, stepInstance, 'Employee journey step instance updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeJourneyStepInstanceById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const stepInstance = await service.getEmployeeJourneyStepInstanceById(req.params.id, req.user.companyId);
      sendSuccess(res, stepInstance);
    } catch (error) {
      next(error);
    }
  }
}

