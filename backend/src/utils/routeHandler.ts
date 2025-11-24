import { RequestHandler } from 'express';
import { AuthRequest } from '../types';

/**
 * Type-safe wrapper for route handlers that use AuthRequest
 * This fixes TypeScript type compatibility issues
 */
export const asHandler = (
  handler: (req: AuthRequest, res: any, next: any) => Promise<void> | void
): RequestHandler => {
  return handler as unknown as RequestHandler;
};

