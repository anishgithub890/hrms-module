import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { PartnerReferralController } from '../controllers/partner-referral.controller';

const router = Router();
const controller = new PartnerReferralController();

router.use(authenticate);

router.post('/', controller.createPartnerReferral.bind(controller) as any);
router.get('/', controller.getPartnerReferrals.bind(controller) as any);
router.put('/:id', controller.updatePartnerReferral.bind(controller) as any);
router.delete('/:id', controller.deletePartnerReferral.bind(controller) as any);

export default router;

