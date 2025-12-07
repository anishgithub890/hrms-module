import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { ContractManagementController } from '../controllers/contract-management.controller';

const router = Router();
const controller = new ContractManagementController();

router.use(authenticate);

// Contract Line Items
router.post('/:contractId/line-items', controller.addContractLineItem.bind(controller) as any);
router.delete('/line-items/:id', controller.removeContractLineItem.bind(controller) as any);

// Contract Renewals
router.post('/:contractId/renewals', controller.createContractRenewal.bind(controller) as any);
router.get('/:contractId/renewals', controller.getContractRenewals.bind(controller) as any);

// Contract Amendments
router.post('/:contractId/amendments', controller.createContractAmendment.bind(controller) as any);
router.get('/:contractId/amendments', controller.getContractAmendments.bind(controller) as any);

export default router;

