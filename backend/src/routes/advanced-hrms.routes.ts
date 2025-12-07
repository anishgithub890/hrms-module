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

router.post('/applications', controller.createApplication.bind(controller) as any);
router.get('/applications', controller.getApplications.bind(controller) as any);

// ==================== ONBOARDING ROUTES ====================
router.post('/onboarding-plans', controller.createOnboardingPlan.bind(controller) as any);
router.get('/onboarding-plans', controller.getOnboardingPlans.bind(controller) as any);

router.post('/onboarding-instances', controller.createOnboardingInstance.bind(controller) as any);
router.get('/onboarding-instances', controller.getOnboardingInstances.bind(controller) as any);

// ==================== PERFORMANCE & GOALS ROUTES ====================
router.post('/performance-cycles', controller.createPerformanceCycle.bind(controller) as any);
router.get('/performance-cycles', controller.getPerformanceCycles.bind(controller) as any);

router.post('/performance-reviews', controller.createPerformanceReview.bind(controller) as any);
router.get('/performance-reviews', controller.getPerformanceReviews.bind(controller) as any);

router.post('/goals', controller.createGoal.bind(controller) as any);
router.get('/goals', controller.getGoals.bind(controller) as any);

// ==================== LEARNING MANAGEMENT ROUTES ====================
router.post('/courses', controller.createCourse.bind(controller) as any);
router.get('/courses', controller.getCourses.bind(controller) as any);

router.post('/enrollments', controller.enrollEmployee.bind(controller) as any);
router.get('/enrollments', controller.getEnrollments.bind(controller) as any);

export default router;

