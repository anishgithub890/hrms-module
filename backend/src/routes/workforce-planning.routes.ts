import { Router } from 'express';
import { WorkforcePlanningController } from '../controllers/workforce-planning.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new WorkforcePlanningController();

router.use(authenticate);

// Workforce Plans
router.post('/', controller.createWorkforcePlan.bind(controller) as any);
router.get('/', controller.getWorkforcePlans.bind(controller) as any);
router.get('/:id', controller.getWorkforcePlanById.bind(controller) as any);
router.put('/:id', controller.updateWorkforcePlan.bind(controller) as any);
router.delete('/:id', controller.deleteWorkforcePlan.bind(controller) as any);

// Workforce Plan Positions
router.post('/:planId/positions', controller.addWorkforcePlanPosition.bind(controller) as any);
router.get('/:planId/positions', controller.getWorkforcePlanPositions.bind(controller) as any);
router.put('/positions/:id', controller.updateWorkforcePlanPosition.bind(controller) as any);
router.delete('/positions/:id', controller.deleteWorkforcePlanPosition.bind(controller) as any);

// Workforce Budgets
router.post('/:planId/budgets', controller.addWorkforceBudget.bind(controller) as any);
router.get('/:planId/budgets', controller.getWorkforceBudgets.bind(controller) as any);
router.put('/budgets/:id', controller.updateWorkforceBudget.bind(controller) as any);
router.delete('/budgets/:id', controller.deleteWorkforceBudget.bind(controller) as any);

export default router;

