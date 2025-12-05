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
router.post('/initialize', checkPermission('admin:settings:read'), currencyManagementController.initializeCurrencies);
router.post('/manage', checkPermission('admin:settings:read'), currencyManagementController.upsertCurrency);
router.put('/:currencyCode/toggle', currencyManagementController.toggleCurrency);
router.put('/:currencyCode/order', currencyManagementController.updateDisplayOrder);

// Exchange Rates
router.get('/rate', currencyController.getExchangeRate);
router.post('/convert', currencyController.convertCurrency);
router.get('/rates', currencyController.getExchangeRates);
router.post('/rate', checkPermission('admin:settings:read'), currencyController.upsertExchangeRate);
router.post('/fetch-latest', checkPermission('admin:settings:read'), currencyController.fetchLatestRates);

export default router;

