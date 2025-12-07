import { Router } from 'express';
import { CRMAnalyticsController } from '../controllers/crm-analytics.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new CRMAnalyticsController();

router.use(authenticate);

// CRM Reports
router.post('/reports', controller.createCrmReport.bind(controller) as any);
router.get('/reports', controller.getCrmReports.bind(controller) as any);
router.get('/reports/:id', controller.getCrmReportById.bind(controller) as any);
router.put('/reports/:id', controller.updateCrmReport.bind(controller) as any);
router.delete('/reports/:id', controller.deleteCrmReport.bind(controller) as any);

// CRM Dashboards
router.post('/dashboards', controller.createCrmDashboard.bind(controller) as any);
router.get('/dashboards', controller.getCrmDashboards.bind(controller) as any);
router.get('/dashboards/:id', controller.getCrmDashboardById.bind(controller) as any);
router.put('/dashboards/:id', controller.updateCrmDashboard.bind(controller) as any);
router.delete('/dashboards/:id', controller.deleteCrmDashboard.bind(controller) as any);

// CRM Dashboard Widgets
router.post('/dashboards/:dashboardId/widgets', controller.createCrmDashboardWidget.bind(controller) as any);
router.get('/dashboards/:dashboardId/widgets', controller.getCrmDashboardWidgets.bind(controller) as any);
router.get('/widgets/:id', controller.getCrmDashboardWidgetById.bind(controller) as any);
router.put('/widgets/:id', controller.updateCrmDashboardWidget.bind(controller) as any);
router.delete('/widgets/:id', controller.deleteCrmDashboardWidget.bind(controller) as any);

export default router;

