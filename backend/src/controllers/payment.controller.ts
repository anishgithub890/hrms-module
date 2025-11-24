import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { PaymentService } from '../services/payment.service';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';

const paymentService = new PaymentService();

export class PaymentController {
  async createInvoice(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const invoice = await paymentService.createInvoice(req.body, req.user.companyId, req.user.id);
      sendSuccess(res, invoice, 'Invoice created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getInvoices(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters: any = {};
      if (req.query.status) filters.status = req.query.status;
      const { invoices, total } = await paymentService.getInvoices(req.user.companyId, pagination, filters);
      sendPaginated(res, invoices, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getInvoiceById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const invoice = await paymentService.getInvoiceById(req.params.id, req.user.companyId);
      sendSuccess(res, invoice);
    } catch (error) {
      next(error);
    }
  }

  async updateInvoice(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const invoice = await paymentService.updateInvoice(req.params.id, req.body, req.user.companyId);
      sendSuccess(res, invoice, 'Invoice updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteInvoice(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await paymentService.deleteInvoice(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Invoice deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createPayment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const payment = await paymentService.createPayment(req.body, req.user.companyId, req.user.id);
      sendSuccess(res, payment, 'Payment created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getPayments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters: any = {};
      if (req.query.invoiceId) filters.invoiceId = req.query.invoiceId;
      if (req.query.status) filters.status = req.query.status;
      const { payments, total } = await paymentService.getPayments(req.user.companyId, pagination, filters);
      sendPaginated(res, payments, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async updatePaymentStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const payment = await paymentService.updatePaymentStatus(req.params.id, req.body.status, req.user.companyId);
      sendSuccess(res, payment, 'Payment status updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

