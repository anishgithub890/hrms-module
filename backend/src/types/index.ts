import { Request } from 'express';

// User type with relations - will be properly typed after Prisma client generation
export interface UserWithRelations {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isCompanyAdmin: boolean;
  isSuperAdmin: boolean;
  company: {
    id: string;
    name: string;
    editLogEnabled: boolean;
    isActive: boolean;
    [key: string]: any;
  };
  role: {
    id: string;
    name: string;
    slug: string;
    [key: string]: any;
  };
  [key: string]: any;
}

// Extend Request to include user property
export interface AuthRequest extends Request {
  user?: UserWithRelations;
}

// Type guard to help TypeScript understand the type
export const isAuthRequest = (req: Request): req is AuthRequest => {
  return 'user' in req;
}

export interface JwtPayload {
  userId: string;
  email: string;
  companyId: string;
  roleId: string;
  sessionId?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  [key: string]: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  COMPANY_ADMIN = 'company_admin',
  MANAGER = 'manager',
  EMPLOYEE = 'employee',
  USER = 'user',
}

export enum PermissionModule {
  CRM = 'crm',
  HRMS = 'hrms',
  ADMIN = 'admin',
  FINANCE = 'finance',
  REPORTS = 'reports',
}

export enum EntityType {
  LEAD = 'lead',
  CONTACT = 'contact',
  DEAL = 'deal',
  ACCOUNT = 'account',
  EMPLOYEE = 'employee',
  ACTIVITY = 'activity',
}

export enum ActivityType {
  CALL = 'call',
  EMAIL = 'email',
  MEETING = 'meeting',
  TASK = 'task',
  NOTE = 'note',
}

export enum DealStage {
  PROSPECTING = 'prospecting',
  QUALIFICATION = 'qualification',
  PROPOSAL = 'proposal',
  NEGOTIATION = 'negotiation',
  CLOSED_WON = 'closed-won',
  CLOSED_LOST = 'closed-lost',
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum LeaveType {
  ANNUAL = 'annual',
  SICK = 'sick',
  CASUAL = 'casual',
  MATERNITY = 'maternity',
  PATERNITY = 'paternity',
  UNPAID = 'unpaid',
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  HALF_DAY = 'half-day',
  LEAVE = 'leave',
  HOLIDAY = 'holiday',
}

