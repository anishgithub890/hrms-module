import { Router } from 'express';
import { EditLogController } from '../controllers/edit-log.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const editLogController = new EditLogController();

router.use(authenticate);

// Get edit logs for a specific entity
router.get(
  '/entities/:entityType/:entityId',
  checkPermission('admin:permissions:read'),
  editLogController.getEntityLogs.bind(editLogController) as any
);

// Get all edit logs for company
router.get(
  '/',
  checkPermission('admin:permissions:read'),
  editLogController.getCompanyLogs.bind(editLogController) as any
);

// Get specific edit log
router.get(
  '/:id',
  checkPermission('admin:permissions:read'),
  editLogController.getLogById.bind(editLogController) as any
);

export default router;

