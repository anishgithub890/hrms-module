import { Router } from 'express';
import { AdvancedHRMSController } from '../controllers/advanced-hrms.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new AdvancedHRMSController();

router.use(authenticate);

// ==================== RECRUITMENT ROUTES ====================
router.post('/job-requisitions', controller.createJobRequisition.bind(controller) as any);
router.get('/job-requisitions', controller.getJobRequisitions.bind(controller) as any);
router.get('/job-requisitions/:id', controller.getJobRequisitionById.bind(controller) as any);
router.put('/job-requisitions/:id', controller.updateJobRequisition.bind(controller) as any);
router.delete('/job-requisitions/:id', controller.deleteJobRequisition.bind(controller) as any);

router.post('/candidates', controller.createCandidate.bind(controller) as any);
router.get('/candidates', controller.getCandidates.bind(controller) as any);
router.get('/candidates/:id', controller.getCandidateById.bind(controller) as any);
router.put('/candidates/:id', controller.updateCandidate.bind(controller) as any);
router.delete('/candidates/:id', controller.deleteCandidate.bind(controller) as any);

router.post('/applications', controller.createApplication.bind(controller) as any);
router.get('/applications', controller.getApplications.bind(controller) as any);
router.get('/applications/:id', controller.getApplicationById.bind(controller) as any);
router.put('/applications/:id', controller.updateApplication.bind(controller) as any);
router.delete('/applications/:id', controller.deleteApplication.bind(controller) as any);

// ==================== ONBOARDING ROUTES ====================
router.post('/onboarding-plans', controller.createOnboardingPlan.bind(controller) as any);
router.get('/onboarding-plans', controller.getOnboardingPlans.bind(controller) as any);
router.get('/onboarding-plans/:id', controller.getOnboardingPlanById.bind(controller) as any);
router.put('/onboarding-plans/:id', controller.updateOnboardingPlan.bind(controller) as any);
router.delete('/onboarding-plans/:id', controller.deleteOnboardingPlan.bind(controller) as any);

router.post('/onboarding-instances', controller.createOnboardingInstance.bind(controller) as any);
router.get('/onboarding-instances', controller.getOnboardingInstances.bind(controller) as any);
router.get('/onboarding-instances/:id', controller.getOnboardingInstanceById.bind(controller) as any);
router.put('/onboarding-instances/:id', controller.updateOnboardingInstance.bind(controller) as any);
router.delete('/onboarding-instances/:id', controller.deleteOnboardingInstance.bind(controller) as any);

// ==================== OFFBOARDING ROUTES ====================
router.post('/offboarding-plans', controller.createOffboardingPlan.bind(controller) as any);
router.get('/offboarding-plans', controller.getOffboardingPlans.bind(controller) as any);
router.get('/offboarding-plans/:id', controller.getOffboardingPlanById.bind(controller) as any);
router.put('/offboarding-plans/:id', controller.updateOffboardingPlan.bind(controller) as any);
router.delete('/offboarding-plans/:id', controller.deleteOffboardingPlan.bind(controller) as any);

router.post('/offboarding-instances', controller.createOffboardingInstance.bind(controller) as any);
router.get('/offboarding-instances', controller.getOffboardingInstances.bind(controller) as any);
router.get('/offboarding-instances/:id', controller.getOffboardingInstanceById.bind(controller) as any);
router.put('/offboarding-instances/:id', controller.updateOffboardingInstance.bind(controller) as any);
router.delete('/offboarding-instances/:id', controller.deleteOffboardingInstance.bind(controller) as any);

// ==================== PERFORMANCE & GOALS ROUTES ====================
router.post('/performance-cycles', controller.createPerformanceCycle.bind(controller) as any);
router.get('/performance-cycles', controller.getPerformanceCycles.bind(controller) as any);
router.get('/performance-cycles/:id', controller.getPerformanceCycleById.bind(controller) as any);
router.put('/performance-cycles/:id', controller.updatePerformanceCycle.bind(controller) as any);
router.delete('/performance-cycles/:id', controller.deletePerformanceCycle.bind(controller) as any);

router.post('/performance-reviews', controller.createPerformanceReview.bind(controller) as any);
router.get('/performance-reviews', controller.getPerformanceReviews.bind(controller) as any);
router.get('/performance-reviews/:id', controller.getPerformanceReviewById.bind(controller) as any);
router.put('/performance-reviews/:id', controller.updatePerformanceReview.bind(controller) as any);
router.delete('/performance-reviews/:id', controller.deletePerformanceReview.bind(controller) as any);

router.post('/goals', controller.createGoal.bind(controller) as any);
router.get('/goals', controller.getGoals.bind(controller) as any);
router.get('/goals/:id', controller.getGoalById.bind(controller) as any);
router.put('/goals/:id', controller.updateGoal.bind(controller) as any);
router.delete('/goals/:id', controller.deleteGoal.bind(controller) as any);

// ==================== LEARNING MANAGEMENT ROUTES ====================
router.post('/courses', controller.createCourse.bind(controller) as any);
router.get('/courses', controller.getCourses.bind(controller) as any);
router.get('/courses/:id', controller.getCourseById.bind(controller) as any);
router.put('/courses/:id', controller.updateCourse.bind(controller) as any);
router.delete('/courses/:id', controller.deleteCourse.bind(controller) as any);

router.post('/enrollments', controller.enrollEmployee.bind(controller) as any);
router.get('/enrollments', controller.getEnrollments.bind(controller) as any);
router.get('/enrollments/:id', controller.getEnrollmentById.bind(controller) as any);
router.put('/enrollments/:id', controller.updateEnrollment.bind(controller) as any);
router.delete('/enrollments/:id', controller.deleteEnrollment.bind(controller) as any);

// ==================== TIME TRACKING ROUTES ====================
router.post('/time-tracking', controller.createTimeTracking.bind(controller) as any);
router.get('/time-tracking', controller.getTimeTrackings.bind(controller) as any);
router.get('/time-tracking/:id', controller.getTimeTrackingById.bind(controller) as any);
router.put('/time-tracking/:id', controller.updateTimeTracking.bind(controller) as any);
router.delete('/time-tracking/:id', controller.deleteTimeTracking.bind(controller) as any);

export default router;

