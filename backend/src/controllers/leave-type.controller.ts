import { Response } from 'express';
import { LeaveTypeService } from '../services/leave-type.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';

const leaveTypeService = new LeaveTypeService();

export class LeaveTypeController {
  // Get all leave types for company
  getLeaveTypes = asyncHandler(async (req: AuthRequest, res: Response) => {
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(403).json({
        success: false,
        message: 'Company ID is required',
      });
    }

    const leaveTypes = await leaveTypeService.getLeaveTypes(companyId);

    res.json({
      success: true,
      data: leaveTypes,
    });
  });

  // Create custom leave type
  createLeaveType = asyncHandler(async (req: AuthRequest, res: Response) => {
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
        message: 'Only company admins can create leave types',
      });
    }

    const leaveType = await leaveTypeService.createLeaveType(companyId, req.body);

    res.json({
      success: true,
      data: leaveType,
      message: 'Leave type created successfully',
    });
  });

  // Update custom leave type
  updateLeaveType = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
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
        message: 'Only company admins can update leave types',
      });
    }

    const leaveType = await leaveTypeService.updateLeaveType(id, companyId, req.body);

    res.json({
      success: true,
      data: leaveType,
      message: 'Leave type updated successfully',
    });
  });

  // Delete custom leave type
  deleteLeaveType = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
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
        message: 'Only company admins can delete leave types',
      });
    }

    await leaveTypeService.deleteLeaveType(id, companyId);

    res.json({
      success: true,
      message: 'Leave type deleted successfully',
    });
  });
}

