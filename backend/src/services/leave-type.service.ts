import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';

export class LeaveTypeService {
  /**
   * Get all leave types for a company
   */
  async getLeaveTypes(companyId: string) {
    // Get default leave types (Annual, Medical Cert, Medical Non-Cert, Comp Off)
    const defaultTypes = [
      {
        id: 'annual',
        name: 'Annual Leave',
        code: 'annual',
        description: 'Annual leave with accrual',
        isDefault: true,
        requiresApproval: true,
        isActive: true,
        order: 1,
      },
      {
        id: 'medical_cert',
        name: 'Medical Leave (Cert)',
        code: 'medical_cert',
        description: 'Medical leave with certificate',
        isDefault: true,
        requiresApproval: true,
        isActive: true,
        order: 2,
      },
      {
        id: 'medical_non_cert',
        name: 'Medical Leave (Non Cert)',
        code: 'medical_non_cert',
        description: 'Medical leave without certificate',
        isDefault: true,
        requiresApproval: true,
        isActive: true,
        order: 3,
      },
      {
        id: 'comp_off',
        name: 'Comp Off',
        code: 'comp_off',
        description: 'Compensatory off leave',
        isDefault: true,
        requiresApproval: true,
        isActive: true,
        order: 4,
      },
    ];

    // Get custom leave types
    const customTypes = await prisma.leaveType.findMany({
      where: { companyId, isActive: true },
      orderBy: { order: 'asc' },
    });

    return {
      default: defaultTypes,
      custom: customTypes,
      all: [...defaultTypes, ...customTypes.map(t => ({ ...t, isDefault: false }))],
    };
  }

  /**
   * Create a custom leave type
   */
  async createLeaveType(companyId: string, data: {
    name: string;
    code: string;
    description?: string;
    limit?: number;
    limitPeriod?: 'year' | 'month' | 'lifetime';
    requiresApproval?: boolean;
    order?: number;
  }) {
    // Validate code is unique
    const existing = await prisma.leaveType.findUnique({
      where: {
        companyId_code: {
          companyId,
          code: data.code,
        },
      },
    });

    if (existing) {
      throw new AppError(`Leave type with code "${data.code}" already exists`, 400);
    }

    // Validate code doesn't conflict with default types
    const defaultCodes = ['annual', 'medical_cert', 'medical_non_cert', 'comp_off'];
    if (defaultCodes.includes(data.code)) {
      throw new AppError(`Code "${data.code}" is reserved for default leave types`, 400);
    }

    return await prisma.leaveType.create({
      data: {
        companyId,
        name: data.name,
        code: data.code,
        description: data.description,
        limit: data.limit,
        limitPeriod: data.limitPeriod || 'year',
        requiresApproval: data.requiresApproval ?? true,
        order: data.order || 0,
      },
    });
  }

  /**
   * Update a custom leave type
   */
  async updateLeaveType(id: string, companyId: string, data: {
    name?: string;
    description?: string;
    limit?: number;
    limitPeriod?: 'year' | 'month' | 'lifetime';
    requiresApproval?: boolean;
    isActive?: boolean;
    order?: number;
  }) {
    const leaveType = await prisma.leaveType.findFirst({
      where: { id, companyId },
    });

    if (!leaveType) {
      throw new AppError('Leave type not found', 404);
    }

    // Don't allow changing code for existing types
    return await prisma.leaveType.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete a custom leave type
   */
  async deleteLeaveType(id: string, companyId: string) {
    const leaveType = await prisma.leaveType.findFirst({
      where: { id, companyId },
    });

    if (!leaveType) {
      throw new AppError('Leave type not found', 404);
    }

    // Check if there are any leave requests using this type
    const hasRequests = await prisma.leaveRequest.count({
      where: {
        companyId,
        type: leaveType.code,
      },
    });

    if (hasRequests > 0) {
      // Soft delete by setting isActive to false
      return await prisma.leaveType.update({
        where: { id },
        data: { isActive: false },
      });
    }

    // Hard delete if no requests exist
    return await prisma.leaveType.delete({
      where: { id },
    });
  }

  /**
   * Check if a leave type exists and is active
   */
  async validateLeaveType(companyId: string, leaveTypeCode: string): Promise<boolean> {
    // Check default types
    const defaultCodes = ['annual', 'medical_cert', 'medical_non_cert', 'comp_off'];
    if (defaultCodes.includes(leaveTypeCode)) {
      return true;
    }

    // Check custom types
    const customType = await prisma.leaveType.findUnique({
      where: {
        companyId_code: {
          companyId,
          code: leaveTypeCode,
        },
      },
    });

    return customType?.isActive ?? false;
  }

  /**
   * Get leave type limit
   */
  async getLeaveTypeLimit(companyId: string, leaveTypeCode: string): Promise<number | null> {
    // Default types get limits from LeaveConfiguration
    if (leaveTypeCode === 'medical_cert' || leaveTypeCode === 'medical_non_cert') {
      const config = await prisma.leaveConfiguration.findUnique({
        where: { companyId },
      });
      if (leaveTypeCode === 'medical_cert') {
        return config?.medicalCertLimit ?? null;
      }
      if (leaveTypeCode === 'medical_non_cert') {
        return config?.medicalNonCertLimit ?? null;
      }
    }

    // Custom types get limit from LeaveType
    const customType = await prisma.leaveType.findUnique({
      where: {
        companyId_code: {
          companyId,
          code: leaveTypeCode,
        },
      },
    });

    return customType?.limit ?? null;
  }
}

