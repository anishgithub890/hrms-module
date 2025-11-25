import { Router } from 'express';
import { CurrencyController } from '../controllers/currency.controller';
import { CurrencyManagementController } from '../controllers/currency-management.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const currencyController = new CurrencyController();
const currencyManagementController = new CurrencyManagementController();

// All routes require authentication
router.use(authenticate);

// Currency Management
router.get('/list', currencyManagementController.getCurrencies);
router.post('/initialize', checkPermission('settings.manage'), currencyManagementController.initializeCurrencies);
router.post('/manage', checkPermission('settings.manage'), currencyManagementController.upsertCurrency);
router.put('/:currencyCode/toggle', currencyManagementController.toggleCurrency);
router.put('/:currencyCode/order', currencyManagementController.updateDisplayOrder);

// Exchange Rates
router.get('/rate', currencyController.getExchangeRate);
router.post('/convert', currencyController.convertCurrency);
router.get('/rates', currencyController.getExchangeRates);
router.post('/rate', checkPermission('settings.manage'), currencyController.upsertExchangeRate);
router.post('/fetch-latest', checkPermission('settings.manage'), currencyController.fetchLatestRates);

export default router;

