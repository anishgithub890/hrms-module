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
  twoFactorEnabled?: boolean;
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
  employeeUserLinkingEnabled?: boolean; // Enable/disable employee-user linking for transactions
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
  currency?: string;
  notes?: string;
  // Enterprise CRM fields
  score?: number;
  budget?: number;
  authority?: boolean;
  need?: string;
  timeline?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  facebookUrl?: string;
  website?: string;
  leadSource?: string;
  campaignId?: string;
  lastContactedAt?: string;
  nextFollowUpDate?: string;
  isDuplicate?: boolean;
  duplicateOfId?: string;
  convertedAt?: string;
  companyId: string;
  assignedToId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  // Relations
  createdBy?: User;
  assignedTo?: User;
  delegatedUsers?: User[]; // Multiple users can be delegated
  attachments?: Attachment[];
  tags?: { tag: Tag }[];
  noteEntries?: Note[];
  followups?: LeadFollowup[];
}

export interface LeadFollowup {
  id: string;
  leadId: string;
  type: string;
  status: string;
  subject?: string;
  description?: string;
  scheduledAt?: string;
  completedAt?: string;
  outcome?: string;
  nextAction?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
  lead?: Lead;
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
  // Enterprise CRM fields
  linkedinUrl?: string;
  twitterUrl?: string;
  facebookUrl?: string;
  birthday?: string;
  assistantName?: string;
  assistantPhone?: string;
  department?: string;
  lastContactedAt?: string;
  nextFollowUpDate?: string;
  isDuplicate?: boolean;
  duplicateOfId?: string;
  companyId: string;
  accountId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  // Relations
  account?: Account;
  attachments?: Attachment[];
  tags?: { tag: Tag }[];
  noteEntries?: Note[];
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
  // Enterprise CRM fields
  type?: string;
  forecastCategory?: string;
  nextStep?: string;
  competitor?: string;
  winReason?: string;
  lossReason?: string;
  lossCategory?: string;
  contractStartDate?: string;
  contractEndDate?: string;
  renewalDate?: string;
  companyId: string;
  accountId?: string;
  contactId?: string;
  assignedToId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  // Relations
  account?: Account;
  contact?: Contact;
  products?: { product: Product }[];
  attachments?: Attachment[];
  tags?: { tag: Tag }[];
  noteEntries?: Note[];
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
  // Enterprise CRM fields
  parentAccountId?: string;
  ownership?: string;
  tickerSymbol?: string;
  sicCode?: string;
  naicsCode?: string;
  billingAddress?: string;
  billingCity?: string;
  billingState?: string;
  billingCountry?: string;
  billingZipCode?: string;
  shippingAddress?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingCountry?: string;
  shippingZipCode?: string;
  lastContactedAt?: string;
  nextFollowUpDate?: string;
  isDuplicate?: boolean;
  duplicateOfId?: string;
  companyId: string;
  assignedToId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  // Relations
  parentAccount?: Account;
  childAccounts?: Account[];
  attachments?: Attachment[];
  tags?: { tag: Tag }[];
  noteEntries?: Note[];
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
  // Enterprise CRM fields
  location?: string;
  duration?: number;
  callType?: string;
  emailStatus?: string;
  emailOpenedAt?: string;
  emailClickedAt?: string;
  emailRepliedAt?: string;
  reminderDate?: string;
  isAllDay?: boolean;
  startTime?: string;
  endTime?: string;
  attendees?: string[];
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
  attachments?: Attachment[];
}

// CRM Enhancement Types
export interface Tag {
  id: string;
  name: string;
  color: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  filePath: string;
  fileSize?: number;
  mimeType?: string;
  entityType: string;
  entityId: string;
  uploadedById: string;
  companyId: string;
  description?: string;
  leadId?: string;
  contactId?: string;
  accountId?: string;
  dealId?: string;
  activityId?: string;
  createdAt: string;
  updatedAt: string;
  uploadedBy?: User;
}

