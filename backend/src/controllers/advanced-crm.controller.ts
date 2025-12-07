import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { AdvancedCRMService } from '../services/advanced-crm.service';

const advancedCRMService = new AdvancedCRMService();

export class AdvancedCRMController {
  // ==================== SALES ORDER METHODS ====================
  async createSalesOrder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const order = await advancedCRMService.createSalesOrder({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, order, 'Sales order created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSalesOrders(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        accountId: req.query.accountId as string,
        orderDateFrom: req.query.orderDateFrom as string,
        orderDateTo: req.query.orderDateTo as string,
      };
      const result = await advancedCRMService.getSalesOrders(req.user.companyId, pagination, filters);
      sendPaginated(res, result.orders, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getSalesOrderById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const order = await advancedCRMService.getSalesOrderById(req.params.id, req.user.companyId);
      sendSuccess(res, order);
    } catch (error) {
      next(error);
    }
  }

  async updateSalesOrder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const order = await advancedCRMService.updateSalesOrder(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, order, 'Sales order updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSalesOrder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedCRMService.deleteSalesOrder(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Sales order deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addSalesOrderLineItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const lineItem = await advancedCRMService.addSalesOrderLineItem({
        ...req.body,
        orderId: req.params.orderId,
        companyId: req.user.companyId,
      });
      sendSuccess(res, lineItem, 'Line item added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeSalesOrderLineItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedCRMService.removeSalesOrderLineItem(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Line item removed successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== QUOTE METHODS ====================
  async createQuote(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const quote = await advancedCRMService.createQuote({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, quote, 'Quote created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getQuotes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        accountId: req.query.accountId as string,
        validUntilFrom: req.query.validUntilFrom as string,
        validUntilTo: req.query.validUntilTo as string,
      };
      const result = await advancedCRMService.getQuotes(req.user.companyId, pagination, filters);
      sendPaginated(res, result.quotes, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getQuoteById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const quote = await advancedCRMService.getQuoteById(req.params.id, req.user.companyId);
      sendSuccess(res, quote);
    } catch (error) {
      next(error);
    }
  }

  async updateQuote(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const quote = await advancedCRMService.updateQuote(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, quote, 'Quote updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteQuote(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedCRMService.deleteQuote(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Quote deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addQuoteLineItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const lineItem = await advancedCRMService.addQuoteLineItem({
        ...req.body,
        quoteId: req.params.quoteId,
        companyId: req.user.companyId,
      });
      sendSuccess(res, lineItem, 'Line item added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeQuoteLineItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedCRMService.removeQuoteLineItem(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Line item removed successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== CONTRACT METHODS ====================
  async createContract(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const contract = await advancedCRMService.createContract({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, contract, 'Contract created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContracts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        accountId: req.query.accountId as string,
        endDateFrom: req.query.endDateFrom as string,
        endDateTo: req.query.endDateTo as string,
      };
      const result = await advancedCRMService.getContracts(req.user.companyId, pagination, filters);
      sendPaginated(res, result.contracts, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getContractById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const contract = await advancedCRMService.getContractById(req.params.id, req.user.companyId);
      sendSuccess(res, contract);
    } catch (error) {
      next(error);
    }
  }

  async updateContract(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const contract = await advancedCRMService.updateContract(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, contract, 'Contract updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteContract(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedCRMService.deleteContract(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Contract deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== CASE METHODS ====================
  async createCase(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const caseRecord = await advancedCRMService.createCase({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, caseRecord, 'Case created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCases(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        priority: req.query.priority as string,
        type: req.query.type as string,
        assignedToId: req.query.assignedToId as string,
        accountId: req.query.accountId as string,
        contactId: req.query.contactId as string,
      };
      const result = await advancedCRMService.getCases(req.user.companyId, pagination, filters);
      sendPaginated(res, result.cases, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getCaseById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const caseRecord = await advancedCRMService.getCaseById(req.params.id, req.user.companyId);
      sendSuccess(res, caseRecord);
    } catch (error) {
      next(error);
    }
  }

  async updateCase(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const caseRecord = await advancedCRMService.updateCase(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, caseRecord, 'Case updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCase(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedCRMService.deleteCase(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Case deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addCaseComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const comment = await advancedCRMService.addCaseComment({
        ...req.body,
        caseId: req.params.caseId,
        userId: req.user.id,
        companyId: req.user.companyId,
      });
      sendSuccess(res, comment, 'Comment added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeCaseComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedCRMService.removeCaseComment(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Comment removed successfully');
    } catch (error) {
      next(error);
    }
  }
}

