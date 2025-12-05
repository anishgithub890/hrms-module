import { Router, Response, NextFunction } from 'express';
import { ApiKeyController } from '../controllers/api-key.controller';
import { authenticate } from '../middleware/auth';
import { AuthRequest } from '../types';
import { sendError } from '../utils/response';

const router = Router();
const apiKeyController = new ApiKeyController();

router.use(authenticate);

// Middleware to check if user is company admin
const isCompanyAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return sendError(res, 'Unauthorized', 401);
  }
  if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
    return sendError(res, 'Only company admins can access this resource', 403);
  }
  next();
};

// Middleware to check if user is super admin
const isSuperAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return sendError(res, 'Unauthorized', 401);
  }
  if (!req.user.isSuperAdmin) {
    return sendError(res, 'Only super admin can access this resource', 403);
  }
  next();
};

// Company Admin: Request API access
router.post(
  '/request',
  isCompanyAdmin as any,
  apiKeyController.requestApiAccess.bind(apiKeyController) as any
);

// Company Admin: Get their API keys
router.get(
  '/my-keys',
  isCompanyAdmin as any,
  apiKeyController.getMyApiKeys.bind(apiKeyController) as any
);

// Company Admin: Cancel API key request
router.delete(
  '/:id',
  isCompanyAdmin as any,
  apiKeyController.cancelApiKeyRequest.bind(apiKeyController) as any
);

// Super Admin: Get all API key requests
router.get(
  '/',
  isSuperAdmin as any,
  apiKeyController.getApiKeyRequests.bind(apiKeyController) as any
);

// Super Admin: Generate API key
router.post(
  '/:id/generate',
  isSuperAdmin as any,
  apiKeyController.generateApiKey.bind(apiKeyController) as any
);

// Super Admin: Revoke API key
router.post(
  '/:id/revoke',
  isSuperAdmin as any,
  apiKeyController.revokeApiKey.bind(apiKeyController) as any
);

export default router;

