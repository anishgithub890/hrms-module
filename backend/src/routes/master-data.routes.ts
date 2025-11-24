import { Router } from 'express';
import { MasterDataController } from '../controllers/master-data.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const masterDataController = new MasterDataController();

router.use(authenticate);

// Activity Sources
router.post('/activity-sources', masterDataController.createActivitySource.bind(masterDataController) as any);
router.get('/activity-sources', masterDataController.getActivitySources.bind(masterDataController) as any);
router.put('/activity-sources/:id', masterDataController.updateActivitySource.bind(masterDataController) as any);
router.delete('/activity-sources/:id', masterDataController.deleteActivitySource.bind(masterDataController) as any);

// Statuses
router.post('/statuses', masterDataController.createStatus.bind(masterDataController) as any);
router.get('/statuses', masterDataController.getStatuses.bind(masterDataController) as any);
router.put('/statuses/:id', masterDataController.updateStatus.bind(masterDataController) as any);
router.delete('/statuses/:id', masterDataController.deleteStatus.bind(masterDataController) as any);

// Custom Fields
router.post('/custom-fields', masterDataController.createCustomField.bind(masterDataController) as any);
router.get('/custom-fields', masterDataController.getCustomFields.bind(masterDataController) as any);
router.put('/custom-fields/:id', masterDataController.updateCustomField.bind(masterDataController) as any);
router.delete('/custom-fields/:id', masterDataController.deleteCustomField.bind(masterDataController) as any);

export default router;

