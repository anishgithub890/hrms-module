import { Router } from 'express';
import { PermissionController } from '../controllers/permission.controller';
import { authenticate } from '../middleware/auth';
import { body } from 'express-validator';
import { validate } from '../utils/validation';

const router = Router();
const permissionController = new PermissionController();

// Get all permissions
router.get('/', authenticate, permissionController.getPermissions.bind(permissionController) as any);

// Get user permissions
router.get('/users/:userId', authenticate, permissionController.getUserPermissions.bind(permissionController) as any);

// Get user with permissions (including role permissions)
router.get('/users/:userId/details', authenticate, permissionController.getUserWithPermissions.bind(permissionController) as any);

// Update user permissions
router.put(
  '/users/:userId',
  authenticate,
  [
    body('permissionIds').isArray().withMessage('Permission IDs must be an array'),
    body('permissionIds.*').isString().withMessage('Each permission ID must be a string'),
  ],
  validate,
  permissionController.updateUserPermissions.bind(permissionController) as any
);

// Create permission (Super Admin only)
router.post(
  '/',
  authenticate,
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('slug').notEmpty().withMessage('Slug is required'),
    body('module').notEmpty().withMessage('Module is required'),
    body('description').optional().isString(),
  ],
  validate,
  permissionController.createPermission.bind(permissionController) as any
);

// Get Company Admin permissions
router.get(
  '/company-admins/:adminId',
  authenticate,
  permissionController.getCompanyAdminPermissions.bind(permissionController) as any
);

// Update Company Admin permissions (Super Admin only)
router.put(
  '/company-admins/:adminId',
  authenticate,
  [
    body('permissionIds').isArray().withMessage('Permission IDs must be an array'),
    body('permissionIds.*').isString().withMessage('Each permission ID must be a string'),
    body('companyId').notEmpty().withMessage('Company ID is required'),
  ],
  validate,
  permissionController.updateCompanyAdminPermissions.bind(permissionController) as any
);

export default router;

