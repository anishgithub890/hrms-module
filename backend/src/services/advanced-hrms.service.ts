import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class AdvancedHRMSService {
  // ==================== RECRUITMENT MANAGEMENT ====================
  async createJobRequisition(data: {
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
    status?: string;
    priority?: string;
    numberOfOpenings?: number;
    hiringManagerId?: string;
    recruiterId?: string;
    companyId: string;
    createdById: string;
  }) {
    const requisition = await prisma.jobRequisition.create({
      data: {
        title: data.title,
        departmentId: data.departmentId,
        designationId: data.designationId,
        jobProfileId: data.jobProfileId,
        positionId: data.positionId,
        description: data.description,
        requirements: data.requirements,
        responsibilities: data.responsibilities,
        location: data.location,
        employmentType: data.employmentType,
        salaryRangeMin: data.salaryRangeMin,
        salaryRangeMax: data.salaryRangeMax,
        currency: data.currency || 'AED',
        status: data.status || 'draft',
        priority: data.priority || 'normal',
        numberOfOpenings: data.numberOfOpenings || 1,
        filledPositions: 0,
        hiringManagerId: data.hiringManagerId,
        recruiterId: data.recruiterId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
        jobProfile: { select: { id: true, title: true } },
        position: { select: { id: true, title: true } },
        _count: { select: { postings: true, applications: true } },
      },
    });

    WebhookService.emit('job_requisition.created', 'job_requisition', requisition.id, data.companyId, requisition);
    return requisition;
  }

  async getJobRequisitions(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.designationId) where.designationId = filters.designationId;
    if (filters.hiringManagerId) where.hiringManagerId = filters.hiringManagerId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [requisitions, total] = await Promise.all([
      prisma.jobRequisition.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          department: { select: { id: true, name: true } },
          designation: { select: { id: true, name: true } },
          _count: { select: { postings: true, applications: true } },
        },
      }),
      prisma.jobRequisition.count({ where }),
    ]);

    return { requisitions, total };
  }

  async getJobRequisitionById(id: string, companyId: string) {
    const requisition = await prisma.jobRequisition.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
        jobProfile: { select: { id: true, title: true } },
        position: { select: { id: true, title: true } },
        postings: {
          include: {
            requisition: { select: { id: true, title: true } },
          },
        },
        applications: {
          take: 10,
          orderBy: { appliedDate: 'desc' },
          include: {
            candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        _count: { select: { postings: true, applications: true } },
      },
    });

    if (!requisition) throw new AppError('Job requisition not found', 404);
    return requisition;
  }

  async updateJobRequisition(id: string, companyId: string, data: any) {
    await this.getJobRequisitionById(id, companyId);
    const updated = await prisma.jobRequisition.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('job_requisition.updated', 'job_requisition', id, companyId, updated);
    return updated;
  }

  async deleteJobRequisition(id: string, companyId: string) {
    const requisition = await this.getJobRequisitionById(id, companyId);
    await prisma.jobRequisition.delete({ where: { id } });
    WebhookService.emit('job_requisition.deleted', 'job_requisition', id, companyId, { id, title: requisition.title });
    return { message: 'Job requisition deleted successfully' };
  }

  async createCandidate(data: {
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
    status?: string;
    rating?: number;
    notes?: string;
    tags?: any;
    companyId: string;
    createdById: string;
  }) {
    const candidate = await prisma.candidate.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        mobile: data.mobile,
        address: data.address,
        city: data.city,
        state: data.state,
        country: data.country,
        zipCode: data.zipCode,
        linkedinUrl: data.linkedinUrl,
        portfolioUrl: data.portfolioUrl,
        resumeUrl: data.resumeUrl,
        coverLetterUrl: data.coverLetterUrl,
        source: data.source,
        status: data.status || 'new',
        rating: data.rating,
        notes: data.notes,
        tags: data.tags,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { applications: true, interviews: true, offers: true } },
      },
    });

    WebhookService.emit('candidate.created', 'candidate', candidate.id, data.companyId, candidate);
    return candidate;
  }

  async getCandidates(companyId: string, pagination: PaginationParams, filters: any = {}) {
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
    if (filters.source) where.source = filters.source;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [candidates, total] = await Promise.all([
      prisma.candidate.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { applications: true, interviews: true, offers: true } },
        },
      }),
      prisma.candidate.count({ where }),
    ]);

    return { candidates, total };
  }

  async getCandidateById(id: string, companyId: string) {
    const candidate = await prisma.candidate.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { applications: true, interviews: true, offers: true } },
      },
    });
    if (!candidate) throw new AppError('Candidate not found', 404);
    return candidate;
  }

  async updateCandidate(id: string, companyId: string, data: any) {
    await this.getCandidateById(id, companyId); // Verify candidate exists
    const updated = await prisma.candidate.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        mobile: data.mobile,
        address: data.address,
        city: data.city,
        state: data.state,
        country: data.country,
        zipCode: data.zipCode,
        linkedinUrl: data.linkedinUrl,
        portfolioUrl: data.portfolioUrl,
        resumeUrl: data.resumeUrl,
        coverLetterUrl: data.coverLetterUrl,
        source: data.source,
        status: data.status,
        rating: data.rating,
        notes: data.notes,
        tags: data.tags,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { applications: true, interviews: true, offers: true } },
      },
    });
    WebhookService.emit('candidate.updated', 'candidate', id, companyId, updated);
    return updated;
  }

  async deleteCandidate(id: string, companyId: string) {
    await this.getCandidateById(id, companyId); // Verify candidate exists
    await prisma.candidate.delete({ where: { id } });
    WebhookService.emit('candidate.deleted', 'candidate', id, companyId, { id });
    return { message: 'Candidate deleted successfully' };
  }

  async createApplication(data: {
    requisitionId: string;
    postingId?: string;
    candidateId: string;
    status?: string;
    stage?: string;
    source?: string;
    resumeUrl?: string;
    coverLetterUrl?: string;
    notes?: string;
    rating?: number;
    companyId: string;
  }) {
    const application = await prisma.application.create({
      data: {
        requisitionId: data.requisitionId,
        postingId: data.postingId,
        candidateId: data.candidateId,
        status: data.status || 'applied',
        stage: data.stage,
        source: data.source,
        resumeUrl: data.resumeUrl,
        coverLetterUrl: data.coverLetterUrl,
        notes: data.notes,
        rating: data.rating,
        companyId: data.companyId,
      },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
        requisition: { select: { id: true, title: true } },
        posting: { select: { id: true, title: true } },
        _count: { select: { interviews: true } },
      },
    });

    WebhookService.emit('application.created', 'application', application.id, data.companyId, application);
    return application;
  }

  async getApplications(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.requisitionId) where.requisitionId = filters.requisitionId;
    if (filters.candidateId) where.candidateId = filters.candidateId;
    if (filters.status) where.status = filters.status;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { appliedDate: 'desc' };

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
          requisition: { select: { id: true, title: true } },
          posting: { select: { id: true, title: true } },
          _count: { select: { interviews: true } },
        },
      }),
      prisma.application.count({ where }),
    ]);

    return { applications, total };
  }

  async getApplicationById(id: string, companyId: string) {
    const application = await prisma.application.findFirst({
      where: { id, companyId },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
        requisition: { select: { id: true, title: true } },
        posting: { select: { id: true, title: true } },
        _count: { select: { interviews: true } },
      },
    });
    if (!application) throw new AppError('Application not found', 404);
    return application;
  }

  async updateApplication(id: string, companyId: string, data: any) {
    await this.getApplicationById(id, companyId); // Verify application exists
    const updated = await prisma.application.update({
      where: { id },
      data: {
        requisitionId: data.requisitionId,
        postingId: data.postingId,
        candidateId: data.candidateId,
        status: data.status,
        stage: data.stage,
        source: data.source,
        resumeUrl: data.resumeUrl,
        coverLetterUrl: data.coverLetterUrl,
        notes: data.notes,
        rating: data.rating,
        appliedDate: data.appliedDate ? new Date(data.appliedDate) : undefined,
      },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
        requisition: { select: { id: true, title: true } },
        posting: { select: { id: true, title: true } },
        _count: { select: { interviews: true } },
      },
    });
    WebhookService.emit('application.updated', 'application', id, companyId, updated);
    return updated;
  }

  async deleteApplication(id: string, companyId: string) {
    await this.getApplicationById(id, companyId); // Verify application exists
    await prisma.application.delete({ where: { id } });
    WebhookService.emit('application.deleted', 'application', id, companyId, { id });
    return { message: 'Application deleted successfully' };
  }

  // ==================== ONBOARDING & OFFBOARDING ====================
  async createOnboardingPlan(data: {
    name: string;
    description?: string;
    departmentId?: string;
    designationId?: string;
    isDefault?: boolean;
    isActive?: boolean;
    companyId: string;
    createdById: string;
  }) {
    const plan = await prisma.onboardingPlan.create({
      data: {
        name: data.name,
        description: data.description,
        departmentId: data.departmentId,
        designationId: data.designationId,
        isDefault: data.isDefault || false,
        isActive: data.isActive !== false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
        _count: { select: { tasks: true, instances: true } },
      },
    });

    WebhookService.emit('onboarding_plan.created', 'onboarding_plan', plan.id, data.companyId, plan);
    return plan;
  }

  async getOnboardingPlans(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isActive !== undefined) where.isActive = filters.isActive;
    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.designationId) where.designationId = filters.designationId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [plans, total] = await Promise.all([
      prisma.onboardingPlan.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          department: { select: { id: true, name: true } },
          designation: { select: { id: true, name: true } },
          _count: { select: { tasks: true, instances: true } },
        },
      }),
      prisma.onboardingPlan.count({ where }),
    ]);

    return { plans, total };
  }

  async getOnboardingPlanById(id: string, companyId: string) {
    const plan = await prisma.onboardingPlan.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
        _count: { select: { tasks: true, instances: true } },
      },
    });
    if (!plan) throw new AppError('Onboarding plan not found', 404);
    return plan;
  }

  async updateOnboardingPlan(id: string, companyId: string, data: any) {
    await this.getOnboardingPlanById(id, companyId); // Verify plan exists
    const updated = await prisma.onboardingPlan.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        departmentId: data.departmentId,
        designationId: data.designationId,
        isDefault: data.isDefault,
        isActive: data.isActive,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, name: true } },
        _count: { select: { tasks: true, instances: true } },
      },
    });
    WebhookService.emit('onboarding_plan.updated', 'onboarding_plan', id, companyId, updated);
    return updated;
  }

  async deleteOnboardingPlan(id: string, companyId: string) {
    await this.getOnboardingPlanById(id, companyId); // Verify plan exists
    await prisma.onboardingPlan.delete({ where: { id } });
    WebhookService.emit('onboarding_plan.deleted', 'onboarding_plan', id, companyId, { id });
    return { message: 'Onboarding plan deleted successfully' };
  }

  async createOnboardingInstance(data: {
    employeeId: string;
    planId: string;
    startDate: Date;
    endDate?: Date;
    buddyId?: string;
    managerId?: string;
    companyId: string;
    createdById: string;
  }) {
    const instance = await prisma.onboardingInstance.create({
      data: {
        employeeId: data.employeeId,
        planId: data.planId,
        startDate: data.startDate,
        endDate: data.endDate,
        status: 'in_progress',
        progress: 0,
        buddyId: data.buddyId,
        managerId: data.managerId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
    });

    // Create task instances for all tasks in the plan
    const plan = await prisma.onboardingPlan.findUnique({
      where: { id: data.planId },
      include: { tasks: true },
    });

    if (plan) {
      await Promise.all(
        plan.tasks.map((task) =>
          prisma.onboardingTaskInstance.create({
            data: {
              instanceId: instance.id,
              taskId: task.id,
              status: 'pending',
              companyId: data.companyId,
            },
          })
        )
      );
    }

    WebhookService.emit('onboarding_instance.created', 'onboarding_instance', instance.id, data.companyId, instance);
    return instance;
  }

  async getOnboardingInstances(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.planId) where.planId = filters.planId;
    if (filters.status) where.status = filters.status;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [instances, total] = await Promise.all([
      prisma.onboardingInstance.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          plan: { select: { id: true, name: true } },
          _count: { select: { tasks: true } },
        },
      }),
      prisma.onboardingInstance.count({ where }),
    ]);

    return { instances, total };
  }

  async getOnboardingInstanceById(id: string, companyId: string) {
    const instance = await prisma.onboardingInstance.findFirst({
      where: { id, companyId },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
    });
    if (!instance) throw new AppError('Onboarding instance not found', 404);
    return instance;
  }

  async updateOnboardingInstance(id: string, companyId: string, data: any) {
    await this.getOnboardingInstanceById(id, companyId); // Verify instance exists
    const updated = await prisma.onboardingInstance.update({
      where: { id },
      data: {
        employeeId: data.employeeId,
        planId: data.planId,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        status: data.status,
        progress: data.progress,
        buddyId: data.buddyId,
        managerId: data.managerId,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
    });
    WebhookService.emit('onboarding_instance.updated', 'onboarding_instance', id, companyId, updated);
    return updated;
  }

  async deleteOnboardingInstance(id: string, companyId: string) {
    await this.getOnboardingInstanceById(id, companyId); // Verify instance exists
    await prisma.onboardingInstance.delete({ where: { id } });
    WebhookService.emit('onboarding_instance.deleted', 'onboarding_instance', id, companyId, { id });
    return { message: 'Onboarding instance deleted successfully' };
  }

  // ==================== OFFBOARDING ====================
  async createOffboardingPlan(data: {
    name: string;
    description?: string;
    isDefault?: boolean;
    isActive?: boolean;
    companyId: string;
    createdById: string;
  }) {
    const plan = await prisma.offboardingPlan.create({
      data: {
        name: data.name,
        description: data.description,
        isDefault: data.isDefault || false,
        isActive: data.isActive !== false,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { tasks: true, instances: true } },
      },
    });

    WebhookService.emit('offboarding_plan.created', 'offboarding_plan', plan.id, data.companyId, plan);
    return plan;
  }

  async getOffboardingPlans(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [plans, total] = await Promise.all([
      prisma.offboardingPlan.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { tasks: true, instances: true } },
        },
      }),
      prisma.offboardingPlan.count({ where }),
    ]);

    return { plans, total };
  }

  async getOffboardingPlanById(id: string, companyId: string) {
    const plan = await prisma.offboardingPlan.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { tasks: true, instances: true } },
      },
    });
    if (!plan) throw new AppError('Offboarding plan not found', 404);
    return plan;
  }

  async updateOffboardingPlan(id: string, companyId: string, data: any) {
    await this.getOffboardingPlanById(id, companyId); // Verify plan exists
    const updated = await prisma.offboardingPlan.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        isDefault: data.isDefault,
        isActive: data.isActive,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { tasks: true, instances: true } },
      },
    });
    WebhookService.emit('offboarding_plan.updated', 'offboarding_plan', id, companyId, updated);
    return updated;
  }

  async deleteOffboardingPlan(id: string, companyId: string) {
    await this.getOffboardingPlanById(id, companyId); // Verify plan exists
    await prisma.offboardingPlan.delete({ where: { id } });
    WebhookService.emit('offboarding_plan.deleted', 'offboarding_plan', id, companyId, { id });
    return { message: 'Offboarding plan deleted successfully' };
  }

  async createOffboardingInstance(data: {
    employeeId: string;
    planId: string;
    startDate: Date;
    endDate: Date;
    lastWorkingDate: Date;
    reason?: string;
    companyId: string;
    createdById: string;
  }) {
    const instance = await prisma.offboardingInstance.create({
      data: {
        employeeId: data.employeeId,
        planId: data.planId,
        startDate: data.startDate,
        endDate: data.endDate,
        lastWorkingDate: data.lastWorkingDate,
        reason: data.reason,
        status: 'in_progress',
        progress: 0,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
    });

    // Create task instances for all tasks in the plan
    const plan = await prisma.offboardingPlan.findUnique({
      where: { id: data.planId },
      include: { tasks: true },
    });

    if (plan) {
      await Promise.all(
        plan.tasks.map((task) =>
          prisma.offboardingTaskInstance.create({
            data: {
              instanceId: instance.id,
              taskId: task.id,
              status: 'pending',
              companyId: data.companyId,
            },
          })
        )
      );
    }

    WebhookService.emit('offboarding_instance.created', 'offboarding_instance', instance.id, data.companyId, instance);
    return instance;
  }

  async getOffboardingInstances(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.planId) where.planId = filters.planId;
    if (filters.status) where.status = filters.status;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [instances, total] = await Promise.all([
      prisma.offboardingInstance.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          plan: { select: { id: true, name: true } },
          _count: { select: { tasks: true } },
        },
      }),
      prisma.offboardingInstance.count({ where }),
    ]);

    return { instances, total };
  }

  async getOffboardingInstanceById(id: string, companyId: string) {
    const instance = await prisma.offboardingInstance.findFirst({
      where: { id, companyId },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
    });
    if (!instance) throw new AppError('Offboarding instance not found', 404);
    return instance;
  }

  async updateOffboardingInstance(id: string, companyId: string, data: any) {
    await this.getOffboardingInstanceById(id, companyId); // Verify instance exists
    const updated = await prisma.offboardingInstance.update({
      where: { id },
      data: {
        employeeId: data.employeeId,
        planId: data.planId,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        lastWorkingDate: data.lastWorkingDate ? new Date(data.lastWorkingDate) : undefined,
        reason: data.reason,
        status: data.status,
        progress: data.progress,
        exitInterviewCompleted: data.exitInterviewCompleted,
        exitInterviewNotes: data.exitInterviewNotes,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        plan: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
    });
    WebhookService.emit('offboarding_instance.updated', 'offboarding_instance', id, companyId, updated);
    return updated;
  }

  async deleteOffboardingInstance(id: string, companyId: string) {
    await this.getOffboardingInstanceById(id, companyId); // Verify instance exists
    await prisma.offboardingInstance.delete({ where: { id } });
    WebhookService.emit('offboarding_instance.deleted', 'offboarding_instance', id, companyId, { id });
    return { message: 'Offboarding instance deleted successfully' };
  }

  // ==================== PERFORMANCE & GOALS ====================
  async createPerformanceCycle(data: {
    name: string;
    description?: string;
    startDate: Date;
    endDate: Date;
    status?: string;
    type?: string;
    companyId: string;
    createdById: string;
  }) {
    const cycle = await prisma.performanceCycle.create({
      data: {
        name: data.name,
        description: data.description,
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status || 'draft',
        type: data.type || 'annual',
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { reviews: true, goals: true } },
      },
    });

    WebhookService.emit('performance_cycle.created', 'performance_cycle', cycle.id, data.companyId, cycle);
    return cycle;
  }

  async getPerformanceCycles(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [cycles, total] = await Promise.all([
      prisma.performanceCycle.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { reviews: true, goals: true } },
        },
      }),
      prisma.performanceCycle.count({ where }),
    ]);

    return { cycles, total };
  }

  async getPerformanceCycleById(id: string, companyId: string) {
    const cycle = await prisma.performanceCycle.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { reviews: true, goals: true } },
      },
    });
    if (!cycle) throw new AppError('Performance cycle not found', 404);
    return cycle;
  }

  async updatePerformanceCycle(id: string, companyId: string, data: any) {
    await this.getPerformanceCycleById(id, companyId); // Verify cycle exists
    const updated = await prisma.performanceCycle.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        status: data.status,
        type: data.type,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { reviews: true, goals: true } },
      },
    });
    WebhookService.emit('performance_cycle.updated', 'performance_cycle', id, companyId, updated);
    return updated;
  }

  async deletePerformanceCycle(id: string, companyId: string) {
    await this.getPerformanceCycleById(id, companyId); // Verify cycle exists
    await prisma.performanceCycle.delete({ where: { id } });
    WebhookService.emit('performance_cycle.deleted', 'performance_cycle', id, companyId, { id });
    return { message: 'Performance cycle deleted successfully' };
  }

  async createPerformanceReview(data: {
    cycleId: string;
    employeeId: string;
    reviewerId?: string;
    status?: string;
    startDate: Date;
    endDate?: Date;
    companyId: string;
  }) {
    const review = await prisma.performanceReview.create({
      data: {
        cycleId: data.cycleId,
        employeeId: data.employeeId,
        reviewerId: data.reviewerId,
        status: data.status || 'draft',
        startDate: data.startDate,
        endDate: data.endDate,
        companyId: data.companyId,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        reviewer: { select: { id: true, firstName: true, lastName: true, email: true } },
        cycle: { select: { id: true, name: true } },
        _count: { select: { competencies: true, goals: true } },
      },
    });

    WebhookService.emit('performance_review.created', 'performance_review', review.id, data.companyId, review);
    return review;
  }

  async getPerformanceReviews(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.cycleId) where.cycleId = filters.cycleId;
    if (filters.status) where.status = filters.status;
    if (filters.reviewerId) where.reviewerId = filters.reviewerId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [reviews, total] = await Promise.all([
      prisma.performanceReview.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          reviewer: { select: { id: true, firstName: true, lastName: true, email: true } },
          cycle: { select: { id: true, name: true } },
          _count: { select: { competencies: true, goals: true } },
        },
      }),
      prisma.performanceReview.count({ where }),
    ]);

    return { reviews, total };
  }

  async getPerformanceReviewById(id: string, companyId: string) {
    const review = await prisma.performanceReview.findFirst({
      where: { id, companyId },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        reviewer: { select: { id: true, firstName: true, lastName: true, email: true } },
        cycle: { select: { id: true, name: true } },
        _count: { select: { competencies: true, goals: true } },
      },
    });
    if (!review) throw new AppError('Performance review not found', 404);
    return review;
  }

  async updatePerformanceReview(id: string, companyId: string, data: any) {
    await this.getPerformanceReviewById(id, companyId); // Verify review exists
    const updated = await prisma.performanceReview.update({
      where: { id },
      data: {
        cycleId: data.cycleId,
        employeeId: data.employeeId,
        reviewerId: data.reviewerId,
        status: data.status,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        reviewer: { select: { id: true, firstName: true, lastName: true, email: true } },
        cycle: { select: { id: true, name: true } },
        _count: { select: { competencies: true, goals: true } },
      },
    });
    WebhookService.emit('performance_review.updated', 'performance_review', id, companyId, updated);
    return updated;
  }

  async deletePerformanceReview(id: string, companyId: string) {
    await this.getPerformanceReviewById(id, companyId); // Verify review exists
    await prisma.performanceReview.delete({ where: { id } });
    WebhookService.emit('performance_review.deleted', 'performance_review', id, companyId, { id });
    return { message: 'Performance review deleted successfully' };
  }

  async createGoal(data: {
    title: string;
    description?: string;
    type?: string;
    category?: string;
    targetValue?: number;
    currentValue?: number;
    unit?: string;
    startDate: Date;
    endDate: Date;
    status?: string;
    progress?: number;
    priority?: string;
    isPublic?: boolean;
    employeeId?: string;
    cycleId?: string;
    reviewId?: string;
    parentGoalId?: string;
    companyId: string;
    createdById: string;
  }) {
    const goal = await prisma.goal.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type || 'individual',
        category: data.category,
        targetValue: data.targetValue,
        currentValue: data.currentValue || 0,
        unit: data.unit,
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status || 'not_started',
        progress: data.progress || 0,
        priority: data.priority || 'medium',
        isPublic: data.isPublic || false,
        employeeId: data.employeeId,
        cycleId: data.cycleId,
        reviewId: data.reviewId,
        parentGoalId: data.parentGoalId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        cycle: { select: { id: true, name: true } },
        review: { select: { id: true } },
        parentGoal: { select: { id: true, title: true } },
        _count: { select: { updates: true, checkIns: true, childGoals: true } },
      },
    });

    WebhookService.emit('goal.created', 'goal', goal.id, data.companyId, goal);
    return goal;
  }

  async getGoals(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.cycleId) where.cycleId = filters.cycleId;
    if (filters.reviewId) where.reviewId = filters.reviewId;
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [goals, total] = await Promise.all([
      prisma.goal.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
          cycle: { select: { id: true, name: true } },
          _count: { select: { updates: true, checkIns: true, childGoals: true } },
        },
      }),
      prisma.goal.count({ where }),
    ]);

    return { goals, total };
  }

  async getGoalById(id: string, companyId: string) {
    const goal = await prisma.goal.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        cycle: { select: { id: true, name: true } },
        review: { select: { id: true } },
        parentGoal: { select: { id: true, title: true } },
        _count: { select: { updates: true, checkIns: true, childGoals: true } },
      },
    });
    if (!goal) throw new AppError('Goal not found', 404);
    return goal;
  }

  async updateGoal(id: string, companyId: string, data: any) {
    await this.getGoalById(id, companyId); // Verify goal exists
    const updated = await prisma.goal.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        category: data.category,
        targetValue: data.targetValue,
        currentValue: data.currentValue,
        unit: data.unit,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        status: data.status,
        progress: data.progress,
        priority: data.priority,
        isPublic: data.isPublic,
        employeeId: data.employeeId,
        cycleId: data.cycleId,
        reviewId: data.reviewId,
        parentGoalId: data.parentGoalId,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        cycle: { select: { id: true, name: true } },
        review: { select: { id: true } },
        parentGoal: { select: { id: true, title: true } },
        _count: { select: { updates: true, checkIns: true, childGoals: true } },
      },
    });
    WebhookService.emit('goal.updated', 'goal', id, companyId, updated);
    return updated;
  }

  async deleteGoal(id: string, companyId: string) {
    await this.getGoalById(id, companyId); // Verify goal exists
    await prisma.goal.delete({ where: { id } });
    WebhookService.emit('goal.deleted', 'goal', id, companyId, { id });
    return { message: 'Goal deleted successfully' };
  }

  // ==================== LEARNING MANAGEMENT ====================
  async createCourse(data: {
    title: string;
    description?: string;
    category?: string;
    level?: string;
    duration?: number;
    language?: string;
    thumbnailUrl?: string;
    isPublished?: boolean;
    isMandatory?: boolean;
    passingScore?: number;
    maxAttempts?: number;
    companyId: string;
    createdById: string;
  }) {
    const course = await prisma.course.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        level: data.level,
        duration: data.duration,
        language: data.language || 'en',
        thumbnailUrl: data.thumbnailUrl,
        isPublished: data.isPublished || false,
        isMandatory: data.isMandatory || false,
        passingScore: data.passingScore,
        maxAttempts: data.maxAttempts,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { modules: true, enrollments: true, certificates: true } },
      },
    });

    WebhookService.emit('course.created', 'course', course.id, data.companyId, course);
    return course;
  }

  async getCourses(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.category) where.category = filters.category;
    if (filters.level) where.level = filters.level;
    if (filters.isPublished !== undefined) where.isPublished = filters.isPublished;
    if (filters.isMandatory !== undefined) where.isMandatory = filters.isMandatory;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { modules: true, enrollments: true, certificates: true } },
        },
      }),
      prisma.course.count({ where }),
    ]);

    return { courses, total };
  }

  async getCourseById(id: string, companyId: string) {
    const course = await prisma.course.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { modules: true, enrollments: true, certificates: true } },
      },
    });
    if (!course) throw new AppError('Course not found', 404);
    return course;
  }

  async updateCourse(id: string, companyId: string, data: any) {
    await this.getCourseById(id, companyId); // Verify course exists
    const updated = await prisma.course.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        level: data.level,
        duration: data.duration,
        language: data.language,
        thumbnailUrl: data.thumbnailUrl,
        isPublished: data.isPublished,
        isMandatory: data.isMandatory,
        passingScore: data.passingScore,
        maxAttempts: data.maxAttempts,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { modules: true, enrollments: true, certificates: true } },
      },
    });
    WebhookService.emit('course.updated', 'course', id, companyId, updated);
    return updated;
  }

  async deleteCourse(id: string, companyId: string) {
    await this.getCourseById(id, companyId); // Verify course exists
    await prisma.course.delete({ where: { id } });
    WebhookService.emit('course.deleted', 'course', id, companyId, { id });
    return { message: 'Course deleted successfully' };
  }

  async enrollEmployee(data: {
    courseId: string;
    employeeId: string;
    companyId: string;
  }) {
    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        courseId_employeeId: {
          courseId: data.courseId,
          employeeId: data.employeeId,
        },
      },
    });

    if (existing) {
      throw new AppError('Employee is already enrolled in this course', 400);
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        courseId: data.courseId,
        employeeId: data.employeeId,
        status: 'enrolled',
        progress: 0,
        attempts: 0,
        companyId: data.companyId,
      },
      include: {
        course: { select: { id: true, title: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('enrollment.created', 'enrollment', enrollment.id, data.companyId, enrollment);
    return enrollment;
  }

  async getEnrollments(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.courseId) where.courseId = filters.courseId;
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.status) where.status = filters.status;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { enrolledAt: 'desc' };

    const [enrollments, total] = await Promise.all([
      prisma.enrollment.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          course: { select: { id: true, title: true } },
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.enrollment.count({ where }),
    ]);

    return { enrollments, total };
  }

  async getEnrollmentById(id: string, companyId: string) {
    const enrollment = await prisma.enrollment.findFirst({
      where: { id, companyId },
      include: {
        course: { select: { id: true, title: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    if (!enrollment) throw new AppError('Enrollment not found', 404);
    return enrollment;
  }

  async updateEnrollment(id: string, companyId: string, data: any) {
    await this.getEnrollmentById(id, companyId); // Verify enrollment exists
    const updated = await prisma.enrollment.update({
      where: { id },
      data: {
        status: data.status,
        progress: data.progress,
        attempts: data.attempts,
        completedAt: data.status === 'completed' && !data.completedAt ? new Date() : data.completedAt,
      },
      include: {
        course: { select: { id: true, title: true } },
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('enrollment.updated', 'enrollment', id, companyId, updated);
    return updated;
  }

  async deleteEnrollment(id: string, companyId: string) {
    await this.getEnrollmentById(id, companyId); // Verify enrollment exists
    await prisma.enrollment.delete({ where: { id } });
    WebhookService.emit('enrollment.deleted', 'enrollment', id, companyId, { id });
    return { message: 'Enrollment deleted successfully' };
  }

  // ==================== TIME TRACKING ====================
  async createTimeTracking(data: {
    employeeId: string;
    projectId?: string;
    taskId?: string;
    date: Date;
    startTime: Date;
    endTime?: Date;
    duration?: number;
    breakDuration?: number;
    description?: string;
    billable?: boolean;
    approved?: boolean;
    approvedBy?: string;
    companyId: string;
  }) {
    const timeTracking = await prisma.timeTracking.create({
      data: {
        employeeId: data.employeeId,
        projectId: data.projectId,
        taskId: data.taskId,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        duration: data.duration,
        breakDuration: data.breakDuration || 0,
        description: data.description,
        billable: data.billable || false,
        approved: data.approved || false,
        approvedBy: data.approvedBy,
        approvedAt: data.approved ? new Date() : null,
        companyId: data.companyId,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('time_tracking.created' as any, 'time_tracking', timeTracking.id, data.companyId, timeTracking);
    return timeTracking;
  }

  async getTimeTrackings(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.employeeId) where.employeeId = filters.employeeId;
    if (filters.projectId) where.projectId = filters.projectId;
    if (filters.approved !== undefined) where.approved = filters.approved === 'true' || filters.approved === true;
    if (filters.billable !== undefined) where.billable = filters.billable === 'true' || filters.billable === true;
    if (filters.dateFrom) where.date = { ...where.date, gte: new Date(filters.dateFrom) };
    if (filters.dateTo) where.date = { ...where.date, lte: new Date(filters.dateTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { date: 'desc', startTime: 'desc' };

    const [timeTrackings, total] = await Promise.all([
      prisma.timeTracking.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.timeTracking.count({ where }),
    ]);

    return { timeTrackings, total };
  }

  async getTimeTrackingById(id: string, companyId: string) {
    const timeTracking = await prisma.timeTracking.findFirst({
      where: { id, companyId },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    if (!timeTracking) throw new AppError('Time tracking record not found', 404);
    return timeTracking;
  }

  async updateTimeTracking(id: string, companyId: string, data: any) {
    await this.getTimeTrackingById(id, companyId); // Verify record exists
    const updated = await prisma.timeTracking.update({
      where: { id },
      data: {
        projectId: data.projectId,
        taskId: data.taskId,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        duration: data.duration,
        breakDuration: data.breakDuration,
        description: data.description,
        billable: data.billable,
        approved: data.approved,
        approvedBy: data.approved ? data.approvedBy : null,
        approvedAt: data.approved && !data.approvedAt ? new Date() : data.approvedAt,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('time_tracking.updated' as any, 'time_tracking', id, companyId, updated);
    return updated;
  }

  async deleteTimeTracking(id: string, companyId: string) {
    await this.getTimeTrackingById(id, companyId); // Verify record exists
    await prisma.timeTracking.delete({ where: { id } });
    WebhookService.emit('time_tracking.deleted' as any, 'time_tracking', id, companyId, { id });
    return { message: 'Time tracking record deleted successfully' };
  }
}

