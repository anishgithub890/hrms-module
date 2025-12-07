import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { PriceBookController } from '../controllers/price-book.controller';

const router = Router();
const controller = new PriceBookController();

router.use(authenticate);

router.post('/', controller.createPriceBook.bind(controller) as any);
router.get('/', controller.getPriceBooks.bind(controller) as any);
router.get('/:id', controller.getPriceBookById.bind(controller) as any);
router.put('/:id', controller.updatePriceBook.bind(controller) as any);
router.delete('/:id', controller.deletePriceBook.bind(controller) as any);

// Price Book Entries
router.post('/:priceBookId/entries', controller.addPriceBookEntry.bind(controller) as any);
router.delete('/:priceBookId/entries', controller.removePriceBookEntry.bind(controller) as any);

// Price Book Assignments
router.post('/:priceBookId/assignments', controller.assignPriceBook.bind(controller) as any);
router.delete('/:priceBookId/assignments', controller.removePriceBookAssignment.bind(controller) as any);

export default router;

