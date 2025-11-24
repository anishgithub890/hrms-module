import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger';

// Prisma 5 compatible - uses DATABASE_URL from environment
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  // For Prisma 7, you would use:
  // datasource: { url: process.env.DATABASE_URL }
});

// Connect to database
prisma.$connect()
  .then(() => {
    logger.info('Database connected successfully');
  })
  .catch((error: Error) => {
    logger.error('Database connection error:', error);
    process.exit(1);
  });

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
  logger.info('Database disconnected');
});

export default prisma;

