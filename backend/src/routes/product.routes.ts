import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new ProductController();

router.use(authenticate);

router.post('/', controller.createProduct.bind(controller) as any);
router.get('/', controller.getProducts.bind(controller) as any);
router.get('/:id', controller.getProductById.bind(controller) as any);
router.put('/:id', controller.updateProduct.bind(controller) as any);
router.delete('/:id', controller.deleteProduct.bind(controller) as any);

export default router;

