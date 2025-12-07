import { Router } from 'express';
import { SalesProcessController } from '../controllers/sales-process.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new SalesProcessController();

router.use(authenticate);

// Sales Process
router.post('/', controller.createSalesProcess.bind(controller) as any);
router.get('/', controller.getSalesProcesses.bind(controller) as any);
router.get('/:id', controller.getSalesProcessById.bind(controller) as any);
router.put('/:id', controller.updateSalesProcess.bind(controller) as any);
router.delete('/:id', controller.deleteSalesProcess.bind(controller) as any);

// Sales Process Stages
router.post('/:processId/stages', controller.createSalesProcessStage.bind(controller) as any);
router.get('/:processId/stages', controller.getSalesProcessStages.bind(controller) as any);
router.get('/stages/:id', controller.getSalesProcessStageById.bind(controller) as any);
router.put('/stages/:id', controller.updateSalesProcessStage.bind(controller) as any);
router.delete('/stages/:id', controller.deleteSalesProcessStage.bind(controller) as any);

export default router;

