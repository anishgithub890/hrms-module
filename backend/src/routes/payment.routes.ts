import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const paymentController = new PaymentController();

router.use(authenticate);

router.post('/invoices', paymentController.createInvoice.bind(paymentController) as any);
router.get('/invoices', paymentController.getInvoices.bind(paymentController) as any);
router.get('/invoices/:id', paymentController.getInvoiceById.bind(paymentController) as any);
router.put('/invoices/:id', paymentController.updateInvoice.bind(paymentController) as any);
router.delete('/invoices/:id', paymentController.deleteInvoice.bind(paymentController) as any);
router.post('/payments', paymentController.createPayment.bind(paymentController) as any);
router.get('/payments', paymentController.getPayments.bind(paymentController) as any);
router.put('/payments/:id/status', paymentController.updatePaymentStatus.bind(paymentController) as any);

export default router;

