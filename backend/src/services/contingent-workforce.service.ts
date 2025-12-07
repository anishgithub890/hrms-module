import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class ContingentWorkforceService {
  // ==================== CONTINGENT WORKERS ====================
  async createContingentWorker(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    workerType?: string;
    companyName?: string;
    startDate: Date;
    endDate?: Date;
    status?: string;
    hourlyRate?: number;
    currency?: string;
    departmentId?: string;
    designationId?: string;
    projectId?: string;
    notes?: string;
    companyId: string;
    createdById: string;
  }) {
    const worker = await prisma.contingentWorker.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        workerType: data.workerType || 'contractor',
        companyName: data.companyName,
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status || 'active',
        hourlyRate: data.hourlyRate,
        currency: data.currency || 'AED',
        departmentId: data.departmentId,
        designationId: data.designationId,
        projectId: data.projectId,
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
        _count: { select: { timesheets: true, payments: true } },
      },
    });

    WebhookService.emit('contingent_worker.created' as any, 'contingent_worker', worker.id, data.companyId, worker);
    return worker;
  }

  async getContingentWorkers(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.workerType) where.workerType = filters.workerType;
    if (filters.departmentId) where.departmentId = filters.departmentId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [workers, total] = await Promise.all([
      prisma.contingentWorker.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          department: { select: { id: true, name: true } },
          designation: { select: { id: true, name: true } },
          _count: { select: { timesheets: true, payments: true } },
        },
      }),
      prisma.contingentWorker.count({ where }),
    ]);

    return { workers, total };
  }

  async getContingentWorkerById(id: string, companyId: string) {
    const worker = await prisma.contingentWorker.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
        timesheets: {
          take: 10,
          orderBy: { weekStartDate: 'desc' },
        },
        payments: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!worker) throw new AppError('Contingent worker not found', 404);
    return worker;
  }

  async updateContingentWorker(id: string, companyId: string, data: any) {
    await this.getContingentWorkerById(id, companyId);
    const updated = await prisma.contingentWorker.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('contingent_worker.updated' as any, 'contingent_worker', id, companyId, updated);
    return updated;
  }

  async deleteContingentWorker(id: string, companyId: string) {
    const worker = await this.getContingentWorkerById(id, companyId);
    await prisma.contingentWorker.delete({ where: { id } });
    WebhookService.emit('contingent_worker.deleted' as any, 'contingent_worker', id, companyId, { id, firstName: worker.firstName, lastName: worker.lastName });
    return { message: 'Contingent worker deleted successfully' };
  }

  // ==================== CONTINGENT TIMESHEETS ====================
  async createContingentTimesheet(data: {
    workerId: string;
    weekStartDate: Date;
    weekEndDate: Date;
    totalHours: number;
    status?: string;
    notes?: string;
    companyId: string;
  }) {
    // Check if timesheet already exists for this week
    const existing = await prisma.contingentTimesheet.findUnique({
      where: {
        workerId_weekStartDate: {
          workerId: data.workerId,
          weekStartDate: data.weekStartDate,
        },
      },
    });
    if (existing) throw new AppError('Timesheet already exists for this week', 400);

    const timesheet = await prisma.contingentTimesheet.create({
      data: {
        workerId: data.workerId,
        weekStartDate: data.weekStartDate,
        weekEndDate: data.weekEndDate,
        totalHours: data.totalHours,
        status: data.status || 'draft',
        notes: data.notes,
        companyId: data.companyId,
      },
      include: {
        worker: { select: { id: true, firstName: true, lastName: true, email: true } },
        entries: { orderBy: { date: 'asc' } },
      },
    });

    WebhookService.emit('contingent_timesheet.created' as any, 'contingent_timesheet', timesheet.id, data.companyId, timesheet);
    return timesheet;
  }

  async getContingentTimesheets(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.workerId) where.workerId = filters.workerId;
    if (filters.status) where.status = filters.status;
    if (filters.weekStartDateFrom) where.weekStartDate = { ...where.weekStartDate, gte: new Date(filters.weekStartDateFrom) };
    if (filters.weekStartDateTo) where.weekStartDate = { ...where.weekStartDate, lte: new Date(filters.weekStartDateTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { weekStartDate: 'desc' };

    const [timesheets, total] = await Promise.all([
      prisma.contingentTimesheet.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          worker: { select: { id: true, firstName: true, lastName: true, email: true } },
          entries: { take: 7 },
        },
      }),
      prisma.contingentTimesheet.count({ where }),
    ]);

    return { timesheets, total };
  }

  async getContingentTimesheetById(id: string, companyId: string) {
    const timesheet = await prisma.contingentTimesheet.findFirst({
      where: { id, companyId },
      include: {
        worker: { select: { id: true, firstName: true, lastName: true, email: true } },
        entries: { orderBy: { date: 'asc' } },
      },
    });

    if (!timesheet) throw new AppError('Contingent timesheet not found', 404);
    return timesheet;
  }

  async updateContingentTimesheet(id: string, companyId: string, data: any) {
    await this.getContingentTimesheetById(id, companyId);
    
    // Update status timestamps
    if (data.status === 'submitted' && !data.submittedAt) {
      data.submittedAt = new Date();
    }
    if (data.status === 'approved' && !data.approvedAt) {
      data.approvedAt = new Date();
    }

    const updated = await prisma.contingentTimesheet.update({
      where: { id },
      data,
      include: {
        worker: { select: { id: true, firstName: true, lastName: true, email: true } },
        entries: { orderBy: { date: 'asc' } },
      },
    });
    WebhookService.emit('contingent_timesheet.updated' as any, 'contingent_timesheet', id, companyId, updated);
    return updated;
  }

  async deleteContingentTimesheet(id: string, companyId: string) {
    await this.getContingentTimesheetById(id, companyId);
    await prisma.contingentTimesheet.delete({ where: { id } });
    WebhookService.emit('contingent_timesheet.deleted' as any, 'contingent_timesheet', id, companyId, { id });
    return { message: 'Contingent timesheet deleted successfully' };
  }

  // ==================== CONTINGENT TIMESHEET ENTRIES ====================
  async addContingentTimesheetEntry(data: {
    timesheetId: string;
    date: Date;
    hours: number;
    projectId?: string;
    task?: string;
    companyId: string;
  }) {
    const timesheet = await prisma.contingentTimesheet.findFirst({
      where: { id: data.timesheetId, companyId: data.companyId },
    });
    if (!timesheet) throw new AppError('Contingent timesheet not found', 404);

    const entry = await prisma.contingentTimesheetEntry.create({
      data: {
        timesheetId: data.timesheetId,
        date: data.date,
        hours: data.hours,
        projectId: data.projectId,
        task: data.task,
        companyId: data.companyId,
      },
      include: {
        timesheet: { select: { id: true, weekStartDate: true, weekEndDate: true } },
      },
    });

    // Update timesheet total hours
    const allEntries = await prisma.contingentTimesheetEntry.findMany({
      where: { timesheetId: data.timesheetId },
    });
    const totalHours = allEntries.reduce((sum, e) => sum + Number(e.hours), 0);
    await prisma.contingentTimesheet.update({
      where: { id: data.timesheetId },
      data: { totalHours },
    });

    WebhookService.emit('contingent_timesheet_entry.created' as any, 'contingent_timesheet_entry', entry.id, data.companyId, entry);
    return entry;
  }

  async getContingentTimesheetEntries(timesheetId: string, companyId: string) {
    const timesheet = await prisma.contingentTimesheet.findFirst({
      where: { id: timesheetId, companyId },
    });
    if (!timesheet) throw new AppError('Contingent timesheet not found', 404);

    const entries = await prisma.contingentTimesheetEntry.findMany({
      where: { timesheetId, companyId },
      orderBy: { date: 'asc' },
    });

    return entries;
  }

  async updateContingentTimesheetEntry(id: string, companyId: string, data: any) {
    const entry = await prisma.contingentTimesheetEntry.findFirst({
      where: { id, companyId },
    });
    if (!entry) throw new AppError('Contingent timesheet entry not found', 404);

    const updated = await prisma.contingentTimesheetEntry.update({
      where: { id },
      data,
    });

    // Update timesheet total hours
    const allEntries = await prisma.contingentTimesheetEntry.findMany({
      where: { timesheetId: entry.timesheetId },
    });
    const totalHours = allEntries.reduce((sum, e) => sum + Number(e.hours), 0);
    await prisma.contingentTimesheet.update({
      where: { id: entry.timesheetId },
      data: { totalHours },
    });

    WebhookService.emit('contingent_timesheet_entry.updated' as any, 'contingent_timesheet_entry', id, companyId, updated);
    return updated;
  }

  async deleteContingentTimesheetEntry(id: string, companyId: string) {
    const entry = await prisma.contingentTimesheetEntry.findFirst({
      where: { id, companyId },
    });
    if (!entry) throw new AppError('Contingent timesheet entry not found', 404);

    const timesheetId = entry.timesheetId;
    await prisma.contingentTimesheetEntry.delete({ where: { id } });

    // Update timesheet total hours
    const allEntries = await prisma.contingentTimesheetEntry.findMany({
      where: { timesheetId },
    });
    const totalHours = allEntries.reduce((sum, e) => sum + Number(e.hours), 0);
    await prisma.contingentTimesheet.update({
      where: { id: timesheetId },
      data: { totalHours },
    });

    WebhookService.emit('contingent_timesheet_entry.deleted' as any, 'contingent_timesheet_entry', id, companyId, { id });
    return { message: 'Contingent timesheet entry deleted successfully' };
  }

  // ==================== CONTINGENT PAYMENTS ====================
  async createContingentPayment(data: {
    workerId: string;
    timesheetId?: string;
    amount: number;
    currency?: string;
    periodStart: Date;
    periodEnd: Date;
    status?: string;
    paymentMethod?: string;
    transactionId?: string;
    notes?: string;
    companyId: string;
    createdById: string;
  }) {
    const payment = await prisma.contingentPayment.create({
      data: {
        workerId: data.workerId,
        timesheetId: data.timesheetId,
        amount: data.amount,
        currency: data.currency || 'AED',
        periodStart: data.periodStart,
        periodEnd: data.periodEnd,
        status: data.status || 'pending',
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId,
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        worker: { select: { id: true, firstName: true, lastName: true, email: true } },
        timesheet: { select: { id: true, weekStartDate: true, weekEndDate: true } },
      },
    });

    WebhookService.emit('contingent_payment.created' as any, 'contingent_payment', payment.id, data.companyId, payment);
    return payment;
  }

  async getContingentPayments(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.workerId) where.workerId = filters.workerId;
    if (filters.status) where.status = filters.status;
    if (filters.periodStartFrom) where.periodStart = { ...where.periodStart, gte: new Date(filters.periodStartFrom) };
    if (filters.periodStartTo) where.periodStart = { ...where.periodStart, lte: new Date(filters.periodStartTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [payments, total] = await Promise.all([
      prisma.contingentPayment.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          worker: { select: { id: true, firstName: true, lastName: true, email: true } },
          timesheet: { select: { id: true, weekStartDate: true, weekEndDate: true } },
        },
      }),
      prisma.contingentPayment.count({ where }),
    ]);

    return { payments, total };
  }

  async getContingentPaymentById(id: string, companyId: string) {
    const payment = await prisma.contingentPayment.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        worker: { select: { id: true, firstName: true, lastName: true, email: true } },
        timesheet: { select: { id: true, weekStartDate: true, weekEndDate: true } },
      },
    });

    if (!payment) throw new AppError('Contingent payment not found', 404);
    return payment;
  }

  async updateContingentPayment(id: string, companyId: string, data: any) {
    await this.getContingentPaymentById(id, companyId);
    
    // Update status timestamps
    if (data.status === 'processed' && !data.processedAt) {
      data.processedAt = new Date();
    }
    if (data.status === 'paid' && !data.paidAt) {
      data.paidAt = new Date();
    }

    const updated = await prisma.contingentPayment.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        worker: { select: { id: true, firstName: true, lastName: true, email: true } },
        timesheet: { select: { id: true, weekStartDate: true, weekEndDate: true } },
      },
    });
    WebhookService.emit('contingent_payment.updated' as any, 'contingent_payment', id, companyId, updated);
    return updated;
  }

  async deleteContingentPayment(id: string, companyId: string) {
    await this.getContingentPaymentById(id, companyId);
    await prisma.contingentPayment.delete({ where: { id } });
    WebhookService.emit('contingent_payment.deleted' as any, 'contingent_payment', id, companyId, { id });
    return { message: 'Contingent payment deleted successfully' };
  }
}

