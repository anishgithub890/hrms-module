import { Router } from 'express';
import { SessionController } from '../controllers/session.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const sessionController = new SessionController();

// Get user sessions
router.get('/', authenticate, sessionController.getSessions.bind(sessionController) as any);

// Revoke a specific session
router.delete('/:sessionId', authenticate, sessionController.revokeSession.bind(sessionController) as any);

// Revoke all other sessions (keep current)
router.delete('/others/revoke', authenticate, sessionController.revokeAllOtherSessions.bind(sessionController) as any);

// Revoke all sessions
router.delete('/all/revoke', authenticate, sessionController.revokeAllSessions.bind(sessionController) as any);

export default router;

