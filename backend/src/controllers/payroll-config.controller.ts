import { Response } from 'express';
import { PayrollConfigService } from '../services/payroll-config.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';

const payrollConfigService = new PayrollConfigService();

export class PayrollConfigController {
  // Get payroll configuration for a country
  getConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { countryCode } = req.params;
    const companyId = req.user?.companyId;

    const config = await payrollConfigService.getConfig(countryCode, companyId);

    res.json({
      success: true,
      data: config,
    });
  });

  // Create or update payroll configuration
  upsertConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
    const companyId = req.user?.companyId;
    const config = await payrollConfigService.upsertConfig({
      ...req.body,
      companyId,
    });

    res.json({
      success: true,
      data: config,
    });
  });

  // Get all configurations
  getAllConfigs = asyncHandler(async (req: AuthRequest, res: Response) => {
    const companyId = req.user?.companyId;
    const configs = await payrollConfigService.getAllConfigs(companyId);

    res.json({
      success: true,
      data: configs,
    });
  });

  // Calculate tax
  calculateTax = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { grossSalary, countryCode } = req.body;
    const companyId = req.user?.companyId;

    if (!grossSalary || !countryCode) {
      return res.status(400).json({
        success: false,
        message: 'grossSalary and countryCode are required',
      });
    }

    const tax = await payrollConfigService.calculateTax(
      parseFloat(grossSalary),
      countryCode,
      companyId
    );

    res.json({
      success: true,
      data: {
        grossSalary: parseFloat(grossSalary),
        countryCode,
        taxAmount: tax,
      },
    });
  });
}

