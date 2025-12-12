import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { AdvancedHRMSService } from '../services/advanced-hrms.service';

const advancedHRMSService = new AdvancedHRMSService();

export class AdvancedHRMSController {
  // ==================== RECRUITMENT METHODS ====================
  async createJobRequisition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const requisition = await advancedHRMSService.createJobRequisition({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, requisition, 'Job requisition created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getJobRequisitions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        departmentId: req.query.departmentId as string,
        designationId: req.query.designationId as string,
        hiringManagerId: req.query.hiringManagerId as string,
      };
      const result = await advancedHRMSService.getJobRequisitions(req.user.companyId, pagination, filters);
      sendPaginated(res, result.requisitions, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getJobRequisitionById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const requisition = await advancedHRMSService.getJobRequisitionById(req.params.id, req.user.companyId);
      sendSuccess(res, requisition);
    } catch (error) {
      next(error);
    }
  }

  async updateJobRequisition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const requisition = await advancedHRMSService.updateJobRequisition(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, requisition, 'Job requisition updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteJobRequisition(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await advancedHRMSService.deleteJobRequisition(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Job requisition deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createCandidate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const candidate = await advancedHRMSService.createCandidate({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, candidate, 'Candidate created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCandidates(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        source: req.query.source as string,
      };
      const result = await advancedHRMSService.getCandidates(req.user.companyId, pagination, filters);
      sendPaginated(res, result.candidates, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getCandidateById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const candidate = await advancedHRMSService.getCandidateById(req.params.id, req.user.companyId);
      sendSuccess(res, candidate);
    } catch (error) {
      next(error);
    }
  }

  async updateCandidate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const candidate = await advancedHRMSService.updateCandidate(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, candidate, 'Candidate updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCandidate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteCandidate(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Candidate deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createApplication(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const application = await advancedHRMSService.createApplication({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, application, 'Application created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getApplications(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        requisitionId: req.query.requisitionId as string,
        candidateId: req.query.candidateId as string,
        status: req.query.status as string,
      };
      const result = await advancedHRMSService.getApplications(req.user.companyId, pagination, filters);
      sendPaginated(res, result.applications, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getApplicationById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const application = await advancedHRMSService.getApplicationById(req.params.id, req.user.companyId);
      sendSuccess(res, application);
    } catch (error) {
      next(error);
    }
  }

