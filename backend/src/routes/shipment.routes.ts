import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { ShipmentController } from '../controllers/shipment.controller';

const router = Router();
const controller = new ShipmentController();

router.use(authenticate);

router.post('/', controller.createShipment.bind(controller) as any);
router.get('/', controller.getShipments.bind(controller) as any);
router.get('/:id', controller.getShipmentById.bind(controller) as any);
router.put('/:id', controller.updateShipment.bind(controller) as any);
router.delete('/:id', controller.deleteShipment.bind(controller) as any);

// Shipment Items
router.post('/:shipmentId/items', controller.addShipmentItem.bind(controller) as any);
router.delete('/items/:id', controller.removeShipmentItem.bind(controller) as any);

export default router;

