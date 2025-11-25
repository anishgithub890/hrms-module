import { Response } from 'express';
import { CurrencyManagementService } from '../services/currency-management.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';

const currencyManagementService = new CurrencyManagementService();

export class CurrencyManagementController {
  // Get all available currencies
  getCurrencies = asyncHandler(async (req: AuthRequest, res: Response) => {
    const companyId = req.user?.companyId;
    const currencies = await currencyManagementService.getCurrencies(companyId);

    res.json({
      success: true,
      data: currencies,
    });
  });

  // Initialize default currencies (admin only)
  initializeCurrencies = asyncHandler(async (req: AuthRequest, res: Response) => {
    await currencyManagementService.initializeDefaultCurrencies();

    res.json({
      success: true,
      message: 'Default currencies initialized successfully',
    });
  });

  // Create or update currency (admin only)
  upsertCurrency = asyncHandler(async (req: AuthRequest, res: Response) => {
    const currency = await currencyManagementService.upsertCurrency(req.body);

    res.json({
      success: true,
      data: currency,
    });
  });

  // Toggle currency for company
  toggleCurrency = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { currencyCode } = req.params;
    const { isEnabled } = req.body;
    const companyId = req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'Company ID is required',
      });
    }

    const currency = await currencyManagementService.toggleCurrencyForCompany(
      currencyCode,
      companyId,
      isEnabled
    );

    res.json({
      success: true,
      data: currency,
    });
  });

  // Update display order
  updateDisplayOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { currencyCode } = req.params;
    const { displayOrder } = req.body;
    const companyId = req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'Company ID is required',
      });
    }

    const currency = await currencyManagementService.updateDisplayOrder(
      currencyCode,
      companyId,
      displayOrder
    );

    res.json({
      success: true,
      data: currency,
    });
  });
}

