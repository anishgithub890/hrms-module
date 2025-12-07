import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { QuoteManagementController } from '../controllers/quote-management.controller';

const router = Router();
const controller = new QuoteManagementController();

router.use(authenticate);

// Quote Versions
router.post('/:quoteId/versions', controller.createQuoteVersion.bind(controller) as any);
router.get('/:quoteId/versions', controller.getQuoteVersions.bind(controller) as any);

export default router;

