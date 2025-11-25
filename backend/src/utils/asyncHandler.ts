import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types';

type AsyncFunction = (req: Request | AuthRequest, res: Response, next?: NextFunction) => Promise<any>;

/**
 * Wraps async route handlers to automatically catch errors and pass them to error middleware
 * @param fn - Async function to wrap
 * @returns Wrapped function that catches errors
 */
export const asyncHandler = (fn: AsyncFunction) => {
  return (req: Request | AuthRequest, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

