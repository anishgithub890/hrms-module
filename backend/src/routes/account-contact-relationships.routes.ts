import { Router } from 'express';
import { AccountContactRelationshipsController } from '../controllers/account-contact-relationships.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new AccountContactRelationshipsController();

router.use(authenticate);

// Account Relationships
router.post('/account-relationships', controller.createAccountRelationship.bind(controller) as any);
router.get('/account-relationships', controller.getAccountRelationships.bind(controller) as any);
router.get('/account-relationships/:id', controller.getAccountRelationshipById.bind(controller) as any);
router.put('/account-relationships/:id', controller.updateAccountRelationship.bind(controller) as any);
router.delete('/account-relationships/:id', controller.deleteAccountRelationship.bind(controller) as any);

// Contact Relationships
router.post('/contact-relationships', controller.createContactRelationship.bind(controller) as any);
router.get('/contact-relationships', controller.getContactRelationships.bind(controller) as any);
router.get('/contact-relationships/:id', controller.getContactRelationshipById.bind(controller) as any);
router.put('/contact-relationships/:id', controller.updateContactRelationship.bind(controller) as any);
router.delete('/contact-relationships/:id', controller.deleteContactRelationship.bind(controller) as any);

export default router;

