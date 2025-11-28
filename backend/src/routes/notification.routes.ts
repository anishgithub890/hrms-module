import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const notificationController = new NotificationController();

// All notification routes require authentication
router.use(authenticate);

// Get active notifications (for all users)
router.get('/active', notificationController.getActiveNotifications.bind(notificationController) as any);

// Admin routes (super admin only - checked in service)
router.post('/', notificationController.createNotification.bind(notificationController) as any);
router.get('/', notificationController.getAllNotifications.bind(notificationController) as any);
router.put('/:id', notificationController.updateNotification.bind(notificationController) as any);
router.delete('/:id', notificationController.deleteNotification.bind(notificationController) as any);

export default router;