export interface Note {
  id: string;
  content: string;
  entityType: string;
  entityId: string;
  isPrivate: boolean;
  companyId: string;
  createdById: string;
  leadId?: string;
  contactId?: string;
  accountId?: string;
  dealId?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  price: number;
  currency: string;
  cost?: number;
  category?: string;
  isActive: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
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
  // Relations
  user?: User;
  department?: Department;
  designation?: Designation;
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

export interface PayrollTransaction {
  id: string;
  payrollId: string;
  transactionType: string; // 'leave_request', 'attendance', etc.
  transactionId: string;
  amount?: number;
  notes?: string;
  companyId: string;
  transactionDetails?: any; // Enriched transaction details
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
  // Auto payroll scheduling
  isScheduled?: boolean;
  scheduledAt?: string;
  isAutoProcessed?: boolean;
  autoProcessedAt?: string;
  // Auto payment scheduling
  isPaymentScheduled?: boolean;
  paymentScheduledAt?: string;
  isAutoPaid?: boolean;
  autoPaidAt?: string;
  // Relations
  employee?: {
    id: string;
    employeeId: string;
    firstName: string;
    lastName: string;
    userId?: string;
    user?: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
    };
  };
}

// Webhook Event Types
export interface WebhookEvent {
  type: string;
  entity: string;
  entityId: string;
  companyId: string;
  userId?: string;
  data: any;
  timestamp: string;
  employee?: {
    id: string;
    employeeId: string;
    firstName: string;
    lastName: string;
    userId?: string;
    user?: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
    };
  };
  transactions?: PayrollTransaction[];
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

// Campaign Types
export interface Campaign {
  id: string;
  name: string;
  description?: string;
  type: string; // email, social, event, webinar, etc.
  status: string; // draft, scheduled, active, completed, cancelled
  startDate: string;
  endDate: string;
  budget?: number;
  currency: string;
  actualCost?: number;
  expectedRevenue?: number;
  actualRevenue?: number;
  targetAudience?: any;
  companyId: string;
  createdById: string;
  leadId?: string;
  contactId?: string;
  accountId?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  _count?: {
    members: number;
  };
}

