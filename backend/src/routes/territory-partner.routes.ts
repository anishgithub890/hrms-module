import { Router } from 'express';
import { TerritoryPartnerController } from '../controllers/territory-partner.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new TerritoryPartnerController();

router.use(authenticate);

// ==================== TERRITORY ROUTES ====================
router.post('/territories', controller.createTerritory.bind(controller) as any);
router.get('/territories', controller.getTerritories.bind(controller) as any);
router.get('/territories/:id', controller.getTerritoryById.bind(controller) as any);
router.put('/territories/:id', controller.updateTerritory.bind(controller) as any);
router.delete('/territories/:id', controller.deleteTerritory.bind(controller) as any);
router.post('/territories/assign', controller.assignTerritory.bind(controller) as any);

// ==================== PARTNER ROUTES ====================
router.post('/partners', controller.createPartner.bind(controller) as any);
router.get('/partners', controller.getPartners.bind(controller) as any);
router.get('/partners/:id', controller.getPartnerById.bind(controller) as any);
router.put('/partners/:id', controller.updatePartner.bind(controller) as any);
router.delete('/partners/:id', controller.deletePartner.bind(controller) as any);

router.post('/partner-programs', controller.createPartnerProgram.bind(controller) as any);
router.get('/partner-programs', controller.getPartnerPrograms.bind(controller) as any);

export default router;

