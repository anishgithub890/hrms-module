import { Router } from 'express';
import { ContingentWorkforceController } from '../controllers/contingent-workforce.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new ContingentWorkforceController();

router.use(authenticate);

// Contingent Workers
router.post('/workers', controller.createContingentWorker.bind(controller) as any);
router.get('/workers', controller.getContingentWorkers.bind(controller) as any);
router.get('/workers/:id', controller.getContingentWorkerById.bind(controller) as any);
router.put('/workers/:id', controller.updateContingentWorker.bind(controller) as any);
router.delete('/workers/:id', controller.deleteContingentWorker.bind(controller) as any);

// Contingent Timesheets
router.post('/timesheets', controller.createContingentTimesheet.bind(controller) as any);
router.get('/timesheets', controller.getContingentTimesheets.bind(controller) as any);
router.get('/timesheets/:id', controller.getContingentTimesheetById.bind(controller) as any);
router.put('/timesheets/:id', controller.updateContingentTimesheet.bind(controller) as any);
router.delete('/timesheets/:id', controller.deleteContingentTimesheet.bind(controller) as any);

// Contingent Timesheet Entries
router.post('/timesheets/:timesheetId/entries', controller.addContingentTimesheetEntry.bind(controller) as any);
router.get('/timesheets/:timesheetId/entries', controller.getContingentTimesheetEntries.bind(controller) as any);
router.put('/timesheet-entries/:id', controller.updateContingentTimesheetEntry.bind(controller) as any);
router.delete('/timesheet-entries/:id', controller.deleteContingentTimesheetEntry.bind(controller) as any);

// Contingent Payments
router.post('/payments', controller.createContingentPayment.bind(controller) as any);
router.get('/payments', controller.getContingentPayments.bind(controller) as any);
router.get('/payments/:id', controller.getContingentPaymentById.bind(controller) as any);
router.put('/payments/:id', controller.updateContingentPayment.bind(controller) as any);
router.delete('/payments/:id', controller.deleteContingentPayment.bind(controller) as any);

export default router;