export interface CampaignMember {
  id: string;
  campaignId: string;
  entityType: string; // lead, contact, account
  entityId: string;
  status: string; // subscribed, unsubscribed, bounced, responded
  respondedAt?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

// Opportunity Types
export interface Opportunity {
  id: string;
  name: string;
  stage: string; // prospecting, qualification, needs_analysis, proposal, negotiation, closed_won, closed_lost
  probability: number; // 0-100
  amount: number;
  currency: string;
  expectedCloseDate?: string;
  actualCloseDate?: string;
  type?: string; // new_business, existing_business, renewal, upsell
  source?: string;
  nextStep?: string;
  description?: string;
  accountId?: string;
  contactId?: string;
  leadId?: string;
  dealId?: string;
  quoteId?: string;
  companyId: string;
  createdById: string;
  assignedToId?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  assignedTo?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  account?: Account;
  contact?: Contact;
  lead?: Lead;
  products?: OpportunityProduct[];
  competitors?: OpportunityCompetitor[];
}

export interface OpportunityProduct {
  id: string;
  opportunityId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  totalPrice: number;
  companyId: string;
  product?: Product;
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityCompetitor {
  id: string;
  opportunityId: string;
  competitorName: string;
  strength?: string;
  weakness?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

// Contract Types
export interface Contract {
  id: string;
  contractNumber: string;
  name: string;
  type: string; // customer, partner, vendor, etc.
  status: string; // draft, sent, approved, active, expired, cancelled, terminated
  startDate: string;
  endDate: string;
  renewalDate?: string;
  value: number;
  currency: string;
  terms?: string;
  autoRenew: boolean;
  renewalTerm?: string;
  accountId?: string;
  contactId?: string;
  dealId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  account?: Account;
  contact?: Contact;
  lineItems?: ContractLineItem[];
  renewals?: ContractRenewal[];
  amendments?: ContractAmendment[];
}

export interface ContractLineItem {
  id: string;
  contractId: string;
  productId?: string;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  totalPrice: number;
  startDate?: string;
  endDate?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  product?: Product;
}

export interface ContractRenewal {
  id: string;
  contractId: string;
  originalContractId: string;
  renewalDate: string;
  newEndDate: string;
  value: number;
  currency: string;
  status: string; // pending, approved, active, rejected
  notes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContractAmendment {
  id: string;
  contractId: string;
  amendmentType: string; // price_change, term_change, scope_change, etc.
  description?: string;
  effectiveDate: string;
  status: string; // pending, approved, rejected
  changes?: any;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

// Quote Types
export interface Quote {
  id: string;
  quoteNumber: string;
  name: string;
  status: string; // draft, sent, approved, rejected, accepted, expired, cancelled
  validUntil: string;
  totalAmount: number;
  currency: string;
  discount?: number;
  tax?: number;
  finalAmount: number;
  terms?: string;
  notes?: string;
  accountId?: string;
  contactId?: string;
  dealId?: string;
  opportunityId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  account?: Account;
  contact?: Contact;
  lineItems?: QuoteLineItem[];
  versions?: QuoteVersion[];
}

export interface QuoteLineItem {
  id: string;
  quoteId: string;
  productId?: string;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  totalPrice: number;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  product?: Product;
}

export interface QuoteVersion {
  id: string;
  quoteId: string;
  version: number;
  changes?: any;
  createdById: string;
  companyId: string;
  createdAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

// Sales Process Types
export interface SalesProcess {
  id: string;
  name: string;
  description?: string;
  entityType?: string; // deal, opportunity, etc.
  isActive: boolean;
  isDefault: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  stages?: SalesProcessStage[];
}

export interface SalesProcessStage {
  id: string;
  processId: string;
  name: string;
  description?: string;
  order: number;
  probability?: number;
  isRequired?: boolean;
  exitCriteria?: any;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  process?: {
    id: string;
    name: string;
  };
}

// CRM Analytics Types
export interface CrmReport {
  id: string;
  name: string;
  type: string;
  description?: string;
  filters?: any;
  metrics?: any;
  data?: any;
  chartConfig?: any;
  isPublic: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface CrmDashboard {
  id: string;
  name: string;
  description?: string;
  layout?: any;
  isDefault: boolean;
  isPublic: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  widgets?: CrmDashboardWidget[];
}

export interface CrmDashboardWidget {
  id: string;
  dashboardId: string;
  type: string;
  title: string;
  config?: any;
  position?: any;
  size?: any;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  dashboard?: {
    id: string;
    name: string;
  };
}

// Social CRM Types
export interface SocialProfile {
  id: string;
  entityType: string; // lead, contact, account, etc.
  entityId: string;
  platform: string; // linkedin, twitter, facebook, etc.
  profileUrl: string;
  profileId?: string;
  username?: string;
  followers?: number;
  following?: number;
  posts?: number;
  isVerified?: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SocialInteraction {
  id: string;
  socialProfileId: string;
  type: string; // post, comment, like, share, etc.
  content?: string;
  url?: string;
  postedAt: string;
  engagement?: any;
  sentiment?: string; // positive, negative, neutral
  companyId: string;
  createdAt: string;
  updatedAt: string;
  socialProfile?: {
    id: string;
    platform: string;
    profileUrl: string;
  };
}

// Shipment Types
export interface Shipment {
  id: string;
  orderId: string;
  shipmentNumber: string;
  carrier?: string;
  trackingNumber?: string;
  status: string; // pending, shipped, in_transit, delivered, cancelled
  shippedDate?: string;
  deliveredDate?: string;
  shippingAddress?: string;
  notes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  order?: {
    id: string;
    orderNumber: string;
  };
  items?: ShipmentItem[];
  _count?: {
    items?: number;
  };
}

export interface ShipmentItem {
  id: string;
  shipmentId: string;
  lineItemId: string;
  quantity: number;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  lineItem?: {
    id: string;
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  };
}

// Price Book Types
export interface PriceBook {
  id: string;
  name: string;
  description?: string;
  currency: string;
  isActive: boolean;
  isStandard: boolean;
  validFrom?: string;
  validTo?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  entries?: PriceBookEntry[];
  _count?: {
    entries?: number;
    assignments?: number;
  };
}

export interface PriceBookEntry {
  id: string;
  priceBookId: string;
  productId: string;
  price: number;
  currency: string;
  isActive: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  product?: {
    id: string;
    name: string;
    price: number;
  };
}

export interface PriceBookAssignment {
  id: string;
  priceBookId: string;
  entityType: string; // account, contact, territory, etc.
  entityId: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

// Territory Types
export interface Territory {
  id: string;
  name: string;
  code?: string;
  description?: string;
  type: string; // geographic, industry, product, etc.
  parentId?: string;
  managerId?: string;
  isActive: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  parent?: {
    id: string;
    name: string;
  };
  children?: {
    id: string;
    name: string;
    code?: string;
  }[];
  _count?: {
    assignments?: number;
    forecastItems?: number;
    children?: number;
  };
}

export interface TerritoryAssignment {
  id: string;
  territoryId: string;
  entityType: string; // account, contact, lead, etc.
  entityId: string;
  assignedBy?: string;
  assignedAt: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

// Partner Types
export interface Partner {
  id: string;
  name: string;
  type?: string; // reseller, distributor, integrator, etc.
  tier?: string; // bronze, silver, gold, platinum
  status: string; // active, inactive, suspended
  accountId?: string;
  partnerProgramId?: string;
  commissionRate?: number;
  startDate: string;
  endDate?: string;
  notes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  account?: {
    id: string;
    name: string;
  };
  program?: {
    id: string;
    name: string;
  };
  _count?: {
    deals?: number;
    referrals?: number;
  };
}

export interface PartnerProgram {
  id: string;
  name: string;
  description?: string;
  type: string;
  commissionStructure?: any;
  requirements?: any;
  isActive: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    partners?: number;
  };
}

export interface PartnerReferral {
  id: string;
  partnerId: string;
  dealId?: string;
  leadId?: string;
  contactId?: string;
  accountId?: string;
  referralType: string; // lead, deal, contact
  status: string; // pending, qualified, converted, rejected
  commissionAmount?: number;
  commission?: number; // Backend uses 'commission' field
  currency?: string;
  commissionPaid?: boolean;
  notes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  partner?: Partner;
  deal?: Deal;
  lead?: Lead;
  contact?: Contact;
  account?: Account;
}

// Lead Scoring & Routing Types
export interface LeadScoringRule {
  id: string;
  name: string;
  description?: string;
  criteria: any; // JSON criteria
  isActive: boolean;
  priority: number;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface LeadRoutingRule {
  id: string;
  name: string;
  description?: string;
  criteria: any; // JSON criteria
  routingType: string; // round_robin, assign_to_user, assign_to_territory
  assignToId?: string;
  territoryId?: string;
  isActive: boolean;
  priority: number;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  assignTo?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  territory?: {
    id: string;
    name: string;
  };
}

// Account & Contact Relationships Types
export interface AccountRelationship {
  id: string;
  accountId: string;
  relatedAccountId: string;
  relationshipType: string; // parent, subsidiary, partner, competitor, etc.
  description?: string;
  isActive: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  account?: {
    id: string;
    name: string;
  };
  relatedAccount?: {
    id: string;
    name: string;
  };
}

export interface ContactRelationship {
  id: string;
  contactId: string;
  relatedContactId: string;
  relationshipType: string; // colleague, manager, direct_report, peer, etc.
  description?: string;
  isActive: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  contact?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  relatedContact?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Recruitment Types
export interface JobRequisition {
  id: string;
  title: string;
  departmentId?: string;
  designationId?: string;
  jobProfileId?: string;
  positionId?: string;
  description?: string;
  requirements?: string;
  responsibilities?: string;
  location?: string;
  employmentType?: string;
  salaryRangeMin?: number;
  salaryRangeMax?: number;
  currency?: string;
  status: string; // draft, approved, open, closed, cancelled
  priority?: string; // low, normal, high, urgent
  numberOfOpenings?: number;
  filledPositions?: number;
  hiringManagerId?: string;
  recruiterId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  department?: {
    id: string;
    name: string;
  };
  designation?: {
    id: string;
    name: string;
  };
  _count?: {
    postings?: number;
    applications?: number;
  };
}

export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  mobile?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  coverLetterUrl?: string;
  source?: string;
  status?: string; // new, contacted, screening, interview, offer, hired, rejected
  rating?: number;
  notes?: string;
  tags?: any;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    applications?: number;
    interviews?: number;
    offers?: number;
  };
}

export interface Application {
  id: string;
  requisitionId: string;
  postingId?: string;
  candidateId: string;
  status?: string; // applied, screening, interview, offer, hired, rejected
  stage?: string;
  source?: string;
  resumeUrl?: string;
  coverLetterUrl?: string;
  notes?: string;
  rating?: number;
  appliedDate?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  candidate?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  requisition?: {
    id: string;
    title: string;
  };
  posting?: {
    id: string;
    title: string;
  };
  _count?: {
    interviews?: number;
  };
}

// Onboarding Types
export interface OnboardingPlan {
  id: string;
  name: string;
  description?: string;
  departmentId?: string;
  designationId?: string;
  isDefault?: boolean;
  isActive: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  department?: {
    id: string;
    name: string;
  };
  designation?: {
    id: string;
    name: string;
  };
  _count?: {
    tasks?: number;
    instances?: number;
  };
}

export interface OnboardingTask {
  id: string;
  planId: string;
  title: string;
  description?: string;
  type?: string; // document, training, meeting, form, etc.
  dueDays?: number; // Days from start date
  isRequired?: boolean;
  order?: number;
  assignedToId?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingInstance {
  id: string;
  employeeId: string;
  planId: string;
  startDate: string;
  endDate?: string;
  status: string; // pending, in_progress, completed, cancelled
  progress: number; // 0-100
  buddyId?: string;
  managerId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  plan?: {
    id: string;
    name: string;
  };
  _count?: {
    tasks?: number;
  };
}

export interface OnboardingTaskInstance {
  id: string;
  instanceId: string;
  taskId: string;
  status: string; // pending, in_progress, completed, skipped
  completedAt?: string;
  notes?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  task?: OnboardingTask;
}

// Offboarding Types
export interface OffboardingPlan {
  id: string;
  name: string;
  description?: string;
  isDefault?: boolean;
  isActive: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    tasks?: number;
    instances?: number;
  };
}

export interface OffboardingTask {
  id: string;
  planId: string;
  title: string;
  description?: string;
  type?: string; // task, form, exit_interview, asset_return, access_revocation, etc.
  assigneeType?: string; // employee, manager, hr, it, finance, etc.
  assigneeId?: string;
  dueDays?: number; // Days from end date
  isRequired?: boolean;
  order?: number;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OffboardingInstance {
  id: string;
  employeeId: string;
  planId: string;
  startDate: string;
  endDate: string;
  lastWorkingDate: string;
  reason?: string; // resignation, termination, retirement, etc.
  status: string; // not_started, in_progress, completed
  progress: number; // 0-100
  exitInterviewCompleted?: boolean;
  exitInterviewNotes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  plan?: {
    id: string;
    name: string;
  };
  _count?: {
    tasks?: number;
  };
}

export interface OffboardingTaskInstance {
  id: string;
  instanceId: string;
  taskId: string;
  status: string; // pending, in_progress, completed, skipped
  completedAt?: string;
  notes?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  task?: OffboardingTask;
}

// Performance & Goals Types
export interface PerformanceCycle {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: string; // draft, active, completed, cancelled
  type?: string; // annual, semi_annual, quarterly, monthly
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    reviews?: number;
    goals?: number;
  };
}

export interface PerformanceReview {
  id: string;
  cycleId: string;
  employeeId: string;
  reviewerId?: string;
  status: string; // draft, in_progress, completed, cancelled
  startDate: string;
  endDate?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  reviewer?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  cycle?: {
    id: string;
    name: string;
  };
  _count?: {
    competencies?: number;
    goals?: number;
  };
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  type?: string; // individual, team, company
  category?: string;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  startDate: string;
  endDate: string;
  status: string; // not_started, in_progress, completed, cancelled
  progress: number; // 0-100
  priority?: string; // low, medium, high
  isPublic?: boolean;
  employeeId?: string;
  cycleId?: string;
  reviewId?: string;
  parentGoalId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  cycle?: {
    id: string;
    name: string;
  };
  parentGoal?: {
    id: string;
    title: string;
  };
  _count?: {
    updates?: number;
    checkIns?: number;
    childGoals?: number;
  };
}

// Learning Management Types
export interface Course {
  id: string;
  title: string;
  description?: string;
  category?: string;
  level?: string; // beginner, intermediate, advanced
  duration?: number; // in minutes
  language?: string;
  thumbnailUrl?: string;
  isPublished?: boolean;
  isMandatory?: boolean;
  passingScore?: number;
  maxAttempts?: number;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    modules?: number;
    enrollments?: number;
    certificates?: number;
  };
}

export interface Enrollment {
  id: string;
  courseId: string;
  employeeId: string;
  status: string; // enrolled, in_progress, completed, failed, dropped
  progress: number; // 0-100
  attempts: number;
  enrolledAt: string;
  startedAt?: string;
  completedAt?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  course?: {
    id: string;
    title: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Succession & Development Types
export interface SuccessionPlan {
  id: string;
  name: string;
  description?: string;
  positionId?: string;
  employeeId?: string;
  status: string; // draft, active, completed, cancelled
  priority?: string; // low, medium, high
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  position?: {
    id: string;
    title: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    candidates?: number;
    developmentPlans?: number;
  };
}

export interface DevelopmentPlan {
  id: string;
  employeeId: string;
  title: string;
  description?: string;
  type?: string; // career, skill, leadership
  startDate: string;
  endDate: string;
  status: string; // draft, active, completed, cancelled
  progress: number; // 0-100
  successionPlanId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  successionPlan?: {
    id: string;
    name: string;
  };
  _count?: {
    activities?: number;
    milestones?: number;
  };
}

// Compensation Types
export interface CompensationPlan {
  id: string;
  name: string;
  description?: string;
  type?: string; // variable_pay, bonus, commission, stock_options
  status: string; // draft, active, completed, cancelled
  startDate: string;
  endDate: string;
  eligibilityCriteria?: any;
  calculationMethod?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    components?: number;
    allocations?: number;
  };
}

export interface CompensationAllocation {
  id: string;
  planId: string;
  componentId?: string;
  employeeId: string;
  amount: number;
  currency?: string;
  percentage?: number;
  status: string; // pending, approved, paid, cancelled
  notes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  plan?: {
    id: string;
    name: string;
  };
  component?: {
    id: string;
    name: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Time Tracking Types
export interface TimeTracking {
  id: string;
  employeeId: string;
  projectId?: string;
  taskId?: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration?: number; // Duration in minutes
  breakDuration: number;
  description?: string;
  billable: boolean;
  approved: boolean;
  approvedBy?: string;
  approvedAt?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface Shift {
  id: string;
  name: string;
  code?: string;
  startTime: string;
  endTime: string;
  breakDuration: number;
  isNightShift: boolean;
  isFlexible: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    rosters?: number;
  };
}

export interface Roster {
  id: string;
  name: string;
  periodStart: string;
  periodEnd: string;
  status: string; // draft, published, active, closed
  departmentId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  department?: {
    id: string;
    name: string;
  };
  _count?: {
    shifts?: number;
  };
}

// Organizational Management Types
export interface Position {
  id: string;
  code: string;
  title: string;
  jobProfileId?: string;
  departmentId?: string;
  costCenterId?: string;
  reportsToId?: string;
  employeeId?: string;
  status: string; // vacant, filled, on_hold
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  jobProfile?: {
    id: string;
    title: string;
  };
  department?: {
    id: string;
    name: string;
  };
  costCenter?: {
    id: string;
    name: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  reportsTo?: {
    id: string;
    title: string;
  };
}

export interface JobProfile {
  id: string;
  code: string;
  title: string;
  description?: string;
  requirements?: string;
  responsibilities?: string;
  qualifications?: string;
  experienceLevel?: string; // entry, mid, senior, executive
  salaryRangeMin?: number;
  salaryRangeMax?: number;
  currency: string;
  isActive: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    positions?: number;
    requisitions?: number;
  };
}

export interface CostCenter {
  id: string;
  code: string;
  name: string;
  description?: string;
  parentId?: string;
  managerId?: string;
  isActive: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  parent?: {
    id: string;
    name: string;
    code: string;
  };
  _count?: {
    children?: number;
    positions?: number;
  };
}

export interface OrganizationalUnit {
  id: string;
  code: string;
  name: string;
  type: string; // department, division, business_unit, region, etc.
  parentId?: string;
  managerId?: string;
  description?: string;
  isActive: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  parent?: {
    id: string;
    name: string;
    code: string;
  };
  _count?: {
    children?: number;
  };
}

export interface RosterShift {
  id: string;
  rosterId: string;
  shiftId: string;
  employeeId: string;
  date: string;
  status: string; // scheduled, confirmed, swapped, cancelled
  swappedWith?: string;
  notes?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  roster?: {
    id: string;
    name: string;
  };
  shift?: {
    id: string;
    name: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Workforce Planning Types
export interface WorkforcePlan {
  id: string;
  name: string;
  description?: string;
  type: string; // strategic, headcount, budget, scenario
  startDate: string;
  endDate: string;
  status: string; // draft, active, approved, closed
  scenario?: string; // base_case, optimistic, pessimistic
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    positions?: number;
    budgets?: number;
  };
}

export interface WorkforcePlanPosition {
  id: string;
  planId: string;
  positionId?: string;
  jobProfileId?: string;
  departmentId?: string;
  currentHeadcount: number;
  plannedHeadcount: number;
  gap: number;
  quarter?: number;
  year: number;
  reason?: string;
  priority: string; // low, medium, high
  companyId: string;
  createdAt: string;
  updatedAt: string;
  plan?: {
    id: string;
    name: string;
  };
  position?: {
    id: string;
    title: string;
  };
  jobProfile?: {
    id: string;
    title: string;
  };
  department?: {
    id: string;
    name: string;
  };
}

export interface WorkforceBudget {
  id: string;
  planId: string;
  category: string; // salary, benefits, training, recruitment, etc.
  amount: number;
  currency: string;
  quarter?: number;
  year: number;
  notes?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  plan?: {
    id: string;
    name: string;
  };
}

// People Analytics Types
export interface PeopleAnalyticsReport {
  id: string;
  name: string;
  type: string; // turnover, retention, diversity, engagement, performance, etc.
  description?: string;
  filters?: any;
  metrics?: any;
  data?: any;
  chartConfig?: any;
  isPublic: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Contingent Workforce Types
export interface ContingentWorker {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  workerType: string; // contractor, consultant, freelancer, temp
  companyName?: string;
  startDate: string;
  endDate?: string;
  status: string; // active, completed, terminated
  hourlyRate?: number;
  currency: string;
  departmentId?: string;
  designationId?: string;
  projectId?: string;
  notes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  department?: {
    id: string;
    name: string;
  };
  designation?: {
    id: string;
    name: string;
  };
  _count?: {
    timesheets?: number;
    payments?: number;
  };
}

export interface ContingentTimesheet {
  id: string;
  workerId: string;
  weekStartDate: string;
  weekEndDate: string;
  totalHours: number;
  status: string; // draft, submitted, approved, rejected, paid
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  notes?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  worker?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  entries?: ContingentTimesheetEntry[];
}

export interface ContingentTimesheetEntry {
  id: string;
  timesheetId: string;
  date: string;
  hours: number;
  projectId?: string;
  task?: string;
  companyId: string;
  createdAt: string;
}

// Employee Journey Types
export interface EmployeeJourney {
  id: string;
  name: string;
  description?: string;
  trigger: string; // manual, hire, promotion, transfer, etc.
  isActive: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  steps?: EmployeeJourneyStep[];
  _count?: {
    instances?: number;
  };
}

export interface EmployeeJourneyStep {
  id: string;
  journeyId: string;
  title: string;
  description?: string;
  type: string; // task, form, notification, approval, etc.
  order: number;
  dueDays?: number;
  isRequired: boolean;
  assigneeType?: string;
  action?: string;
  config?: any;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeJourneyInstance {
  id: string;
  journeyId: string;
  employeeId: string;
  status: string; // not_started, in_progress, completed, cancelled
  progress: number; // 0-100
  startedAt: string;
  completedAt?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  journey?: {
    id: string;
    name: string;
  };
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Knowledge Base Types
export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags?: string[];
  views: number;
  helpful: number;
  notHelpful: number;
  isPublished: boolean;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Service Center Types
export interface ServiceRequest {
  id: string;
  ticketNumber: string;
  title: string;
  description?: string;
  category: string; // hr, it, finance, facilities, payroll, etc.
  priority: string; // low, medium, high, urgent
  status: string; // open, assigned, in_progress, resolved, closed, cancelled
  employeeId?: string;
  userId?: string;
  assignedToId?: string;
  resolvedAt?: string;
  closedAt?: string;
  resolution?: string;
  rating?: number; // 1-5 star rating
  feedback?: string;
  attachments?: any;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  assignedTo?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    comments?: number;
    history?: number;
  };
}

// Travel Management Types
export interface TravelRequest {
  id: string;
  employeeId: string;
  purpose: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelType: string; // domestic, international
  status: string; // pending, approved, rejected, cancelled, completed
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  estimatedCost?: number;
  currency: string;
  notes?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    expenses?: number;
    advances?: number;
  };
}

export interface TravelExpense {
  id: string;
  requestId: string;
  category: string; // flight, hotel, meals, transport, other
  description: string;
  amount: number;
  currency: string;
  receiptUrl?: string;
  date: string;
  status: string; // pending, approved, rejected, paid
  approvedBy?: string;
  approvedAt?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  request?: {
    id: string;
    purpose: string;
    destination: string;
  };
}

export interface TravelAdvance {
  id: string;
  requestId: string;
  amount: number;
  currency: string;
  status: string; // pending, approved, paid, settled
  approvedBy?: string;
  approvedAt?: string;
  paidAt?: string;
  settledAt?: string;
  notes?: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  request?: {
    id: string;
    purpose: string;
    destination: string;
  };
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

// Dashboard Types
export interface Dashboard {
  id: string;
  name: string;
  description?: string;
  companyId?: string;
  isDefault: boolean;
  isTemplate?: boolean;
  layout?: any;
  createdAt: string;
  updatedAt: string;
  widgets?: DashboardWidget[];
}

export interface DashboardWidget {
  id: string;
  dashboardId: string;
  userId?: string;
  type: 'chart' | 'table' | 'metric' | 'list' | 'kpi' | 'activity';
  title: string;
  config: any;
  position?: { x: number; y: number; w: number; h: number };
  size?: { width: number; height: number };
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

// Webhook Event Types
export interface WebhookEvent {
  type: string;
  entity: string;
  entityId: string;
  companyId: string;
  userId?: string;
  data: any;
  timestamp: string;
}

