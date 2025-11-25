import { Response } from 'express';
import { LeaveConfigService } from '../services/leave-config.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';

const leaveConfigService = new LeaveConfigService();

export class LeaveConfigController {
  // Get leave configuration
  getConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(403).json({
        success: false,
        message: 'Company ID is required',
      });
    }

    const config = await leaveConfigService.getConfig(companyId);

    res.json({
      success: true,
      data: config,
    });
  });

  // Update leave configuration
  updateConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(403).json({
        success: false,
        message: 'Company ID is required',
      });
    }

    // Check if user is company admin
    if (!req.user?.isCompanyAdmin && !req.user?.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only company admins can update leave configuration',
      });
    }

    const config = await leaveConfigService.updateConfig(companyId, req.body);

    res.json({
      success: true,
      data: config,
      message: 'Leave configuration updated successfully',
    });
  });

  // Accrue annual leave for an employee
  accrueAnnualLeave = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { employeeId } = req.params;
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(403).json({
        success: false,
        message: 'Company ID is required',
      });
    }

    const accruedDays = await leaveConfigService.accrueAnnualLeave(employeeId, companyId);

    res.json({
      success: true,
      data: {
        employeeId,
        accruedDays,
      },
      message: `Annual leave accrued: ${accruedDays.toFixed(1)} days`,
    });
  });
}

