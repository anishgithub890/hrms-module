// Prisma configuration file (for Prisma 7+ compatibility)
// This file is optional for Prisma 5, but helps with IDE compatibility

export const prismaConfig = {
  datasource: {
    url: process.env.DATABASE_URL,
  },
};

