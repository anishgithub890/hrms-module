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

// Create, update, delete (requires leave config permission)
router.post('/', checkPermission('hrms:leave:config'), leaveTypeController.createLeaveType);
router.put('/:id', checkPermission('hrms:leave:config'), leaveTypeController.updateLeaveType);
router.delete('/:id', checkPermission('hrms:leave:config'), leaveTypeController.deleteLeaveType);

export default router;

