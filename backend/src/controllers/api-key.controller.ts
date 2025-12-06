import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { ApiKeyService } from '../services/api-key.service';

const apiKeyService = new ApiKeyService();

export class ApiKeyController {
  /**
   * Company Admin: Request API access
   * POST /api-keys/request
   */
  async requestApiAccess(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { name, expirationMonths } = req.body;

      // Convert expirationMonths to number if provided
      const expirationMonthsNum = expirationMonths !== undefined && expirationMonths !== null
        ? (typeof expirationMonths === 'string' ? parseInt(expirationMonths, 10) : Number(expirationMonths))
        : undefined;

      if (expirationMonthsNum !== undefined && (isNaN(expirationMonthsNum) || expirationMonthsNum < 0)) {
        return sendError(res, 'Invalid expiration months. Must be 0 or a positive number.', 400);
      }

      const apiKeyRequest = await apiKeyService.requestApiAccess(
        req.user.companyId,
        req.user.id,
        name,
        expirationMonthsNum
      );

      sendSuccess(res, apiKeyRequest, 'API access requested successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Super Admin: Generate API key for approved request
   * POST /api-keys/:id/generate
   */
  async generateApiKey(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      if (!req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can generate API keys', 403);
      }

      const { id } = req.params;
      const { expirationMonths } = req.body;

      // Convert to number and validate (null/undefined means use requested expiration)
      let expirationMonthsNum: number | null = null;
      if (expirationMonths !== undefined && expirationMonths !== null) {
        expirationMonthsNum = typeof expirationMonths === 'string' 
          ? parseInt(expirationMonths, 10) 
          : Number(expirationMonths);

        if (isNaN(expirationMonthsNum) || expirationMonthsNum < 0) {
          return sendError(res, 'Valid expiration months required (0 for no expiration, or omit to use requested date)', 400);
        }
      }

      const { apiKey, apiKeyRecord } = await apiKeyService.generateApiKey(
        id,
        req.user.id,
        expirationMonthsNum
      );

      // Return the plain API key (also saved encrypted in database for later retrieval)
      sendSuccess(res, {
        ...apiKeyRecord,
        plainApiKey: apiKey, // Returned here and also saved encrypted in database
      }, 'API key generated successfully. The key has been saved securely and can be retrieved from the API Keys table anytime.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Super Admin: Get all API key requests
   * GET /api-keys
   */
  async getApiKeyRequests(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      if (!req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can view all API key requests', 403);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.status) {
        filters.status = req.query.status;
      }

      if (req.query.companyId) {
        filters.companyId = req.query.companyId as string;
      }

      const result = await apiKeyService.getApiKeyRequests(pagination, filters);

      sendPaginated(res, result.data, {
        page: result.pagination.page,
        limit: result.pagination.limit,
        total: result.pagination.total,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Company Admin: Get their API keys
   * GET /api-keys/my-keys
   */
  async getMyApiKeys(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const apiKeys = await apiKeyService.getCompanyApiKeys(req.user.companyId);

      sendSuccess(res, apiKeys, 'API keys retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Super Admin: Revoke API key
   * POST /api-keys/:id/revoke
   */
  async revokeApiKey(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      if (!req.user.isSuperAdmin) {
        return sendError(res, 'Only super admin can revoke API keys', 403);
      }

      const { id } = req.params;

      const revokedKey = await apiKeyService.revokeApiKey(id, req.user.id);

      sendSuccess(res, revokedKey, 'API key revoked successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Company Admin: Cancel API key request
   * DELETE /api-keys/:id
   */
  async cancelApiKeyRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { id } = req.params;

      const result = await apiKeyService.cancelApiKeyRequest(
        id,
        req.user.companyId,
        req.user.id
      );

      sendSuccess(res, result, 'API key request cancelled successfully');
    } catch (error) {
      next(error);
    }
  }
}

