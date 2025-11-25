import { Request, Response } from 'express';
import { CurrencyService } from '../services/currency.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';

const currencyService = new CurrencyService();

export class CurrencyController {
  // Get exchange rate between two currencies
  getExchangeRate = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { fromCurrency, toCurrency, date } = req.query;
    const companyId = req.user?.companyId;

    if (!fromCurrency || !toCurrency) {
      return res.status(400).json({
        success: false,
        message: 'fromCurrency and toCurrency are required',
      });
    }

    const rate = await currencyService.getExchangeRate(
      fromCurrency as string,
      toCurrency as string,
      companyId,
      date ? new Date(date as string) : undefined
    );

    res.json({
      success: true,
      data: {
        fromCurrency,
        toCurrency,
        rate,
        date: date || new Date().toISOString(),
      },
    });
  });

  // Convert amount from one currency to another
  convertCurrency = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { amount, fromCurrency, toCurrency, date } = req.body;
    const companyId = req.user?.companyId;

    if (!amount || !fromCurrency || !toCurrency) {
      return res.status(400).json({
        success: false,
        message: 'amount, fromCurrency, and toCurrency are required',
      });
    }

    const convertedAmount = await currencyService.convertCurrency(
      parseFloat(amount),
      fromCurrency,
      toCurrency,
      companyId,
      date ? new Date(date) : undefined
    );

    const rate = await currencyService.getExchangeRate(
      fromCurrency,
      toCurrency,
      companyId,
      date ? new Date(date) : undefined
    );

    res.json({
      success: true,
      data: {
        originalAmount: parseFloat(amount),
        fromCurrency,
        toCurrency,
        convertedAmount,
        rate,
        date: date || new Date().toISOString(),
      },
    });
  });

  // Create or update exchange rate
  upsertExchangeRate = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { fromCurrency, toCurrency, rate, effectiveDate, source } = req.body;
    const companyId = req.user?.companyId;

    if (!fromCurrency || !toCurrency || !rate) {
      return res.status(400).json({
        success: false,
        message: 'fromCurrency, toCurrency, and rate are required',
      });
    }

    const exchangeRate = await currencyService.upsertExchangeRate({
      fromCurrency,
      toCurrency,
      rate: parseFloat(rate),
      effectiveDate: effectiveDate ? new Date(effectiveDate) : undefined,
      source,
      companyId,
    });

    res.json({
      success: true,
      data: exchangeRate,
    });
  });

  // Get all exchange rates
  getExchangeRates = asyncHandler(async (req: AuthRequest, res: Response) => {
    const companyId = req.user?.companyId;
    const rates = await currencyService.getExchangeRates(companyId);

    res.json({
      success: true,
      data: rates,
    });
  });

  // Fetch latest rates from external API
  fetchLatestRates = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { baseCurrency } = req.body;
    
    await currencyService.fetchLatestRates(baseCurrency || 'AED');

    res.json({
      success: true,
      message: 'Exchange rates fetched and updated successfully',
    });
  });
}

