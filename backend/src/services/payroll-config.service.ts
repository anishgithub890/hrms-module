import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class PayrollConfigService {
  /**
   * Get payroll configuration for a country
   */
  async getConfig(countryCode: string, companyId?: string) {
    // Try company-specific config first
    if (companyId) {
      const companyConfig = await prisma.payrollConfiguration.findUnique({
        where: {
          countryCode_companyId: {
            countryCode,
            companyId,
          },
        },
      });

      if (companyConfig) {
        return companyConfig;
      }
    }

    // Fall back to global config
    const globalConfig = await prisma.payrollConfiguration.findFirst({
      where: {
        countryCode,
        companyId: null,
        isActive: true,
      },
    });

    if (!globalConfig) {
      throw new AppError(`Payroll configuration not found for country: ${countryCode}`, 404);
    }

    return globalConfig;
  }

  /**
   * Create or update payroll configuration
   */
  async upsertConfig(data: {
    countryCode: string;
    countryName: string;
    companyId?: string;
    taxBrackets?: any;
    taxRate?: number;
    socialSecurityRate?: number;
    insuranceRate?: number;
    standardHousingAllowance?: number;
    standardTransportAllowance?: number;
    standardMedicalAllowance?: number;
    standardWorkingHours?: number;
    overtimeMultiplier?: number;
    settings?: any;
  }) {
    const existing = await prisma.payrollConfiguration.findUnique({
      where: {
        countryCode_companyId: {
          countryCode: data.countryCode,
          companyId: data.companyId || '',
        },
      },
    });

    if (existing) {
      return await prisma.payrollConfiguration.update({
        where: { id: existing.id },
        data: {
          countryName: data.countryName,
          taxBrackets: data.taxBrackets,
          taxRate: data.taxRate,
          socialSecurityRate: data.socialSecurityRate,
          insuranceRate: data.insuranceRate,
          standardHousingAllowance: data.standardHousingAllowance,
          standardTransportAllowance: data.standardTransportAllowance,
          standardMedicalAllowance: data.standardMedicalAllowance,
          standardWorkingHours: data.standardWorkingHours,
          overtimeMultiplier: data.overtimeMultiplier,
          settings: data.settings,
        },
      });
    }

    return await prisma.payrollConfiguration.create({
      data: {
        countryCode: data.countryCode,
        countryName: data.countryName,
        companyId: data.companyId,
        taxBrackets: data.taxBrackets,
        taxRate: data.taxRate,
        socialSecurityRate: data.socialSecurityRate,
        insuranceRate: data.insuranceRate,
        standardHousingAllowance: data.standardHousingAllowance,
        standardTransportAllowance: data.standardTransportAllowance,
        standardMedicalAllowance: data.standardMedicalAllowance,
        standardWorkingHours: data.standardWorkingHours,
        overtimeMultiplier: data.overtimeMultiplier,
        settings: data.settings,
      },
    });
  }

  /**
   * Calculate tax based on country configuration
   */
  async calculateTax(grossSalary: number, countryCode: string, companyId?: string): Promise<number> {
    const config = await this.getConfig(countryCode, companyId);

    if (config.taxBrackets) {
      // Use tax brackets if available
      const brackets = config.taxBrackets as Array<{
        min: number;
        max?: number;
        rate: number;
      }>;

      let tax = 0;
      let remaining = grossSalary;

      for (const bracket of brackets) {
        if (remaining <= 0) break;

        const taxableInBracket = bracket.max
          ? Math.min(remaining, bracket.max - bracket.min)
          : remaining;

        if (taxableInBracket > 0) {
          tax += (taxableInBracket * bracket.rate) / 100;
          remaining -= taxableInBracket;
        }
      }

      return tax;
    }

    // Use flat tax rate if no brackets
    if (config.taxRate) {
      return (grossSalary * Number(config.taxRate)) / 100;
    }

    return 0;
  }

  /**
   * Get all configurations
   */
  async getAllConfigs(companyId?: string) {
    return await prisma.payrollConfiguration.findMany({
      where: {
        OR: [
          { companyId: companyId || null },
          { companyId: null }, // Global configs
        ],
        isActive: true,
      },
      orderBy: {
        countryName: 'asc',
      },
    });
  }
}

