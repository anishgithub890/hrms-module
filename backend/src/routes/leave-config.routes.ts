import { Router } from 'express';
import { LeaveConfigController } from '../controllers/leave-config.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const leaveConfigController = new LeaveConfigController();

// All routes require authentication
router.use(authenticate);

// Get leave configuration
router.get('/', leaveConfigController.getConfig);

// Update leave configuration (requires leave config permission)
router.put('/', checkPermission('hrms:leave:config'), leaveConfigController.updateConfig);

// Accrue annual leave for employee
router.post('/accrue/:employeeId', checkPermission('hrms:leave:config'), leaveConfigController.accrueAnnualLeave);

export default router;

