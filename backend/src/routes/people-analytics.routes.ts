import { Router } from 'express';
import { PeopleAnalyticsController } from '../controllers/people-analytics.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new PeopleAnalyticsController();

router.use(authenticate);

// People Analytics Reports
router.post('/reports', controller.createPeopleAnalyticsReport.bind(controller) as any);
router.get('/reports', controller.getPeopleAnalyticsReports.bind(controller) as any);
router.get('/reports/:id', controller.getPeopleAnalyticsReportById.bind(controller) as any);
router.put('/reports/:id', controller.updatePeopleAnalyticsReport.bind(controller) as any);
router.delete('/reports/:id', controller.deletePeopleAnalyticsReport.bind(controller) as any);

// People Analytics Dashboards
router.post('/dashboards', controller.createPeopleAnalyticsDashboard.bind(controller) as any);
router.get('/dashboards', controller.getPeopleAnalyticsDashboards.bind(controller) as any);
router.get('/dashboards/:id', controller.getPeopleAnalyticsDashboardById.bind(controller) as any);
router.put('/dashboards/:id', controller.updatePeopleAnalyticsDashboard.bind(controller) as any);
router.delete('/dashboards/:id', controller.deletePeopleAnalyticsDashboard.bind(controller) as any);

// People Analytics Widgets
router.post('/dashboards/:dashboardId/widgets', controller.createPeopleAnalyticsWidget.bind(controller) as any);
router.get('/dashboards/:dashboardId/widgets', controller.getPeopleAnalyticsWidgets.bind(controller) as any);
router.get('/widgets/:id', controller.getPeopleAnalyticsWidgetById.bind(controller) as any);
router.put('/widgets/:id', controller.updatePeopleAnalyticsWidget.bind(controller) as any);
router.delete('/widgets/:id', controller.deletePeopleAnalyticsWidget.bind(controller) as any);

export default router;

