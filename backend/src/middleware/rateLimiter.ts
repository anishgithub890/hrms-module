import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';

// Check if rate limiting is enabled (default: true for production, false for development)
const RATE_LIMIT_ENABLED = process.env.RATE_LIMIT_ENABLED !== 'false';
const AUTH_RATE_LIMIT_ENABLED = process.env.AUTH_RATE_LIMIT_ENABLED !== 'false';

// No-op middleware that allows all requests (when rate limiting is disabled)
const noLimit = (_req: Request, _res: Response, next: NextFunction) => {
  next();
};

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100');

// API Rate Limiter
export const apiLimiter = RATE_LIMIT_ENABLED
  ? rateLimit({
      windowMs,
      max: maxRequests,
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    })
  : noLimit;

// Auth Rate Limiter - configurable via environment variables
const authWindowMs = parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes default
const authMaxRequests = parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS || '5'); // 5 requests default

export const authLimiter = AUTH_RATE_LIMIT_ENABLED
  ? rateLimit({
      windowMs: authWindowMs,
      max: authMaxRequests,
      message: 'Too many authentication attempts, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    })
  : noLimit;

// Import Rate Limiter
const importWindowMs = parseInt(process.env.IMPORT_RATE_LIMIT_WINDOW_MS || '3600000'); // 1 hour
const importMaxRequests = parseInt(process.env.IMPORT_RATE_LIMIT_MAX_REQUESTS || '10'); // 10 imports

export const importLimiter = RATE_LIMIT_ENABLED
  ? rateLimit({
      windowMs: importWindowMs,
      max: importMaxRequests,
      message: 'Too many import requests, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    })
  : noLimit;