  async updateApplication(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const application = await advancedHRMSService.updateApplication(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, application, 'Application updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteApplication(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteApplication(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Application deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ONBOARDING METHODS ====================
  async createOnboardingPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await advancedHRMSService.createOnboardingPlan({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, plan, 'Onboarding plan created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOnboardingPlans(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        departmentId: req.query.departmentId as string,
        designationId: req.query.designationId as string,
      };
      const result = await advancedHRMSService.getOnboardingPlans(req.user.companyId, pagination, filters);
      sendPaginated(res, result.plans, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async createOnboardingInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await advancedHRMSService.createOnboardingInstance({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, instance, 'Onboarding instance created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOnboardingPlanById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await advancedHRMSService.getOnboardingPlanById(req.params.id, req.user.companyId);
      sendSuccess(res, plan);
    } catch (error) {
      next(error);
    }
  }

  async updateOnboardingPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await advancedHRMSService.updateOnboardingPlan(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, plan, 'Onboarding plan updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteOnboardingPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteOnboardingPlan(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Onboarding plan deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOnboardingInstances(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        employeeId: req.query.employeeId as string,
        planId: req.query.planId as string,
        status: req.query.status as string,
      };
      const result = await advancedHRMSService.getOnboardingInstances(req.user.companyId, pagination, filters);
      sendPaginated(res, result.instances, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getOnboardingInstanceById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await advancedHRMSService.getOnboardingInstanceById(req.params.id, req.user.companyId);
      sendSuccess(res, instance);
    } catch (error) {
      next(error);
    }
  }

  async updateOnboardingInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await advancedHRMSService.updateOnboardingInstance(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, instance, 'Onboarding instance updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteOnboardingInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteOnboardingInstance(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Onboarding instance deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== OFFBOARDING METHODS ====================
  async createOffboardingPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await advancedHRMSService.createOffboardingPlan({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, plan, 'Offboarding plan created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOffboardingPlans(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
      };
      const result = await advancedHRMSService.getOffboardingPlans(req.user.companyId, pagination, filters);
      sendPaginated(res, result.plans, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getOffboardingPlanById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await advancedHRMSService.getOffboardingPlanById(req.params.id, req.user.companyId);
      sendSuccess(res, plan);
    } catch (error) {
      next(error);
    }
  }

  async updateOffboardingPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const plan = await advancedHRMSService.updateOffboardingPlan(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, plan, 'Offboarding plan updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteOffboardingPlan(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteOffboardingPlan(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Offboarding plan deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createOffboardingInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await advancedHRMSService.createOffboardingInstance({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, instance, 'Offboarding instance created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOffboardingInstances(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        employeeId: req.query.employeeId as string,
        planId: req.query.planId as string,
        status: req.query.status as string,
      };
      const result = await advancedHRMSService.getOffboardingInstances(req.user.companyId, pagination, filters);
      sendPaginated(res, result.instances, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getOffboardingInstanceById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await advancedHRMSService.getOffboardingInstanceById(req.params.id, req.user.companyId);
      sendSuccess(res, instance);
    } catch (error) {
      next(error);
    }
  }

  async updateOffboardingInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const instance = await advancedHRMSService.updateOffboardingInstance(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, instance, 'Offboarding instance updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteOffboardingInstance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteOffboardingInstance(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Offboarding instance deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== PERFORMANCE & GOALS METHODS ====================
  async createPerformanceCycle(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const cycle = await advancedHRMSService.createPerformanceCycle({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, cycle, 'Performance cycle created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPerformanceCycles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        status: req.query.status as string,
        type: req.query.type as string,
      };
      const result = await advancedHRMSService.getPerformanceCycles(req.user.companyId, pagination, filters);
      sendPaginated(res, result.cycles, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getPerformanceCycleById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const cycle = await advancedHRMSService.getPerformanceCycleById(req.params.id, req.user.companyId);
      sendSuccess(res, cycle);
    } catch (error) {
      next(error);
    }
  }

  async updatePerformanceCycle(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const cycle = await advancedHRMSService.updatePerformanceCycle(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, cycle, 'Performance cycle updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePerformanceCycle(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deletePerformanceCycle(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Performance cycle deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createPerformanceReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const review = await advancedHRMSService.createPerformanceReview({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, review, 'Performance review created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPerformanceReviews(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        employeeId: req.query.employeeId as string,
        cycleId: req.query.cycleId as string,
        status: req.query.status as string,
        reviewerId: req.query.reviewerId as string,
      };
      const result = await advancedHRMSService.getPerformanceReviews(req.user.companyId, pagination, filters);
      sendPaginated(res, result.reviews, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getPerformanceReviewById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const review = await advancedHRMSService.getPerformanceReviewById(req.params.id, req.user.companyId);
      sendSuccess(res, review);
    } catch (error) {
      next(error);
    }
  }

  async updatePerformanceReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const review = await advancedHRMSService.updatePerformanceReview(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, review, 'Performance review updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePerformanceReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deletePerformanceReview(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Performance review deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async createGoal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const goal = await advancedHRMSService.createGoal({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, goal, 'Goal created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getGoals(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        employeeId: req.query.employeeId as string,
        cycleId: req.query.cycleId as string,
        reviewId: req.query.reviewId as string,
        status: req.query.status as string,
        type: req.query.type as string,
      };
      const result = await advancedHRMSService.getGoals(req.user.companyId, pagination, filters);
      sendPaginated(res, result.goals, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getGoalById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const goal = await advancedHRMSService.getGoalById(req.params.id, req.user.companyId);
      sendSuccess(res, goal);
    } catch (error) {
      next(error);
    }
  }

  async updateGoal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const goal = await advancedHRMSService.updateGoal(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, goal, 'Goal updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteGoal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteGoal(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Goal deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== LEARNING MANAGEMENT METHODS ====================
  async createCourse(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const course = await advancedHRMSService.createCourse({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });
      sendSuccess(res, course, 'Course created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCourses(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        category: req.query.category as string,
        level: req.query.level as string,
        isPublished: req.query.isPublished ? req.query.isPublished === 'true' : undefined,
        isMandatory: req.query.isMandatory ? req.query.isMandatory === 'true' : undefined,
      };
      const result = await advancedHRMSService.getCourses(req.user.companyId, pagination, filters);
      sendPaginated(res, result.courses, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getCourseById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const course = await advancedHRMSService.getCourseById(req.params.id, req.user.companyId);
      sendSuccess(res, course);
    } catch (error) {
      next(error);
    }
  }

  async updateCourse(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const course = await advancedHRMSService.updateCourse(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, course, 'Course updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCourse(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteCourse(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Course deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async enrollEmployee(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const enrollment = await advancedHRMSService.enrollEmployee({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, enrollment, 'Employee enrolled successfully');
    } catch (error) {
      next(error);
    }
  }

  async getEnrollments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        courseId: req.query.courseId as string,
        employeeId: req.query.employeeId as string,
        status: req.query.status as string,
      };
      const result = await advancedHRMSService.getEnrollments(req.user.companyId, pagination, filters);
      sendPaginated(res, result.enrollments, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getEnrollmentById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const enrollment = await advancedHRMSService.getEnrollmentById(req.params.id, req.user.companyId);
      sendSuccess(res, enrollment);
    } catch (error) {
      next(error);
    }
  }

  async updateEnrollment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const enrollment = await advancedHRMSService.updateEnrollment(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, enrollment, 'Enrollment updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteEnrollment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteEnrollment(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Enrollment deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== TIME TRACKING METHODS ====================
  async createTimeTracking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const timeTracking = await advancedHRMSService.createTimeTracking({
        ...req.body,
        companyId: req.user.companyId,
        approvedBy: req.body.approved ? req.user.id : undefined,
      });
      sendSuccess(res, timeTracking, 'Time tracking record created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTimeTrackings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        employeeId: req.query.employeeId as string,
        projectId: req.query.projectId as string,
        approved: req.query.approved as string,
        billable: req.query.billable as string,
        dateFrom: req.query.dateFrom as string,
        dateTo: req.query.dateTo as string,
      };
      const result = await advancedHRMSService.getTimeTrackings(req.user.companyId, pagination, filters);
      sendPaginated(res, result.timeTrackings, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getTimeTrackingById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const timeTracking = await advancedHRMSService.getTimeTrackingById(req.params.id, req.user.companyId);
      sendSuccess(res, timeTracking);
    } catch (error) {
      next(error);
    }
  }

  async updateTimeTracking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const timeTracking = await advancedHRMSService.updateTimeTracking(req.params.id, req.user.companyId, {
        ...req.body,
        approvedBy: req.body.approved ? req.user.id : undefined,
      });
      sendSuccess(res, timeTracking, 'Time tracking record updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteTimeTracking(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await advancedHRMSService.deleteTimeTracking(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Time tracking record deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

