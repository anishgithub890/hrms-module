import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';
import { body } from 'express-validator';
import { validate, emailRule, passwordRule } from '../utils/validation';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

const router = Router();
const authController = new AuthController();

// Configure Google OAuth Strategy (only if credentials are provided)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/v1/auth/google/callback',
      },
      async (_accessToken, _refreshToken, profile, done) => {
        return done(null, profile);
      }
    )
  );
} else {
  console.warn('⚠️  Google OAuth credentials not configured. Google login will be disabled.');
}

// Register
router.post(
  '/register',
  authLimiter,
  [
    emailRule,
    passwordRule,
    body('firstName').trim().isLength({ min: 2 }).withMessage('First name is required'),
    body('lastName').trim().isLength({ min: 2 }).withMessage('Last name is required'),
    body('companyId').notEmpty().withMessage('Company ID is required'),
    body('roleId').notEmpty().withMessage('Role ID is required'),
  ],
  validate,
  authController.register.bind(authController) as any
);

// Login
router.post(
  '/login',
  authLimiter,
  [
    emailRule,
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  authController.login.bind(authController) as any
);

// Google OAuth (only available if credentials are configured)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  router.get(
    '/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
  );

  router.get(
    '/google/callback',
    passport.authenticate('google', { session: false }),
    authController.googleCallback.bind(authController) as any
  );
} else {
  // Return error if Google OAuth is not configured
  router.get('/google', (_req, res) => {
    res.status(503).json({ 
      success: false, 
      error: 'Google OAuth is not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file.' 
    });
  });

  router.get('/google/callback', (_req, res) => {
    res.status(503).json({ 
      success: false, 
      error: 'Google OAuth is not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file.' 
    });
  });
}

// Refresh Token
router.post(
  '/refresh',
  [
    body('refreshToken').notEmpty().withMessage('Refresh token is required'),
  ],
  validate,
  authController.refreshToken.bind(authController) as any
);

// Logout
router.post('/logout', authenticate, authController.logout.bind(authController) as any);

// Get current user
router.get('/me', authenticate, authController.me.bind(authController) as any);

// Get company users
router.get('/company-users', authenticate, authController.getCompanyUsers.bind(authController) as any);

// Get company roles
router.get('/company-roles', authenticate, authController.getCompanyRoles.bind(authController) as any);

// Create user (Company Admin only)
router.post(
  '/users',
  authenticate,
  [
    emailRule,
    passwordRule,
    body('firstName').trim().isLength({ min: 2 }).withMessage('First name is required'),
    body('lastName').trim().isLength({ min: 2 }).withMessage('Last name is required'),
    body('phone').optional().trim(),
    body('roleId').notEmpty().withMessage('Role ID is required'),
  ],
  validate,
  authController.createUser.bind(authController) as any
);

// Update profile
router.put(
  '/profile',
  authenticate,
  [
    body('firstName').optional().trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
    body('lastName').optional().trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
    body('phone').optional().trim(),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  authController.updateProfile.bind(authController) as any
);

// Update user status (Company Admin only)
router.put(
  '/users/:userId/status',
  authenticate,
  [
    body('isActive').isBoolean().withMessage('isActive must be a boolean'),
  ],
  validate,
  authController.updateUserStatus.bind(authController) as any
);

export default router;

