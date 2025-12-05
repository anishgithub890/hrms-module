import { Router } from 'express';
import authRoutes from './auth.routes';
import crmRoutes from './crm.routes';
import hrmsRoutes from './hrms.routes';
import currencyRoutes from './currency.routes';
import payrollConfigRoutes from './payroll-config.routes';
import leaveConfigRoutes from './leave-config.routes';
import leaveTypeRoutes from './leave-type.routes';
import dashboardRoutes from './dashboard.routes';
import kanbanRoutes from './kanban.routes';
import importExportRoutes from './import-export.routes';
import paymentRoutes from './payment.routes';
import masterDataRoutes from './master-data.routes';
import editLogRoutes from './edit-log.routes';
import companyRoutes from './company.routes';
import roleRoutes from './role.routes';
import permissionRoutes from './permission.routes';
import twoFactorRoutes from './twoFactor.routes';
import sessionRoutes from './session.routes';
import notificationRoutes from './notification.routes';
import apiKeyRoutes from './api-key.routes';
import superAdminRoutes from './super-admin.routes';

const router = Router();

// API Routes
router.use('/auth', authRoutes);
router.use('/crm', crmRoutes);
router.use('/hrms', hrmsRoutes);
router.use('/currency', currencyRoutes);
router.use('/payroll-config', payrollConfigRoutes);
router.use('/leave-config', leaveConfigRoutes);
router.use('/leave-types', leaveTypeRoutes);
router.use('/dashboards', dashboardRoutes);
router.use('/kanban', kanbanRoutes);
router.use('/import-export', importExportRoutes);
router.use('/payments', paymentRoutes);
router.use('/master-data', masterDataRoutes);
router.use('/edit-logs', editLogRoutes);
router.use('/company', companyRoutes);
router.use('/roles', roleRoutes);
router.use('/permissions', permissionRoutes);
router.use('/two-factor', twoFactorRoutes);
router.use('/sessions', sessionRoutes);
router.use('/notifications', notificationRoutes);
router.use('/api-keys', apiKeyRoutes);
router.use('/super-admin', superAdminRoutes);

export default router;

