import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { AppError } from '../utils/errorHandler';
import { sendError } from '../utils/response';
import { ApiKeyService } from '../services/api-key.service';

const apiKeyService = new ApiKeyService();

/**
 * Middleware to authenticate requests using API keys
 * This allows API access without requiring JWT tokens
 */
export const authenticateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authReq = req as AuthRequest;
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError('Authorization header required', 401);
    }

    // Support both "Bearer <key>" and direct key format
    let apiKey: string;
    if (authHeader.startsWith('Bearer ')) {
      apiKey = authHeader.substring(7);
    } else if (authHeader.startsWith('ApiKey ')) {
      apiKey = authHeader.substring(7);
    } else {
      // Assume the entire header is the API key
      apiKey = authHeader;
    }

    // Validate API key and get user
    const user = await apiKeyService.validateApiKey(apiKey);

    // Set the user on the request
    authReq.user = {
      ...user,
      isSuperAdmin: user.role.slug === 'super_admin',
      isCompanyAdmin: user.role.slug === 'company_admin',
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return sendError(res, error.message, error.statusCode);
    }
    return sendError(res, 'Invalid API key', 401);
  }
};

