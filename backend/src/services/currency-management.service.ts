import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class CurrencyManagementService {
  /**
   * Initialize default currencies in the database
   */
  async initializeDefaultCurrencies() {
    const defaultCurrencies = [
      // Middle East & GCC
      { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', country: 'United Arab Emirates', countryCode: 'AE', isDefault: true },
      { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س', country: 'Saudi Arabia', countryCode: 'SA' },
      { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', country: 'Kuwait', countryCode: 'KW' },
      { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', country: 'Bahrain', countryCode: 'BH' },
      { code: 'OMR', name: 'Omani Rial', symbol: 'ر.ع.', country: 'Oman', countryCode: 'OM' },
      { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', country: 'Qatar', countryCode: 'QA' },
      { code: 'NPR', name: 'Nepalese Rupee', symbol: '₨', country: 'Nepal', countryCode: 'NP' },
      // Add more as needed
      { code: 'USD', name: 'US Dollar', symbol: '$', country: 'United States', countryCode: 'US' },
      { code: 'EUR', name: 'Euro', symbol: '€', country: 'European Union', countryCode: 'EU' },
      { code: 'GBP', name: 'British Pound', symbol: '£', country: 'United Kingdom', countryCode: 'GB' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹', country: 'India', countryCode: 'IN' },
    ];

    for (const currency of defaultCurrencies) {
      await prisma.currency.upsert({
        where: {
          code_companyId: {
            code: currency.code,
            companyId: null, // Global currency
          },
        },
        update: {
          name: currency.name,
          symbol: currency.symbol,
          country: currency.country,
          countryCode: currency.countryCode,
          isDefault: currency.isDefault,
        },
        create: {
          code: currency.code,
          name: currency.name,
          symbol: currency.symbol,
          country: currency.country,
          countryCode: currency.countryCode,
          isDefault: currency.isDefault,
          isActive: true,
          isEnabled: true,
          displayOrder: 0,
        },
      });
    }
  }

  /**
   * Get all available currencies (global + company-specific)
   */
  async getCurrencies(companyId?: string) {
    // Get global currencies
    const globalCurrencies = await prisma.currency.findMany({
      where: {
        companyId: null,
        isActive: true,
      },
      orderBy: [
        { isDefault: 'desc' },
        { displayOrder: 'asc' },
        { name: 'asc' },
      ],
    });

    // Get company-specific currency settings
    let companyCurrencies: any[] = [];
    if (companyId) {
      companyCurrencies = await prisma.currency.findMany({
        where: {
          companyId,
          isActive: true,
        },
      });
    }

    // Merge: Use company settings if available, otherwise use global
    const currencyMap = new Map();
    
    globalCurrencies.forEach((curr) => {
      currencyMap.set(curr.code, {
        ...curr,
        isEnabled: curr.isEnabled,
      });
    });

    companyCurrencies.forEach((curr) => {
      currencyMap.set(curr.code, {
        ...currencyMap.get(curr.code),
        isEnabled: curr.isEnabled,
        displayOrder: curr.displayOrder,
      });
    });

    return Array.from(currencyMap.values()).filter((c) => c.isEnabled);
  }

  /**
   * Create or update a currency (admin only)
   */
  async upsertCurrency(data: {
    code: string;
    name: string;
    symbol: string;
    country?: string;
    countryCode?: string;
    isActive?: boolean;
    isDefault?: boolean;
    companyId?: string;
    isEnabled?: boolean;
    displayOrder?: number;
  }) {
    return await prisma.currency.upsert({
      where: {
        code_companyId: {
          code: data.code,
          companyId: data.companyId || null,
        },
      },
      update: {
        name: data.name,
        symbol: data.symbol,
        country: data.country,
        countryCode: data.countryCode,
        isActive: data.isActive,
        isDefault: data.isDefault,
        isEnabled: data.isEnabled,
        displayOrder: data.displayOrder,
      },
      create: {
        code: data.code,
        name: data.name,
        symbol: data.symbol,
        country: data.country,
        countryCode: data.countryCode,
        isActive: data.isActive ?? true,
        isDefault: data.isDefault ?? false,
        isEnabled: data.isEnabled ?? true,
        displayOrder: data.displayOrder ?? 0,
        companyId: data.companyId,
      },
    });
  }

  /**
   * Enable/disable currency for a company
   */
  async toggleCurrencyForCompany(currencyCode: string, companyId: string, isEnabled: boolean) {
    // Check if company-specific setting exists
    const existing = await prisma.currency.findUnique({
      where: {
        code_companyId: {
          code: currencyCode,
          companyId,
        },
      },
    });

    if (existing) {
      return await prisma.currency.update({
        where: { id: existing.id },
        data: { isEnabled },
      });
    }

    // Get global currency
    const globalCurrency = await prisma.currency.findUnique({
      where: {
        code_companyId: {
          code: currencyCode,
          companyId: null,
        },
      },
    });

    if (!globalCurrency) {
      throw new AppError('Currency not found', 404);
    }

    // Create company-specific setting
    return await prisma.currency.create({
      data: {
        code: currencyCode,
        name: globalCurrency.name,
        symbol: globalCurrency.symbol,
        country: globalCurrency.country,
        countryCode: globalCurrency.countryCode,
        companyId,
        isEnabled,
        isActive: true,
        displayOrder: globalCurrency.displayOrder,
      },
    });
  }

  /**
   * Update currency display order for a company
   */
  async updateDisplayOrder(currencyCode: string, companyId: string, displayOrder: number) {
    const existing = await prisma.currency.findUnique({
      where: {
        code_companyId: {
          code: currencyCode,
          companyId,
        },
      },
    });

    if (existing) {
      return await prisma.currency.update({
        where: { id: existing.id },
        data: { displayOrder },
      });
    }

    // Get global currency and create company-specific setting
    const globalCurrency = await prisma.currency.findUnique({
      where: {
        code_companyId: {
          code: currencyCode,
          companyId: null,
        },
      },
    });

    if (!globalCurrency) {
      throw new AppError('Currency not found', 404);
    }

    return await prisma.currency.create({
      data: {
        code: currencyCode,
        name: globalCurrency.name,
        symbol: globalCurrency.symbol,
        country: globalCurrency.country,
        countryCode: globalCurrency.countryCode,
        companyId,
        isEnabled: true,
        isActive: true,
        displayOrder,
      },
    });
  }
}

