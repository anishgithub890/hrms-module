import { Router } from 'express';
import authRoutes from './auth.routes';
import crmRoutes from './crm.routes';
import hrmsRoutes from './hrms.routes';
import dashboardRoutes from './dashboard.routes';
import kanbanRoutes from './kanban.routes';
import importExportRoutes from './import-export.routes';
import paymentRoutes from './payment.routes';
import masterDataRoutes from './master-data.routes';
import editLogRoutes from './edit-log.routes';
import companyRoutes from './company.routes';

const router = Router();

// API Routes
router.use('/auth', authRoutes);
router.use('/crm', crmRoutes);
router.use('/hrms', hrmsRoutes);
router.use('/dashboards', dashboardRoutes);
router.use('/kanban', kanbanRoutes);
router.use('/import-export', importExportRoutes);
router.use('/payments', paymentRoutes);
router.use('/master-data', masterDataRoutes);
router.use('/edit-logs', editLogRoutes);
router.use('/company', companyRoutes);

export default router;

