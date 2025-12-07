import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { ContractManagementService } from '../services/contract-management.service';

const service = new ContractManagementService();

export class ContractManagementController {
  async addContractLineItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const lineItem = await service.addContractLineItem({
        ...req.body,
        contractId: req.params.contractId,
        companyId: req.user.companyId,
      });
      sendSuccess(res, lineItem, 'Contract line item added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeContractLineItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.removeContractLineItem(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Contract line item removed successfully');
    } catch (error) {
      next(error);
    }
  }

  async createContractRenewal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const renewal = await service.createContractRenewal({
        ...req.body,
        contractId: req.params.contractId,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, renewal, 'Contract renewal created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContractRenewals(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const result = await service.getContractRenewals(req.params.contractId, req.user.companyId, pagination);
      sendPaginated(res, result.renewals, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async createContractAmendment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const amendment = await service.createContractAmendment({
        ...req.body,
        contractId: req.params.contractId,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, amendment, 'Contract amendment created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContractAmendments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const result = await service.getContractAmendments(req.params.contractId, req.user.companyId, pagination);
      sendPaginated(res, result.amendments, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }
}

