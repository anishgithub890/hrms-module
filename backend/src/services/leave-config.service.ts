import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { LeaveTypeService } from './leave-type.service';

export class LeaveConfigService {
  /**
   * Get or create leave configuration for a company
   */
  async getOrCreateConfig(companyId: string) {
    let config = await prisma.leaveConfiguration.findUnique({
      where: { companyId },
    });

    if (!config) {
      // Create default configuration
      config = await prisma.leaveConfiguration.create({
        data: {
          companyId,
          annualLeaveAccrualRate: 2.5,
          medicalCertLimit: 10,
          medicalNonCertLimit: 5,
          compOffEnabled: true,
        },
      });
    }

    return config;
  }

  /**
   * Update leave configuration
   */
  async updateConfig(companyId: string, data: {
    annualLeaveAccrualRate?: number;
    annualLeaveMaxBalance?: number;
    medicalCertLimit?: number;
    medicalNonCertLimit?: number;
    compOffEnabled?: boolean;
    compOffValidityDays?: number;
    sickLeaveLimit?: number;
    casualLeaveLimit?: number;
    maternityLeaveLimit?: number;
    paternityLeaveLimit?: number;
  }) {
    await this.getOrCreateConfig(companyId); // Ensure config exists

    return await prisma.leaveConfiguration.update({
      where: { companyId },
      data,
    });
  }

  /**
   * Get leave configuration
   */
  async getConfig(companyId: string) {
    return await this.getOrCreateConfig(companyId);
  }

