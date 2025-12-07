import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { AccountContactRelationshipsService } from '../services/account-contact-relationships.service';

const service = new AccountContactRelationshipsService();

export class AccountContactRelationshipsController {
  // Account Relationships
  async createAccountRelationship(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const relationship = await service.createAccountRelationship({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, relationship, 'Account relationship created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getAccountRelationships(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        accountId: req.query.accountId as string,
        relatedAccountId: req.query.relatedAccountId as string,
        relationshipType: req.query.relationshipType as string,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      };
      const result = await service.getAccountRelationships(req.user.companyId, pagination, filters);
      sendPaginated(res, result.relationships, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getAccountRelationshipById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const relationship = await service.getAccountRelationshipById(req.params.id, req.user.companyId);
      sendSuccess(res, relationship);
    } catch (error) {
      next(error);
    }
  }

  async updateAccountRelationship(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const relationship = await service.updateAccountRelationship(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, relationship, 'Account relationship updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteAccountRelationship(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteAccountRelationship(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Account relationship deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Contact Relationships
  async createContactRelationship(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const relationship = await service.createContactRelationship({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, relationship, 'Contact relationship created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getContactRelationships(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        contactId: req.query.contactId as string,
        relatedContactId: req.query.relatedContactId as string,
        relationshipType: req.query.relationshipType as string,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      };
      const result = await service.getContactRelationships(req.user.companyId, pagination, filters);
      sendPaginated(res, result.relationships, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getContactRelationshipById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const relationship = await service.getContactRelationshipById(req.params.id, req.user.companyId);
      sendSuccess(res, relationship);
    } catch (error) {
      next(error);
    }
  }

  async updateContactRelationship(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const relationship = await service.updateContactRelationship(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, relationship, 'Contact relationship updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteContactRelationship(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteContactRelationship(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Contact relationship deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

