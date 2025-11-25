import { Router } from 'express';
import { LeaveTypeController } from '../controllers/leave-type.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const leaveTypeController = new LeaveTypeController();

// All routes require authentication
router.use(authenticate);

// Get leave types (all users)
router.get('/', leaveTypeController.getLeaveTypes);

// Create, update, delete (company admin only)
router.post('/', checkPermission('manage_company'), leaveTypeController.createLeaveType);
router.put('/:id', checkPermission('manage_company'), leaveTypeController.updateLeaveType);
router.delete('/:id', checkPermission('manage_company'), leaveTypeController.deleteLeaveType);

export default router;

