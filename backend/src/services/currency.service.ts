import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class CurrencyService {
  /**
   * Get exchange rate between two currencies
   */
  async getExchangeRate(
    fromCurrency: string,
    toCurrency: string,
    companyId?: string,
    date?: Date
  ): Promise<number> {
    // If same currency, return 1
    if (fromCurrency === toCurrency) {
      return 1;
    }

    // Try to get company-specific rate first
    if (companyId) {
      const companyRate = await prisma.currencyExchangeRate.findFirst({
        where: {
          fromCurrency,
          toCurrency,
          companyId,
          isActive: true,
          effectiveDate: date ? { lte: date } : undefined,
        },
        orderBy: {
          effectiveDate: 'desc',
        },
      });

      if (companyRate) {
        return Number(companyRate.rate);
      }
    }

    // Try to get global rate
    const globalRate = await prisma.currencyExchangeRate.findFirst({
      where: {
        fromCurrency,
        toCurrency,
        companyId: null,
        isActive: true,
        effectiveDate: date ? { lte: date } : undefined,
      },
      orderBy: {
        effectiveDate: 'desc',
      },
    });

    if (globalRate) {
      return Number(globalRate.rate);
    }

    // Try reverse rate (if we have toCurrency -> fromCurrency, invert it)
    const reverseRate = await prisma.currencyExchangeRate.findFirst({
      where: {
        fromCurrency: toCurrency,
        toCurrency: fromCurrency,
        companyId: companyId || null,
        isActive: true,
        effectiveDate: date ? { lte: date } : undefined,
      },
      orderBy: {
        effectiveDate: 'desc',
      },
    });

    if (reverseRate) {
      return 1 / Number(reverseRate.rate);
    }

    // If no rate found, throw error
    throw new AppError(
      `Exchange rate not found for ${fromCurrency} to ${toCurrency}`,
      404
    );
  }

  /**
   * Convert amount from one currency to another
   */
  async convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
    companyId?: string,
    date?: Date
  ): Promise<number> {
    if (fromCurrency === toCurrency) {
      return amount;
    }

    const rate = await this.getExchangeRate(fromCurrency, toCurrency, companyId, date);
    return amount * rate;
  }

  /**
   * Create or update exchange rate
   */
  async upsertExchangeRate(data: {
    fromCurrency: string;
    toCurrency: string;
    rate: number;
    effectiveDate?: Date;
    source?: string;
    companyId?: string;
  }) {
    const existing = await prisma.currencyExchangeRate.findFirst({
      where: {
        fromCurrency: data.fromCurrency,
        toCurrency: data.toCurrency,
        effectiveDate: data.effectiveDate || new Date(),
        companyId: data.companyId || null,
      },
    });

    if (existing) {
      return await prisma.currencyExchangeRate.update({
        where: { id: existing.id },
        data: {
          rate: data.rate,
          source: data.source,
          isActive: true,
        },
      });
    }

    return await prisma.currencyExchangeRate.create({
      data: {
        fromCurrency: data.fromCurrency,
        toCurrency: data.toCurrency,
        rate: data.rate,
        effectiveDate: data.effectiveDate || new Date(),
        source: data.source,
        companyId: data.companyId,
        isActive: true,
      },
    });
  }

  /**
   * Get all exchange rates
   */
  async getExchangeRates(companyId?: string) {
    return await prisma.currencyExchangeRate.findMany({
      where: {
        OR: [
          { companyId: companyId || null },
          { companyId: null }, // Global rates
        ],
        isActive: true,
      },
      orderBy: {
        effectiveDate: 'desc',
      },
    });
  }

  /**
   * Fetch exchange rates from external API (placeholder - integrate with real API)
   */
  async fetchLatestRates(baseCurrency: string = 'AED'): Promise<void> {
    // TODO: Integrate with real exchange rate API (e.g., fixer.io, exchangerate-api.com)
    // For now, this is a placeholder
    const supportedCurrencies = ['AED', 'USD', 'EUR', 'GBP', 'INR', 'SAR', 'KWD', 'BHD', 'OMR', 'QAR'];
    
    // Example: You would call an API like:
    // const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
    // const data = await response.json();
    // Then save rates to database
    
    throw new AppError('Exchange rate API integration not implemented yet', 501);
  }
}

