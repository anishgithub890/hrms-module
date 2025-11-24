import { Router } from 'express';
import { ImportExportController, uploadMiddleware } from '../controllers/import-export.controller';
import { authenticate } from '../middleware/auth';
import { importLimiter } from '../middleware/rateLimiter';

const router = Router();
const importExportController = new ImportExportController();

router.use(authenticate);

router.post('/import', importLimiter, uploadMiddleware, importExportController.importData.bind(importExportController) as any);
router.post('/export', importLimiter, importExportController.exportData.bind(importExportController) as any);
router.get('/import-logs', importExportController.getImportLogs.bind(importExportController) as any);

export default router;

