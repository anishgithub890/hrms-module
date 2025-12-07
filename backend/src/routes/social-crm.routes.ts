import { Router } from 'express';
import { SocialCRMController } from '../controllers/social-crm.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new SocialCRMController();

router.use(authenticate);

// Social Profiles
router.post('/profiles', controller.createSocialProfile.bind(controller) as any);
router.get('/profiles', controller.getSocialProfiles.bind(controller) as any);
router.get('/profiles/:id', controller.getSocialProfileById.bind(controller) as any);
router.put('/profiles/:id', controller.updateSocialProfile.bind(controller) as any);
router.delete('/profiles/:id', controller.deleteSocialProfile.bind(controller) as any);

// Social Interactions
router.post('/interactions', controller.createSocialInteraction.bind(controller) as any);
router.get('/interactions', controller.getSocialInteractions.bind(controller) as any);
router.get('/interactions/:id', controller.getSocialInteractionById.bind(controller) as any);
router.put('/interactions/:id', controller.updateSocialInteraction.bind(controller) as any);
router.delete('/interactions/:id', controller.deleteSocialInteraction.bind(controller) as any);

export default router;

