import { Router } from 'express';
import { RoleController } from '../controllers/role.controller';
import { authenticate } from '../middleware/auth';
import { body } from 'express-validator';
import { validate } from '../utils/validation';

const router = Router();
const roleController = new RoleController();

// Get all roles for company
router.get('/', authenticate, roleController.getRoles.bind(roleController) as any);

// Get permissions
router.get('/permissions', authenticate, roleController.getPermissions.bind(roleController) as any);

// Get role by ID
router.get('/:id', authenticate, roleController.getRoleById.bind(roleController) as any);

// Create role
router.post(
  '/',
  authenticate,
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Role name is required'),
    body('slug').optional().trim(),
    body('description').optional().trim(),
    body('permissionIds').optional().isArray().withMessage('Permission IDs must be an array'),
  ],
  validate,
  roleController.createRole.bind(roleController) as any
);

// Update role
router.put(
  '/:id',
  authenticate,
  [
    body('name').optional().trim().isLength({ min: 2 }).withMessage('Role name must be at least 2 characters'),
    body('slug').optional().trim().isLength({ min: 2 }).withMessage('Role slug must be at least 2 characters'),
    body('description').optional().trim(),
    body('permissionIds').optional().isArray().withMessage('Permission IDs must be an array'),
  ],
  validate,
  roleController.updateRole.bind(roleController) as any
);

// Delete role
router.delete('/:id', authenticate, roleController.deleteRole.bind(roleController) as any);

export default router;

