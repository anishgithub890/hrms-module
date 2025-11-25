import { Router } from 'express';
import { PayrollConfigController } from '../controllers/payroll-config.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const payrollConfigController = new PayrollConfigController();

// All routes require authentication
router.use(authenticate);

// Get configuration for a country
router.get('/:countryCode', payrollConfigController.getConfig);

// Get all configurations
router.get('/', payrollConfigController.getAllConfigs);

// Create or update configuration (requires admin permission)
router.post('/', checkPermission('settings.manage'), payrollConfigController.upsertConfig);
router.put('/:countryCode', checkPermission('settings.manage'), payrollConfigController.upsertConfig);

// Calculate tax
router.post('/calculate-tax', payrollConfigController.calculateTax);

export default router;

