import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { ShipmentService } from '../services/shipment.service';

const service = new ShipmentService();

export class ShipmentController {
  async createShipment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const shipment = await service.createShipment({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, shipment, 'Shipment created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getShipments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        orderId: req.query.orderId as string,
        carrier: req.query.carrier as string,
      };
      const result = await service.getShipments(req.user.companyId, pagination, filters);
      sendPaginated(res, result.shipments, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async getShipmentById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const shipment = await service.getShipmentById(req.params.id, req.user.companyId);
      sendSuccess(res, shipment);
    } catch (error) {
      next(error);
    }
  }

  async updateShipment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const shipment = await service.updateShipment(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, shipment, 'Shipment updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteShipment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.deleteShipment(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Shipment deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addShipmentItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const item = await service.addShipmentItem({
        ...req.body,
        shipmentId: req.params.shipmentId,
        companyId: req.user.companyId,
      });
      sendSuccess(res, item, 'Shipment item added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeShipmentItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.removeShipmentItem(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Shipment item removed successfully');
    } catch (error) {
      next(error);
    }
  }
}

