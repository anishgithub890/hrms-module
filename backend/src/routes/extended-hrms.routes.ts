import { Router } from 'express';
import { ExtendedHRMSController } from '../controllers/extended-hrms.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new ExtendedHRMSController();

router.use(authenticate);

// ==================== SUCCESSION & DEVELOPMENT ROUTES ====================
router.post('/succession-plans', controller.createSuccessionPlan.bind(controller) as any);
router.get('/succession-plans', controller.getSuccessionPlans.bind(controller) as any);
router.get('/succession-plans/:id', controller.getSuccessionPlanById.bind(controller) as any);
router.put('/succession-plans/:id', controller.updateSuccessionPlan.bind(controller) as any);
router.delete('/succession-plans/:id', controller.deleteSuccessionPlan.bind(controller) as any);
router.post('/succession-plans/candidates', controller.addSuccessionCandidate.bind(controller) as any);

router.post('/development-plans', controller.createDevelopmentPlan.bind(controller) as any);
router.get('/development-plans', controller.getDevelopmentPlans.bind(controller) as any);
router.get('/development-plans/:id', controller.getDevelopmentPlanById.bind(controller) as any);
router.put('/development-plans/:id', controller.updateDevelopmentPlan.bind(controller) as any);
router.delete('/development-plans/:id', controller.deleteDevelopmentPlan.bind(controller) as any);

// ==================== COMPENSATION ROUTES ====================
router.post('/compensation-plans', controller.createCompensationPlan.bind(controller) as any);
router.get('/compensation-plans', controller.getCompensationPlans.bind(controller) as any);
router.get('/compensation-plans/:id', controller.getCompensationPlanById.bind(controller) as any);
router.put('/compensation-plans/:id', controller.updateCompensationPlan.bind(controller) as any);
router.delete('/compensation-plans/:id', controller.deleteCompensationPlan.bind(controller) as any);

router.post('/compensation-allocations', controller.createCompensationAllocation.bind(controller) as any);
router.get('/compensation-allocations', controller.getCompensationAllocations.bind(controller) as any);
router.get('/compensation-allocations/:id', controller.getCompensationAllocationById.bind(controller) as any);
router.put('/compensation-allocations/:id', controller.updateCompensationAllocation.bind(controller) as any);
router.delete('/compensation-allocations/:id', controller.deleteCompensationAllocation.bind(controller) as any);

// ==================== ORGANIZATIONAL MANAGEMENT ROUTES ====================
router.post('/positions', controller.createPosition.bind(controller) as any);
router.get('/positions', controller.getPositions.bind(controller) as any);

router.post('/job-profiles', controller.createJobProfile.bind(controller) as any);
router.get('/job-profiles', controller.getJobProfiles.bind(controller) as any);

// ==================== TIME & ATTENDANCE ROUTES ====================
router.post('/shifts', controller.createShift.bind(controller) as any);
router.get('/shifts', controller.getShifts.bind(controller) as any);

router.post('/rosters', controller.createRoster.bind(controller) as any);
router.get('/rosters', controller.getRosters.bind(controller) as any);

// ==================== SERVICE CENTER ROUTES ====================
router.post('/service-requests', controller.createServiceRequest.bind(controller) as any);
router.get('/service-requests', controller.getServiceRequests.bind(controller) as any);
router.get('/service-requests/:id', controller.getServiceRequestById.bind(controller) as any);
router.put('/service-requests/:id', controller.updateServiceRequest.bind(controller) as any);
router.post('/service-requests/:requestId/comments', controller.addServiceRequestComment.bind(controller) as any);

// ==================== TRAVEL MANAGEMENT ROUTES ====================
router.post('/travel-requests', controller.createTravelRequest.bind(controller) as any);
router.get('/travel-requests', controller.getTravelRequests.bind(controller) as any);

export default router;