  /**
   * Check if employee has enough leave balance
   */
  async checkLeaveBalance(
    employeeId: string,
    leaveType: string,
    requestedDays: number,
    companyId: string
  ): Promise<{ allowed: boolean; message?: string; availableBalance?: number }> {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { annualLeaveBalance: true, joiningDate: true },
    });

    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    const config = await this.getOrCreateConfig(companyId);

    // Check annual leave
    if (leaveType === 'annual') {
      const availableBalance = Number(employee.annualLeaveBalance);
      if (requestedDays > availableBalance) {
        return {
          allowed: false,
          message: `Insufficient annual leave balance. Available: ${availableBalance.toFixed(1)} days, Requested: ${requestedDays} days`,
          availableBalance,
        };
      }
      return { allowed: true, availableBalance };
    }

    // Check medical leave (certified)
    if (leaveType === 'medical_cert') {
      const currentYear = new Date().getFullYear();
      const yearStart = new Date(currentYear, 0, 1);
      const yearEnd = new Date(currentYear, 11, 31);

      const totalUsed = await prisma.leaveRequest.aggregate({
        where: {
          employeeId,
          type: 'medical_cert',
          status: { in: ['approved', 'pending'] },
          startDate: { gte: yearStart },
          endDate: { lte: yearEnd },
        },
        _sum: { days: true },
      });

      const used = totalUsed._sum.days || 0;
      const available = config.medicalCertLimit - used;

      if (requestedDays > available) {
        return {
          allowed: false,
          message: `Medical Leave (Cert) limit exceeded. Available: ${available} days, Requested: ${requestedDays} days`,
          availableBalance: available,
        };
      }
      return { allowed: true, availableBalance: available };
    }

    // Check medical leave (non-certified)
    if (leaveType === 'medical_non_cert') {
      const currentYear = new Date().getFullYear();
      const yearStart = new Date(currentYear, 0, 1);
      const yearEnd = new Date(currentYear, 11, 31);

      const totalUsed = await prisma.leaveRequest.aggregate({
        where: {
          employeeId,
          type: 'medical_non_cert',
          status: { in: ['approved', 'pending'] },
          startDate: { gte: yearStart },
          endDate: { lte: yearEnd },
        },
        _sum: { days: true },
      });

      const used = totalUsed._sum.days || 0;
      const available = config.medicalNonCertLimit - used;

      if (requestedDays > available) {
        return {
          allowed: false,
          message: `Medical Leave (Non Cert) limit exceeded. Available: ${available} days, Requested: ${requestedDays} days`,
          availableBalance: available,
        };
      }
      return { allowed: true, availableBalance: available };
    }

    // Check custom leave types
    const leaveTypeService = new LeaveTypeService();
    const isValidType = await leaveTypeService.validateLeaveType(companyId, leaveType);
    
    if (!isValidType) {
      return {
        allowed: false,
        message: `Invalid leave type: ${leaveType}`,
      };
    }

    // Get limit for custom leave type
    const limit = await leaveTypeService.getLeaveTypeLimit(companyId, leaveType);
    
    if (limit === null) {
      // No limit set, allow
      return { allowed: true };
    }

    // Check limit based on period
    const customType = await prisma.leaveType.findUnique({
      where: {
        companyId_code: {
          companyId,
          code: leaveType,
        },
      },
    });

    if (!customType) {
      return { allowed: true };
    }

    let periodStart: Date;
    let periodEnd: Date;

    if (customType.limitPeriod === 'year') {
      const currentYear = new Date().getFullYear();
      periodStart = new Date(currentYear, 0, 1);
      periodEnd = new Date(currentYear, 11, 31);
    } else if (customType.limitPeriod === 'month') {
      const now = new Date();
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else {
      // lifetime - check all time
      periodStart = new Date(0);
      periodEnd = new Date();
    }

    const totalUsed = await prisma.leaveRequest.aggregate({
      where: {
        employeeId,
        type: leaveType,
        status: { in: ['approved', 'pending'] },
        startDate: { gte: periodStart },
        endDate: { lte: periodEnd },
      },
      _sum: { days: true },
    });

    const used = totalUsed._sum.days || 0;
    const available = limit - used;

    if (requestedDays > available) {
      return {
        allowed: false,
        message: `${customType.name} limit exceeded. Available: ${available} days, Requested: ${requestedDays} days`,
        availableBalance: available,
      };
    }

    return { allowed: true, availableBalance: available };
  }

  /**
   * Accrue annual leave for an employee
   * Should be called monthly or on-demand
   */
  async accrueAnnualLeave(employeeId: string, companyId: string): Promise<number> {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: {
        joiningDate: true,
        annualLeaveBalance: true,
        lastAccrualDate: true,
        status: true,
      },
    });

    if (!employee || employee.status !== 'active') {
      return 0;
    }

    const config = await this.getOrCreateConfig(companyId);
    const now = new Date();
    const lastAccrual = employee.lastAccrualDate || employee.joiningDate;
    
    // Calculate months since last accrual
    const monthsDiff = (now.getFullYear() - lastAccrual.getFullYear()) * 12 + 
                      (now.getMonth() - lastAccrual.getMonth());
    
    if (monthsDiff < 1) {
      return 0; // Less than a month, no accrual
    }

    // Calculate accrued leave
    const accruedDays = monthsDiff * Number(config.annualLeaveAccrualRate);
    const newBalance = Number(employee.annualLeaveBalance) + accruedDays;
    
    // Apply max balance cap if set
    const finalBalance = config.annualLeaveMaxBalance 
      ? Math.min(newBalance, Number(config.annualLeaveMaxBalance))
      : newBalance;

    await prisma.employee.update({
      where: { id: employeeId },
      data: {
        annualLeaveBalance: finalBalance,
        lastAccrualDate: now,
      },
    });

    return accruedDays;
  }

  /**
   * Deduct annual leave when approved
   */
  async deductAnnualLeave(employeeId: string, days: number) {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { annualLeaveBalance: true },
    });

    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    const currentBalance = Number(employee.annualLeaveBalance);
    const newBalance = Math.max(0, currentBalance - days);

    await prisma.employee.update({
      where: { id: employeeId },
      data: {
        annualLeaveBalance: newBalance,
      },
    });
  }

  /**
   * Restore annual leave when leave request is cancelled/rejected
   */
  async restoreAnnualLeave(employeeId: string, days: number, companyId: string) {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { annualLeaveBalance: true },
    });

    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    const currentBalance = Number(employee.annualLeaveBalance);
    const config = await this.getOrCreateConfig(companyId);
    const maxBalance = config.annualLeaveMaxBalance 
      ? Number(config.annualLeaveMaxBalance)
      : Infinity;
    
    const newBalance = Math.min(maxBalance, currentBalance + days);

    await prisma.employee.update({
      where: { id: employeeId },
      data: {
        annualLeaveBalance: newBalance,
      },
    });
  }
}

