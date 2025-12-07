import { Router } from 'express';
import { LeadScoringRoutingController } from '../controllers/lead-scoring-routing.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new LeadScoringRoutingController();

router.use(authenticate);

// Lead Scoring Rules
router.post('/scoring-rules', controller.createLeadScoringRule.bind(controller) as any);
router.get('/scoring-rules', controller.getLeadScoringRules.bind(controller) as any);
router.get('/scoring-rules/:id', controller.getLeadScoringRuleById.bind(controller) as any);
router.put('/scoring-rules/:id', controller.updateLeadScoringRule.bind(controller) as any);
router.delete('/scoring-rules/:id', controller.deleteLeadScoringRule.bind(controller) as any);

// Lead Routing Rules
router.post('/routing-rules', controller.createLeadRoutingRule.bind(controller) as any);
router.get('/routing-rules', controller.getLeadRoutingRules.bind(controller) as any);
router.get('/routing-rules/:id', controller.getLeadRoutingRuleById.bind(controller) as any);
router.put('/routing-rules/:id', controller.updateLeadRoutingRule.bind(controller) as any);
router.delete('/routing-rules/:id', controller.deleteLeadRoutingRule.bind(controller) as any);

export default router;

