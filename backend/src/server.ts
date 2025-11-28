import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import passport from 'passport';
import { createServer } from 'http';
import routes from './routes';
import { errorHandler, notFoundHandler } from './utils/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';
import logger from './utils/logger';
import prisma from './config/database';
import { startScheduler, stopScheduler } from './utils/scheduler';
import { initializeSocket } from './config/socket';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Passport initialization
app.use(passport.initialize());

// Rate limiting
app.use('/api', apiLimiter);

// Root route - API information
app.get('/', (_req, res) => {
  const API_VERSION = process.env.API_VERSION || 'v1';
  res.json({
    success: true,
    message: 'HRMS & CRM Backend API',
    version: API_VERSION,
    endpoints: {
      health: '/health',
      api: `/api/${API_VERSION}`,
      auth: `/api/${API_VERSION}/auth`,
      crm: `/api/${API_VERSION}/crm`,
      hrms: `/api/${API_VERSION}/hrms`,
      dashboards: `/api/${API_VERSION}/dashboards`,
      kanban: `/api/${API_VERSION}/kanban`,
      payments: `/api/${API_VERSION}/payments`,
      'import-export': `/api/${API_VERSION}/import-export`,
      'master-data': `/api/${API_VERSION}/master-data`,
      'edit-logs': `/api/${API_VERSION}/edit-logs`,
      company: `/api/${API_VERSION}/company`,
    },
    documentation: 'See API documentation for detailed endpoint information',
    timestamp: new Date().toISOString(),
  });
});

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
const API_VERSION = process.env.API_VERSION || 'v1';
app.use(`/api/${API_VERSION}`, routes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.io
initializeSocket(httpServer);

// Start server
httpServer.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Start scheduled payroll processor
  startScheduler();
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  stopScheduler();
  httpServer.close(async () => {
    logger.info('HTTP server closed');
    await prisma.$disconnect();
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received: closing HTTP server');
  stopScheduler();
  httpServer.close(async () => {
    logger.info('HTTP server closed');
    await prisma.$disconnect();
    process.exit(0);
  });
});

export default app;

