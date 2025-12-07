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
}

