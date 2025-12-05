import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export interface SystemSettings {
  // API Configuration
  apiBaseUrl: string;
  frontendUrl: string;
  superAdminFrontendUrl: string;
  
  // Security Settings
  sessionTimeout: number; // in minutes
  maxLoginAttempts: number;
  passwordMinLength: number;
  requireTwoFactor: boolean;
  
  // Email Settings
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpFrom?: string;
  
  // Feature Flags
  enableGoogleOAuth: boolean;
  enableEmailVerification: boolean;
  enableApiKeys: boolean;
  
  // Maintenance
  maintenanceMode: boolean;
  maintenanceMessage?: string;
  
  // Database Info
  databaseType: string;
  databaseUrl?: string; // Masked
  
  // System Info
  nodeEnv: string;
  version?: string;
}

export class SettingsService {
  // Get system settings (read-only, from environment)
  async getSystemSettings(): Promise<SystemSettings> {
    // Get settings from environment variables (read-only for security)
    const settings: SystemSettings = {
      // API Configuration
      apiBaseUrl: process.env.API_BASE_URL || process.env.BACKEND_URL || 'http://localhost:3015',
      frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',
      superAdminFrontendUrl: process.env.SUPER_ADMIN_FRONTEND_URL || 'http://localhost:3016',
      
      // Security Settings
      sessionTimeout: parseInt(process.env.SESSION_TIMEOUT_MINUTES || '1440'), // 24 hours default
      maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5'),
      passwordMinLength: parseInt(process.env.PASSWORD_MIN_LENGTH || '8'),
      requireTwoFactor: process.env.REQUIRE_TWO_FACTOR === 'true',
      
      // Email Settings
      smtpHost: process.env.SMTP_HOST,
      smtpPort: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : undefined,
      smtpUser: process.env.SMTP_USER,
      smtpFrom: process.env.SMTP_FROM || process.env.SMTP_USER,
      
      // Feature Flags
      enableGoogleOAuth: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      enableEmailVerification: process.env.ENABLE_EMAIL_VERIFICATION !== 'false',
      enableApiKeys: process.env.ENABLE_API_KEYS !== 'false',
      
      // Maintenance
      maintenanceMode: process.env.MAINTENANCE_MODE === 'true',
      maintenanceMessage: process.env.MAINTENANCE_MESSAGE,
      
      // Database Info
      databaseType: process.env.DATABASE_URL?.includes('mysql') ? 'MySQL' : 
                   process.env.DATABASE_URL?.includes('postgres') ? 'PostgreSQL' : 'Unknown',
      databaseUrl: this.maskDatabaseUrl(process.env.DATABASE_URL),
      
      // System Info
      nodeEnv: process.env.NODE_ENV || 'development',
      version: process.env.APP_VERSION || '1.0.0',
    };

    return settings;
  }

  // Mask sensitive database URL
  private maskDatabaseUrl(url?: string): string | undefined {
    if (!url) return undefined;
    
    try {
      const urlObj = new URL(url);
      // Mask password if present
      if (urlObj.password) {
        urlObj.password = '***';
      }
      return urlObj.toString();
    } catch {
      // If URL parsing fails, just mask the middle part
      if (url.length > 20) {
        return url.substring(0, 10) + '***' + url.substring(url.length - 10);
      }
      return '***';
    }
  }

  // Get system health information
  async getSystemHealth() {
    const [
      dbStatus,
      totalCompanies,
      totalUsers,
      activeSessions,
    ] = await Promise.all([
      this.checkDatabaseHealth(),
      prisma.company.count({ where: { deletedAt: null } }),
      prisma.user.count(),
      prisma.session.count(),
    ]);

    return {
      database: {
        status: dbStatus ? 'healthy' : 'unhealthy',
        connected: dbStatus,
      },
      system: {
        totalCompanies,
        totalUsers,
        activeSessions,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
      },
    };
  }

  // Check database connection health
  private async checkDatabaseHealth(): Promise<boolean> {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  // Get system logs summary (recent activity)
  async getSystemLogsSummary(limit: number = 50) {
    // Get recent edit logs as system activity
    const recentLogs = await prisma.editLog.findMany({
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            company: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return recentLogs;
  }

  // Get database statistics
  async getDatabaseStats() {
    const [
      companiesCount,
      usersCount,
      employeesCount,
      leadsCount,
      contactsCount,
      dealsCount,
      apiKeysCount,
      notificationsCount,
    ] = await Promise.all([
      prisma.company.count({ where: { deletedAt: null } }),
      prisma.user.count(),
      prisma.employee.count(),
      prisma.lead.count(),
      prisma.contact.count(),
      prisma.deal.count(),
      prisma.apiKey.count(),
      prisma.notification.count(),
    ]);

    return {
      companies: companiesCount,
      users: usersCount,
      employees: employeesCount,
      leads: leadsCount,
      contacts: contactsCount,
      deals: dealsCount,
      apiKeys: apiKeysCount,
      notifications: notificationsCount,
    };
  }
}

