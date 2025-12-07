import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { ContingentWorkforceService } from '../services/contingent-workforce.service';

const service = new ContingentWorkforceService();

export class ContingentWorkforceController {
  // Contingent Workers
  async createContingentWorker(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const worker = await service.createContingentWorker({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, worker, 'Contingent worker created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContingentWorkers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        workerType: req.query.workerType as string,
        departmentId: req.query.departmentId as string,
      };
      const result = await service.getContingentWorkers(req.user.companyId, pagination, filters);
      sendPaginated(res, result.workers, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getContingentWorkerById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const worker = await service.getContingentWorkerById(req.params.id, req.user.companyId);
      sendSuccess(res, worker);
    } catch (error) {
      next(error);
    }
  }

  async updateContingentWorker(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const worker = await service.updateContingentWorker(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, worker, 'Contingent worker updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteContingentWorker(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteContingentWorker(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Contingent worker deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Contingent Timesheets
  async createContingentTimesheet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const timesheet = await service.createContingentTimesheet({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, timesheet, 'Contingent timesheet created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContingentTimesheets(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        workerId: req.query.workerId as string,
        status: req.query.status as string,
        weekStartDateFrom: req.query.weekStartDateFrom as string,
        weekStartDateTo: req.query.weekStartDateTo as string,
      };
      const result = await service.getContingentTimesheets(req.user.companyId, pagination, filters);
      sendPaginated(res, result.timesheets, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getContingentTimesheetById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const timesheet = await service.getContingentTimesheetById(req.params.id, req.user.companyId);
      sendSuccess(res, timesheet);
    } catch (error) {
      next(error);
    }
  }

  async updateContingentTimesheet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const timesheet = await service.updateContingentTimesheet(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, timesheet, 'Contingent timesheet updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteContingentTimesheet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteContingentTimesheet(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Contingent timesheet deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Contingent Timesheet Entries
  async addContingentTimesheetEntry(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const entry = await service.addContingentTimesheetEntry({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, entry, 'Contingent timesheet entry added successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContingentTimesheetEntries(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const entries = await service.getContingentTimesheetEntries(req.params.timesheetId, req.user.companyId);
      sendSuccess(res, entries);
    } catch (error) {
      next(error);
    }
  }

  async updateContingentTimesheetEntry(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const entry = await service.updateContingentTimesheetEntry(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, entry, 'Contingent timesheet entry updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteContingentTimesheetEntry(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteContingentTimesheetEntry(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Contingent timesheet entry deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Contingent Payments
  async createContingentPayment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const payment = await service.createContingentPayment({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, payment, 'Contingent payment created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContingentPayments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        workerId: req.query.workerId as string,
        status: req.query.status as string,
        periodStartFrom: req.query.periodStartFrom as string,
        periodStartTo: req.query.periodStartTo as string,
      };
      const result = await service.getContingentPayments(req.user.companyId, pagination, filters);
      sendPaginated(res, result.payments, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getContingentPaymentById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const payment = await service.getContingentPaymentById(req.params.id, req.user.companyId);
      sendSuccess(res, payment);
    } catch (error) {
      next(error);
    }
  }

  async updateContingentPayment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const payment = await service.updateContingentPayment(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, payment, 'Contingent payment updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteContingentPayment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteContingentPayment(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Contingent payment deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

