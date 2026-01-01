import { Router } from 'express';
import { SuperAdminController, SettingsController, CurrencyExchangeRateController } from '../controllers/super-admin.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const superAdminController = new SuperAdminController();
const settingsController = new SettingsController();
const currencyExchangeRateController = new CurrencyExchangeRateController();

router.use(authenticate);

// System Statistics
router.get('/stats', superAdminController.getSystemStats.bind(superAdminController) as any);

// User Management
router.get('/users', superAdminController.getAllUsers.bind(superAdminController) as any);
router.get('/users/:id', superAdminController.getUserById.bind(superAdminController) as any);
router.post('/users', superAdminController.createUser.bind(superAdminController) as any);
router.put('/users/:id', superAdminController.updateUser.bind(superAdminController) as any);
router.delete('/users/:id', superAdminController.deleteUser.bind(superAdminController) as any);

// Role Management
router.get('/roles', superAdminController.getAllRoles.bind(superAdminController) as any);

// Permission Management
router.get('/permissions', superAdminController.getAllPermissions.bind(superAdminController) as any);

// Get roles for a specific company
router.get('/company-roles', superAdminController.getCompanyRoles.bind(superAdminController) as any);

// Settings Management
router.get('/settings', settingsController.getSystemSettings.bind(settingsController) as any);
router.get('/settings/health', settingsController.getSystemHealth.bind(settingsController) as any);
router.get('/settings/logs', settingsController.getSystemLogsSummary.bind(settingsController) as any);
router.get('/settings/database-stats', settingsController.getDatabaseStats.bind(settingsController) as any);

// Currency Exchange Rate Management (Super Admin only)
router.get('/exchange-rates', currencyExchangeRateController.getAllExchangeRates.bind(currencyExchangeRateController) as any);
router.get('/exchange-rates/:id', currencyExchangeRateController.getExchangeRateById.bind(currencyExchangeRateController) as any);
router.post('/exchange-rates', currencyExchangeRateController.createExchangeRate.bind(currencyExchangeRateController) as any);
router.put('/exchange-rates/:id', currencyExchangeRateController.updateExchangeRate.bind(currencyExchangeRateController) as any);
router.delete('/exchange-rates/:id', currencyExchangeRateController.deleteExchangeRate.bind(currencyExchangeRateController) as any);
router.get('/companies', currencyExchangeRateController.getAllCompaniesForDropdown.bind(currencyExchangeRateController) as any);

// Audit Logs Management (Super Admin only)
router.get('/audit-logs', superAdminController.getAllAuditLogs.bind(superAdminController) as any);

// License Management (Super Admin only)
router.get('/licenses', superAdminController.getCompaniesWithLicenses.bind(superAdminController) as any);

// Login/Logout History (Super Admin only)
router.get('/login-history', superAdminController.getLoginHistory.bind(superAdminController) as any);
router.get('/login-analytics', superAdminController.getLoginAnalytics.bind(superAdminController) as any);

export default router;

