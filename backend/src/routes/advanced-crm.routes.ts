import { Router } from 'express';
import { AdvancedCRMController } from '../controllers/advanced-crm.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new AdvancedCRMController();

router.use(authenticate);

// ==================== SALES ORDER ROUTES ====================
router.post('/sales-orders', controller.createSalesOrder.bind(controller) as any);
router.get('/sales-orders', controller.getSalesOrders.bind(controller) as any);
router.get('/sales-orders/:id', controller.getSalesOrderById.bind(controller) as any);
router.put('/sales-orders/:id', controller.updateSalesOrder.bind(controller) as any);
router.delete('/sales-orders/:id', controller.deleteSalesOrder.bind(controller) as any);
router.post('/sales-orders/:orderId/line-items', controller.addSalesOrderLineItem.bind(controller) as any);
router.delete('/sales-orders/line-items/:id', controller.removeSalesOrderLineItem.bind(controller) as any);

// ==================== QUOTE ROUTES ====================
router.post('/quotes', controller.createQuote.bind(controller) as any);
router.get('/quotes', controller.getQuotes.bind(controller) as any);
router.get('/quotes/:id', controller.getQuoteById.bind(controller) as any);
router.put('/quotes/:id', controller.updateQuote.bind(controller) as any);
router.delete('/quotes/:id', controller.deleteQuote.bind(controller) as any);
router.post('/quotes/:quoteId/line-items', controller.addQuoteLineItem.bind(controller) as any);
router.delete('/quotes/line-items/:id', controller.removeQuoteLineItem.bind(controller) as any);

// ==================== CONTRACT ROUTES ====================
router.post('/contracts', controller.createContract.bind(controller) as any);
router.get('/contracts', controller.getContracts.bind(controller) as any);
router.get('/contracts/:id', controller.getContractById.bind(controller) as any);
router.put('/contracts/:id', controller.updateContract.bind(controller) as any);
router.delete('/contracts/:id', controller.deleteContract.bind(controller) as any);

// ==================== CASE ROUTES ====================
router.post('/cases', controller.createCase.bind(controller) as any);
router.get('/cases', controller.getCases.bind(controller) as any);
router.get('/cases/:id', controller.getCaseById.bind(controller) as any);
router.put('/cases/:id', controller.updateCase.bind(controller) as any);
router.delete('/cases/:id', controller.deleteCase.bind(controller) as any);
router.post('/cases/:caseId/comments', controller.addCaseComment.bind(controller) as any);
router.delete('/cases/comments/:id', controller.removeCaseComment.bind(controller) as any);

export default router;

