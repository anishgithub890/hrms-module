import { Router } from 'express';
import { OpportunityController } from '../controllers/opportunity.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const opportunityController = new OpportunityController();

router.use(authenticate);

// Opportunity CRUD
router.post('/', opportunityController.createOpportunity.bind(opportunityController) as any);
router.get('/', opportunityController.getOpportunities.bind(opportunityController) as any);
router.get('/:id', opportunityController.getOpportunityById.bind(opportunityController) as any);
router.put('/:id', opportunityController.updateOpportunity.bind(opportunityController) as any);
router.delete('/:id', opportunityController.deleteOpportunity.bind(opportunityController) as any);

// Opportunity Products
router.post('/:opportunityId/products', opportunityController.addOpportunityProduct.bind(opportunityController) as any);
router.delete('/:opportunityId/products', opportunityController.removeOpportunityProduct.bind(opportunityController) as any);

// Opportunity Competitors
router.post('/:opportunityId/competitors', opportunityController.addOpportunityCompetitor.bind(opportunityController) as any);
router.delete('/competitors/:id', opportunityController.removeOpportunityCompetitor.bind(opportunityController) as any);

export default router;

