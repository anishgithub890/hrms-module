import { Router } from 'express';
import { TwoFactorController } from '../controllers/twoFactor.controller';
import { authenticate } from '../middleware/auth';
import { body } from 'express-validator';
import { validate } from '../utils/validation';

const router = Router();
const twoFactorController = new TwoFactorController();

// Generate 2FA secret and QR code
router.get('/generate-secret', authenticate, twoFactorController.generateSecret.bind(twoFactorController) as any);

// Enable 2FA
router.post(
  '/enable',
  authenticate,
  [body('code').notEmpty().withMessage('2FA code is required')],
  validate,
  twoFactorController.enable2FA.bind(twoFactorController) as any
);

// Disable 2FA
router.post(
  '/disable',
  authenticate,
  [body('code').notEmpty().withMessage('2FA code is required')],
  validate,
  twoFactorController.disable2FA.bind(twoFactorController) as any
);

// Regenerate backup codes
router.post('/regenerate-backup-codes', authenticate, twoFactorController.regenerateBackupCodes.bind(twoFactorController) as any);

export default router;

