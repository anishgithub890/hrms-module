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
router.get('/positions/:id', controller.getPositionById.bind(controller) as any);
router.put('/positions/:id', controller.updatePosition.bind(controller) as any);
router.delete('/positions/:id', controller.deletePosition.bind(controller) as any);

router.post('/job-profiles', controller.createJobProfile.bind(controller) as any);
router.get('/job-profiles', controller.getJobProfiles.bind(controller) as any);
router.get('/job-profiles/:id', controller.getJobProfileById.bind(controller) as any);
router.put('/job-profiles/:id', controller.updateJobProfile.bind(controller) as any);
router.delete('/job-profiles/:id', controller.deleteJobProfile.bind(controller) as any);

router.post('/cost-centers', controller.createCostCenter.bind(controller) as any);
router.get('/cost-centers', controller.getCostCenters.bind(controller) as any);
router.get('/cost-centers/:id', controller.getCostCenterById.bind(controller) as any);
router.put('/cost-centers/:id', controller.updateCostCenter.bind(controller) as any);
router.delete('/cost-centers/:id', controller.deleteCostCenter.bind(controller) as any);

router.post('/organizational-units', controller.createOrganizationalUnit.bind(controller) as any);
router.get('/organizational-units', controller.getOrganizationalUnits.bind(controller) as any);
router.get('/organizational-units/:id', controller.getOrganizationalUnitById.bind(controller) as any);
router.put('/organizational-units/:id', controller.updateOrganizationalUnit.bind(controller) as any);
router.delete('/organizational-units/:id', controller.deleteOrganizationalUnit.bind(controller) as any);

// ==================== TIME & ATTENDANCE ROUTES ====================
router.post('/shifts', controller.createShift.bind(controller) as any);
router.get('/shifts', controller.getShifts.bind(controller) as any);
router.get('/shifts/:id', controller.getShiftById.bind(controller) as any);
router.put('/shifts/:id', controller.updateShift.bind(controller) as any);
router.delete('/shifts/:id', controller.deleteShift.bind(controller) as any);

router.post('/rosters', controller.createRoster.bind(controller) as any);
router.get('/rosters', controller.getRosters.bind(controller) as any);
router.get('/rosters/:id', controller.getRosterById.bind(controller) as any);
router.put('/rosters/:id', controller.updateRoster.bind(controller) as any);
router.delete('/rosters/:id', controller.deleteRoster.bind(controller) as any);

// ==================== SERVICE CENTER ROUTES ====================
router.post('/service-requests', controller.createServiceRequest.bind(controller) as any);
router.get('/service-requests', controller.getServiceRequests.bind(controller) as any);
router.get('/service-requests/:id', controller.getServiceRequestById.bind(controller) as any);
router.put('/service-requests/:id', controller.updateServiceRequest.bind(controller) as any);
router.post('/service-requests/:requestId/comments', controller.addServiceRequestComment.bind(controller) as any);

// ==================== TRAVEL MANAGEMENT ROUTES ====================
router.post('/travel-requests', controller.createTravelRequest.bind(controller) as any);
router.get('/travel-requests', controller.getTravelRequests.bind(controller) as any);
router.get('/travel-requests/:id', controller.getTravelRequestById.bind(controller) as any);
router.put('/travel-requests/:id', controller.updateTravelRequest.bind(controller) as any);
router.delete('/travel-requests/:id', controller.deleteTravelRequest.bind(controller) as any);

router.post('/travel-expenses', controller.createTravelExpense.bind(controller) as any);
router.get('/travel-expenses', controller.getTravelExpenses.bind(controller) as any);
router.get('/travel-expenses/:id', controller.getTravelExpenseById.bind(controller) as any);
router.put('/travel-expenses/:id', controller.updateTravelExpense.bind(controller) as any);
router.delete('/travel-expenses/:id', controller.deleteTravelExpense.bind(controller) as any);

router.post('/travel-advances', controller.createTravelAdvance.bind(controller) as any);
router.get('/travel-advances', controller.getTravelAdvances.bind(controller) as any);
router.get('/travel-advances/:id', controller.getTravelAdvanceById.bind(controller) as any);
router.put('/travel-advances/:id', controller.updateTravelAdvance.bind(controller) as any);
router.delete('/travel-advances/:id', controller.deleteTravelAdvance.bind(controller) as any);

router.post('/roster-shifts', controller.createRosterShift.bind(controller) as any);
router.get('/roster-shifts', controller.getRosterShifts.bind(controller) as any);
router.get('/roster-shifts/:id', controller.getRosterShiftById.bind(controller) as any);
router.put('/roster-shifts/:id', controller.updateRosterShift.bind(controller) as any);
router.delete('/roster-shifts/:id', controller.deleteRosterShift.bind(controller) as any);

export default router;

