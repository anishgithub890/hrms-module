import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const dashboardController = new DashboardController();

router.use(authenticate);

// Templates (Super Admin only)
router.get('/templates', dashboardController.getTemplates.bind(dashboardController) as any);
router.post('/templates', dashboardController.createTemplate.bind(dashboardController) as any);
router.post('/templates/:templateId/select', dashboardController.selectTemplate.bind(dashboardController) as any);

// Company Dashboards
router.post('/', dashboardController.createDashboard.bind(dashboardController) as any);
router.get('/', dashboardController.getDashboards.bind(dashboardController) as any);
router.get('/default', dashboardController.getDefaultDashboard.bind(dashboardController) as any);
router.get('/stats', dashboardController.getStats.bind(dashboardController) as any);
router.get('/widgets/available', dashboardController.getAvailableWidgets.bind(dashboardController) as any);
router.get('/widgets/:widgetId/data', dashboardController.getWidgetData.bind(dashboardController) as any);
router.post('/:dashboardId/widgets/from-template', dashboardController.addWidgetFromTemplate.bind(dashboardController) as any);
router.get('/:id', dashboardController.getDashboardById.bind(dashboardController) as any);
router.put('/:id', dashboardController.updateDashboard.bind(dashboardController) as any);
router.put('/:id/layout', dashboardController.updateDashboardLayout.bind(dashboardController) as any);
router.delete('/:id', dashboardController.deleteDashboard.bind(dashboardController) as any);
router.post('/:id/set-default', dashboardController.setDefaultDashboard.bind(dashboardController) as any);
router.post('/:dashboardId/widgets', dashboardController.addWidget.bind(dashboardController) as any);
router.put('/:dashboardId/widgets/layout', dashboardController.updateWidgetLayout.bind(dashboardController) as any);
router.put('/widgets/:id', dashboardController.updateWidget.bind(dashboardController) as any);
router.delete('/widgets/:id', dashboardController.deleteWidget.bind(dashboardController) as any);

export default router;

