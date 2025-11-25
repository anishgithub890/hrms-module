// API Response Types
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

// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  isCompanyAdmin: boolean;
  isSuperAdmin: boolean;
  companyId: string;
  roleId: string;
  company: Company;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  website?: string;
  logo?: string;
  taxId?: string;
  maxUsers: number;
  currentUserCount: number;
  isActive: boolean;
  subscriptionPlan: 'basic' | 'premium' | 'enterprise';
  licenseExpiryDate?: string;
  editLogEnabled: boolean;
  currency?: string; // Currency preference for the company
  _count?: {
    users?: number;
    employees?: number;
    leads?: number;
    contacts?: number;
    deals?: number;
    accounts?: number;
  };
}

export interface Role {
  id: string;
  name: string;
  slug: string;
  description?: string;
  companyId: string;
  isSystem: boolean;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyId: string;
  roleId: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

// CRM Types
export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  companyName?: string;
  jobTitle?: string;
  source?: string;
  status?: string;
  value?: number;
  notes?: string;
  companyId: string;
  assignedToId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobile?: string;
  companyName?: string;
  jobTitle?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  website?: string;
  notes?: string;
  companyId: string;
  accountId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  currency?: string;
  stage: string;
  probability?: number;
  expectedCloseDate?: string;
  actualCloseDate?: string;
  source?: string;
  notes?: string;
  companyId: string;
  accountId?: string;
  contactId?: string;
  assignedToId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  account?: Account;
  contact?: Contact;
}

export interface Account {
  id: string;
  name: string;
  type?: string;
  industry?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  annualRevenue?: number;
  employeeCount?: number;
  description?: string;
  companyId: string;
  assignedToId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'task' | 'note';
  subject: string;
  description?: string;
  dueDate?: string;
  completedAt?: string;
  status: 'pending' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high';
  source?: string;
  companyId: string;
  userId: string;
  leadId?: string;
  contactId?: string;
  accountId?: string;
  dealId?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  lead?: Lead;
  contact?: Contact;
  account?: Account;
  deal?: Deal;
}

// HRMS Types
export interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobile?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  joiningDate: string;
  leavingDate?: string;
  status: 'active' | 'inactive' | 'terminated';
  salary?: number;
  annualLeaveBalance?: number;
  lastAccrualDate?: string;
  companyId: string;
  departmentId?: string;
  designationId?: string;
  userId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  companyId: string;
  _count?: {
    employees: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Designation {
  id: string;
  name: string;
  code?: string;
  description?: string;
  departmentId?: string;
  companyId: string;
  _count?: {
    employees: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  breakDuration?: number; // in minutes
  totalHours?: number; // in hours
  status: 'present' | 'absent' | 'late' | 'half-day' | 'leave' | 'holiday';
  notes?: string;
  companyId: string;
  employee?: {
    id: string;
    employeeId: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  approvedById?: string;
  approvedAt?: string;
  rejectionReason?: string;
  companyId: string;
  employee?: {
    id: string;
    employeeId: string;
    firstName: string;
    lastName: string;
    annualLeaveBalance?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface LeaveConfiguration {
  id: string;
  companyId: string;
  annualLeaveAccrualRate: number;
  annualLeaveMaxBalance?: number;
  medicalCertLimit: number;
  medicalNonCertLimit: number;
  compOffEnabled: boolean;
  compOffValidityDays?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveType {
  id: string;
  companyId: string;
  name: string;
  code: string;
  description?: string;
  limit?: number;
  limitPeriod: 'year' | 'month' | 'lifetime';
  requiresApproval: boolean;
  isActive: boolean;
  order: number;
  isDefault?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Payroll {
  id: string;
  employeeId: string;
  month: number; // 1-12
  year: number;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: 'draft' | 'processed' | 'paid';
  paidAt?: string;
  notes?: string;
  companyId: string;
  currency?: string;
  exchangeRate?: number;
  // Advanced fields
  overtimeHours?: number;
  overtimePay?: number;
  bonus?: number;
  commission?: number;
  grossSalary?: number;
  taxAmount?: number;
  insuranceAmount?: number;
  otherDeductions?: number;
  housingAllowance?: number;
  transportAllowance?: number;
  medicalAllowance?: number;
  otherAllowances?: number;
  payrollTemplateId?: string;
  countryCode?: string;
  employee?: {
    id: string;
    employeeId: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CurrencyExchangeRate {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  effectiveDate: string;
  source?: string;
  companyId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollConfiguration {
  id: string;
  countryCode: string;
  countryName: string;
  companyId?: string;
  taxBrackets?: Array<{
    min: number;
    max?: number;
    rate: number;
  }>;
  taxRate?: number;
  socialSecurityRate?: number;
  insuranceRate?: number;
  standardHousingAllowance?: number;
  standardTransportAllowance?: number;
  standardMedicalAllowance?: number;
  standardWorkingHours?: number;
  overtimeMultiplier?: number;
  settings?: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollTemplate {
  id: string;
  name: string;
  description?: string;
  countryCode?: string;
  companyId?: string;
  structure: any;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Filters
export interface FilterParams {
  search?: string;
  status?: string;
  [key: string]: any;
}

// Kanban Types
export interface KanbanBoard {
  id: string;
  name: string;
  description?: string;
  type: string; // deal, task, lead, custom
  companyId: string;
  createdById: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  columns?: KanbanColumn[];
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  _count?: {
    cards: number;
  };
}

export interface KanbanColumn {
  id: string;
  boardId: string;
  name: string;
  order: number;
  color?: string;
  createdAt: string;
  updatedAt: string;
  cards?: KanbanCard[];
}

export interface KanbanCard {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  description?: string;
  order: number;
  dueDate?: string;
  assignedToId?: string;
  createdById: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
  assignedTo?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

