import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { SalesForecastController } from '../controllers/sales-forecast.controller';

const router = Router();
const controller = new SalesForecastController();

router.use(authenticate);

router.post('/', controller.createSalesForecast.bind(controller) as any);
router.get('/', controller.getSalesForecasts.bind(controller) as any);
router.get('/:id', controller.getSalesForecastById.bind(controller) as any);
router.put('/:id', controller.updateSalesForecast.bind(controller) as any);
router.delete('/:id', controller.deleteSalesForecast.bind(controller) as any);

// Forecast Items
router.post('/:forecastId/items', controller.addSalesForecastItem.bind(controller) as any);
router.put('/items/:id', controller.updateSalesForecastItem.bind(controller) as any);
router.delete('/items/:id', controller.deleteSalesForecastItem.bind(controller) as any);

// Forecast Adjustments
router.post('/:forecastId/adjustments', controller.addSalesForecastAdjustment.bind(controller) as any);

export default router;

