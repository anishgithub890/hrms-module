import { Router } from 'express';
import { CampaignController } from '../controllers/campaign.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const campaignController = new CampaignController();

router.use(authenticate);

// Campaign CRUD
router.post('/', campaignController.createCampaign.bind(campaignController) as any);
router.get('/', campaignController.getCampaigns.bind(campaignController) as any);
router.get('/:id', campaignController.getCampaignById.bind(campaignController) as any);
router.put('/:id', campaignController.updateCampaign.bind(campaignController) as any);
router.delete('/:id', campaignController.deleteCampaign.bind(campaignController) as any);

// Campaign Members
router.post('/:campaignId/members', campaignController.addCampaignMember.bind(campaignController) as any);
router.get('/:campaignId/members', campaignController.getCampaignMembers.bind(campaignController) as any);
router.delete('/:campaignId/members', campaignController.removeCampaignMember.bind(campaignController) as any);

export default router;

