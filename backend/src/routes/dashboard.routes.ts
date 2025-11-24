import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const dashboardController = new DashboardController();

router.use(authenticate);

router.post('/', dashboardController.createDashboard.bind(dashboardController) as any);
router.get('/', dashboardController.getDashboards.bind(dashboardController) as any);
router.get('/stats', dashboardController.getStats.bind(dashboardController) as any);
router.get('/:id', dashboardController.getDashboardById.bind(dashboardController) as any);
router.put('/:id', dashboardController.updateDashboard.bind(dashboardController) as any);
router.delete('/:id', dashboardController.deleteDashboard.bind(dashboardController) as any);
router.post('/:id/set-default', dashboardController.setDefaultDashboard.bind(dashboardController) as any);
router.post('/:dashboardId/widgets', dashboardController.addWidget.bind(dashboardController) as any);
router.put('/widgets/:id', dashboardController.updateWidget.bind(dashboardController) as any);
router.delete('/widgets/:id', dashboardController.deleteWidget.bind(dashboardController) as any);

export default router;

