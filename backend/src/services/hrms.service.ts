import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { CurrencyService } from './currency.service';
import { PayrollConfigService } from './payroll-config.service';
import { LeaveConfigService } from './leave-config.service';
import { WebhookService } from './webhook.service';

export class HRMSService {
  // ==================== EMPLOYEES ====================
  async createEmployee(data: any, companyId: string) {
    // Check if employee ID already exists
    const existing = await prisma.employee.findFirst({
      where: {
        companyId,
        employeeId: data.employeeId,
      },
    });

    if (existing) {
      throw new AppError('Employee ID already exists', 400);
    }

    // Convert date strings to DateTime objects
    const employeeData: any = {
      ...data,
      companyId,
    };

    if (data.joiningDate) {
      employeeData.joiningDate = new Date(data.joiningDate);
    }
    if (data.dateOfBirth) {
      employeeData.dateOfBirth = new Date(data.dateOfBirth);
    }
    if (data.leavingDate) {
      employeeData.leavingDate = new Date(data.leavingDate);
    }

    const employee = await prisma.employee.create({
      data: employeeData,
      include: {
        department: true,
        designation: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for employee creation
    WebhookService.emit('employee.created', 'employee', employee.id, companyId, employee);

    return employee;
  }

  async getEmployees(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          department: true,
          designation: true,
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.employee.count({ where }),
    ]);

    return { employees, total };
  }

  async getEmployeeByUserId(userId: string, companyId: string) {
    const employee = await prisma.employee.findFirst({
      where: {
        userId,
        companyId,
      },
      include: {
        department: true,
        designation: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    return employee;
  }

  async getEmployeeById(id: string, companyId: string) {
    const employee = await prisma.employee.findFirst({
      where: { id, companyId },
      include: {
        department: true,
        designation: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        customFields: {
          include: {
            customField: true,
          },
        },
      },
    });

    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    return employee;
  }

  async updateEmployee(id: string, data: any, companyId: string) {
    await this.getEmployeeById(id, companyId);

    // Convert date strings to DateTime objects
    const updateData: any = { ...data };
    if (data.joiningDate) {
      updateData.joiningDate = new Date(data.joiningDate);
    }
    if (data.dateOfBirth) {
      updateData.dateOfBirth = new Date(data.dateOfBirth);
    }
    if (data.leavingDate) {
      updateData.leavingDate = new Date(data.leavingDate);
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: updateData,
      include: {
        department: true,
        designation: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for employee update
    WebhookService.emit('employee.updated', 'employee', updatedEmployee.id, companyId, updatedEmployee);

    return updatedEmployee;
  }

  async deleteEmployee(id: string, companyId: string) {
    const employee = await this.getEmployeeById(id, companyId);
    await prisma.employee.delete({ where: { id } });

    // Emit webhook for employee deletion
    WebhookService.emit('employee.deleted', 'employee', id, companyId, { id, employeeId: employee.employeeId });
  }

  // ==================== DEPARTMENTS ====================
  async createDepartment(data: any, companyId: string) {
    return await prisma.department.create({
      data: {
        ...data,
        companyId,
      },
    });
  }

  async getDepartments(companyId: string) {
    return await prisma.department.findMany({
      where: { companyId },
      include: {
        _count: {
          select: {
            employees: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async updateDepartment(id: string, data: any, companyId: string) {
    const dept = await prisma.department.findFirst({
      where: { id, companyId },
    });

    if (!dept) {
      throw new AppError('Department not found', 404);
    }

    return await prisma.department.update({
      where: { id },
      data,
    });
  }

  async deleteDepartment(id: string, companyId: string) {
    const dept = await prisma.department.findFirst({
      where: { id, companyId },
    });

    if (!dept) {
      throw new AppError('Department not found', 404);
    }

    await prisma.department.delete({ where: { id } });
  }

  // ==================== DESIGNATIONS ====================
  async createDesignation(data: any, companyId: string) {
    return await prisma.designation.create({
      data: {
        ...data,
        companyId,
      },
    });
  }

  async getDesignations(companyId: string, departmentId?: string) {
    const where: any = { companyId };
    if (departmentId) where.departmentId = departmentId;

    return await prisma.designation.findMany({
      where,
      include: {
        department: true,
        _count: {
          select: {
            employees: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async updateDesignation(id: string, data: any, companyId: string) {
    const designation = await prisma.designation.findFirst({
      where: { id, companyId },
    });

    if (!designation) {
      throw new AppError('Designation not found', 404);
    }

    return await prisma.designation.update({
      where: { id },
      data,
    });
  }

  async deleteDesignation(id: string, companyId: string) {
    const designation = await prisma.designation.findFirst({
      where: { id, companyId },
    });

    if (!designation) {
      throw new AppError('Designation not found', 404);
    }

    await prisma.designation.delete({ where: { id } });
  }

  // ==================== ATTENDANCE ====================
  async createAttendance(data: any, companyId: string) {
    const attendanceData: any = {
      employeeId: data.employeeId,
      companyId,
      status: data.status || 'present',
      notes: data.notes,
      breakDuration: data.breakDuration || 0,
    };

    if (data.date) {
      attendanceData.date = new Date(data.date);
    }
    if (data.checkIn) {
      attendanceData.checkIn = new Date(data.checkIn);
    }
    if (data.checkOut) {
      attendanceData.checkOut = new Date(data.checkOut);
    }

    // Calculate total hours if both check-in and check-out are provided
    if (attendanceData.checkIn && attendanceData.checkOut) {
      const totalMs = attendanceData.checkOut.getTime() - attendanceData.checkIn.getTime();
      const totalHours = (totalMs / (1000 * 60 * 60)) - ((attendanceData.breakDuration || 0) / 60);
      attendanceData.totalHours = totalHours > 0 ? totalHours : 0;
    }

    const attendance = await prisma.attendance.create({
      data: attendanceData,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for attendance creation
    WebhookService.emit('attendance.created', 'attendance', attendance.id, companyId, attendance);

    return attendance;
  }

  async getAttendance(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
    };

    if (filters.employeeId) {
      where.employeeId = filters.employeeId;
    }

    if (filters.date) {
      const filterDate = new Date(filters.date);
      filterDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(filterDate);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = {
        gte: filterDate,
        lt: nextDay,
      };
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.search) {
      where.OR = [
        {
          employee: {
            firstName: { contains: filters.search },
          },
        },
        {
          employee: {
            lastName: { contains: filters.search },
          },
        },
        {
          employee: {
            employeeId: { contains: filters.search },
          },
        },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.date = 'desc';
      orderBy.createdAt = 'desc';
    }

    const [attendances, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: {
            select: {
              id: true,
              employeeId: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.attendance.count({ where }),
    ]);

    return { attendances, total };
  }

  async markCheckIn(employeeId: string, companyId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today,
        },
      },
    });

    if (attendance && attendance.checkIn) {
      throw new AppError('Already checked in today', 400);
    }

    let isNew = false;
    if (attendance) {
      attendance = await prisma.attendance.update({
        where: { id: attendance.id },
        data: {
          checkIn: new Date(),
          status: 'present',
        },
      });
    } else {
      isNew = true;
      attendance = await prisma.attendance.create({
        data: {
          employeeId,
          companyId,
          date: today,
          checkIn: new Date(),
          status: 'present',
        },
      });
    }

    const result = await prisma.attendance.findUnique({
      where: { id: attendance.id },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook
    if (isNew) {
      WebhookService.emit('attendance.created', 'attendance', result!.id, companyId, result!);
    } else {
      WebhookService.emit('attendance.updated', 'attendance', result!.id, companyId, result!);
    }

    return result!;
  }

  async markCheckOut(employeeId: string, _companyId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today,
        },
      },
    });

    if (!attendance || !attendance.checkIn) {
      throw new AppError('Please check in first', 400);
    }

    if (attendance.checkOut) {
      throw new AppError('Already checked out today', 400);
    }

    const checkOut = new Date();
    const checkIn = attendance.checkIn;
    const totalMs = checkOut.getTime() - checkIn.getTime();
    const totalHours = (totalMs / (1000 * 60 * 60)) - (attendance.breakDuration / 60);

    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        checkOut,
        totalHours: totalHours > 0 ? totalHours : 0,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for attendance update
    WebhookService.emit('attendance.updated', 'attendance', updated.id, attendance.companyId, updated);

    return updated;
  }

  async getAttendanceById(id: string, companyId: string) {
    const attendance = await prisma.attendance.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!attendance) {
      throw new AppError('Attendance record not found', 404);
    }

    return attendance;
  }

  async updateAttendance(id: string, data: any, companyId: string) {
    await this.getAttendanceById(id, companyId);

    const updateData: any = {};
    if (data.status !== undefined) updateData.status = data.status;
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.breakDuration !== undefined) updateData.breakDuration = data.breakDuration;
    if (data.date) {
      updateData.date = new Date(data.date);
    }
    if (data.checkIn) {
      updateData.checkIn = new Date(data.checkIn);
    }
    if (data.checkOut) {
      updateData.checkOut = new Date(data.checkOut);
    }

    // Recalculate total hours if check-in and/or check-out are updated
    const existing = await prisma.attendance.findUnique({ where: { id } });
    const checkIn = updateData.checkIn || existing?.checkIn;
    const checkOut = updateData.checkOut || existing?.checkOut;
    const breakDuration = updateData.breakDuration !== undefined ? updateData.breakDuration : (existing?.breakDuration || 0);

    if (checkIn && checkOut) {
      const totalMs = new Date(checkOut).getTime() - new Date(checkIn).getTime();
      const totalHours = (totalMs / (1000 * 60 * 60)) - (breakDuration / 60);
      updateData.totalHours = totalHours > 0 ? totalHours : 0;
    }

    const updated = await prisma.attendance.update({
      where: { id },
      data: updateData,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for attendance update
    WebhookService.emit('attendance.updated', 'attendance', updated.id, companyId, updated);

    return updated;
  }

  async deleteAttendance(id: string, companyId: string) {
    const attendance = await this.getAttendanceById(id, companyId);
    await prisma.attendance.delete({
      where: { id },
    });

    // Emit webhook for attendance deletion
    WebhookService.emit('attendance.deleted', 'attendance', id, companyId, { id, employeeId: attendance.employeeId });
  }

  // ==================== LEAVE REQUESTS ====================
  async createLeaveRequest(data: any, companyId: string, employeeId: string) {
    // Calculate days
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Set time to midnight for date-only fields
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    // Check leave balance and limits
    const leaveConfigService = new LeaveConfigService();
    const balanceCheck = await leaveConfigService.checkLeaveBalance(
      employeeId,
      data.type,
      days,
      companyId
    );

    if (!balanceCheck.allowed) {
      throw new AppError(balanceCheck.message || 'Insufficient leave balance', 400);
    }

    return await prisma.leaveRequest.create({
      data: {
        employeeId,
        companyId,
        type: data.type,
        startDate,
        endDate,
        days,
        reason: data.reason,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            annualLeaveBalance: true,
          },
        },
      },
    });
  }

  async getLeaveRequests(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
    };

    if (filters.employeeId) {
      where.employeeId = filters.employeeId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.search) {
      where.OR = [
        {
          employee: {
            firstName: { contains: filters.search },
          },
        },
        {
          employee: {
            lastName: { contains: filters.search },
          },
        },
        {
          employee: {
            employeeId: { contains: filters.search },
          },
        },
        {
          type: { contains: filters.search },
        },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [leaveRequests, total] = await Promise.all([
      prisma.leaveRequest.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: {
            select: {
              id: true,
              employeeId: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.leaveRequest.count({ where }),
    ]);

    return { leaveRequests, total };
  }

  async approveLeaveRequest(id: string, companyId: string, approvedBy: string) {
    const leaveRequest = await prisma.leaveRequest.findFirst({
      where: { id, companyId },
    });

    if (!leaveRequest) {
      throw new AppError('Leave request not found', 404);
    }

    const leaveConfigService = new LeaveConfigService();

    // Deduct annual leave balance if it's an annual leave
    if (leaveRequest.type === 'annual' && leaveRequest.status !== 'approved') {
      await leaveConfigService.deductAnnualLeave(leaveRequest.employeeId, leaveRequest.days);
    }

    return await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: 'approved',
        approvedBy,
        approvedAt: new Date(),
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async rejectLeaveRequest(id: string, companyId: string, rejectionReason: string) {
    const leaveRequest = await prisma.leaveRequest.findFirst({
      where: { id, companyId },
    });

    if (!leaveRequest) {
      throw new AppError('Leave request not found', 404);
    }

    const leaveConfigService = new LeaveConfigService();

    // Restore annual leave balance if it was previously approved
    if (leaveRequest.type === 'annual' && leaveRequest.status === 'approved') {
      await leaveConfigService.restoreAnnualLeave(leaveRequest.employeeId, leaveRequest.days, companyId);
    }

    return await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: 'rejected',
        rejectionReason,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async getLeaveRequestById(id: string, companyId: string) {
    const leaveRequest = await prisma.leaveRequest.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!leaveRequest) {
      throw new AppError('Leave request not found', 404);
    }

    return leaveRequest;
  }

  async updateLeaveRequest(id: string, data: any, companyId: string) {
    await this.getLeaveRequestById(id, companyId);

    const updateData: any = {};
    if (data.type) updateData.type = data.type;
    if (data.reason !== undefined) updateData.reason = data.reason;

    // Handle date updates - convert to Date objects and set to midnight
    if (data.startDate) {
      const startDate = new Date(data.startDate);
      startDate.setHours(0, 0, 0, 0);
      updateData.startDate = startDate;
    }
    if (data.endDate) {
      const endDate = new Date(data.endDate);
      endDate.setHours(0, 0, 0, 0);
      updateData.endDate = endDate;
    }

    // Recalculate days if dates are updated
    if (updateData.startDate || updateData.endDate) {
      const existing = await prisma.leaveRequest.findUnique({ where: { id } });
      const startDate = updateData.startDate || existing?.startDate;
      const endDate = updateData.endDate || existing?.endDate;
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        updateData.days = days;
      }
    }

    return await prisma.leaveRequest.update({
      where: { id },
      data: updateData,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async deleteLeaveRequest(id: string, companyId: string) {
    await this.getLeaveRequestById(id, companyId);
    await prisma.leaveRequest.delete({
      where: { id },
    });
  }

  async cancelLeaveRequest(id: string, companyId: string) {
    const leaveRequest = await this.getLeaveRequestById(id, companyId);
    
    if (leaveRequest.status !== 'pending') {
      throw new AppError('Only pending leave requests can be cancelled', 400);
    }

    return await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: 'cancelled',
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async updateLeaveRequestStatus(
    id: string,
    companyId: string,
    status: 'pending' | 'approved' | 'rejected' | 'cancelled',
    approvedBy?: string,
    rejectionReason?: string
  ) {
    const leaveRequest = await this.getLeaveRequestById(id, companyId);

    // Validate status transitions
    const validTransitions: Record<string, string[]> = {
      pending: ['approved', 'rejected', 'cancelled'],
      approved: ['cancelled'], // Can only cancel approved requests
      rejected: [], // Rejected requests cannot be changed
      cancelled: [], // Cancelled requests cannot be changed
    };

    if (!validTransitions[leaveRequest.status]?.includes(status)) {
      throw new AppError(
        `Cannot change status from ${leaveRequest.status} to ${status}`,
        400
      );
    }

    const updateData: any = {
      status,
    };

    const leaveConfigService = new LeaveConfigService();

    // Handle approval
    if (status === 'approved') {
      if (!approvedBy) {
        throw new AppError('Approved by user ID is required', 400);
      }
      updateData.approvedBy = approvedBy;
      updateData.approvedAt = new Date();
      updateData.rejectionReason = null; // Clear rejection reason if it exists

      // Deduct annual leave balance if it's an annual leave
      if (leaveRequest.type === 'annual' && leaveRequest.status !== 'approved') {
        await leaveConfigService.deductAnnualLeave(leaveRequest.employeeId, leaveRequest.days);
      }
    }

    // Handle rejection
    if (status === 'rejected') {
      updateData.rejectionReason = rejectionReason || null;
      updateData.approvedBy = null;
      updateData.approvedAt = null;

      // Restore annual leave balance if it was previously approved
      if (leaveRequest.type === 'annual' && leaveRequest.status === 'approved') {
        await leaveConfigService.restoreAnnualLeave(leaveRequest.employeeId, leaveRequest.days, companyId);
      }
    }

    // Handle cancellation
    if (status === 'cancelled') {
      // Keep existing approvedBy and approvedAt if it was approved
      // Clear them if it was pending
      if (leaveRequest.status === 'pending') {
        updateData.approvedBy = null;
        updateData.approvedAt = null;
      }
      updateData.rejectionReason = null;

      // Restore annual leave balance if it was previously approved
      if (leaveRequest.type === 'annual' && leaveRequest.status === 'approved') {
        await leaveConfigService.restoreAnnualLeave(leaveRequest.employeeId, leaveRequest.days, companyId);
      }
    }

    return await prisma.leaveRequest.update({
      where: { id },
      data: updateData,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            annualLeaveBalance: true,
          },
        },
      },
    });
  }

  // ==================== PAYROLL ====================
  async createPayroll(data: any, companyId: string) {
    // Check if payroll already exists for this employee, month, and year
    const existing = await prisma.payroll.findFirst({
      where: {
        employeeId: data.employeeId,
        month: data.month,
        year: data.year,
        companyId,
      },
    });

    if (existing) {
      throw new AppError('Payroll already exists for this employee, month, and year', 400);
    }

    // Get company currency and country
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { currency: true, country: true },
    });

    const payrollCurrency = data.currency || company?.currency || 'AED';
    const companyCurrency = company?.currency || 'AED';

    // Get exchange rate if currency differs
    let exchangeRate: number | null = null;
    if (payrollCurrency !== companyCurrency) {
      try {
        const currencyService = new CurrencyService();
        exchangeRate = await currencyService.getExchangeRate(
          payrollCurrency,
          companyCurrency,
          companyId
        );
      } catch (error) {
        exchangeRate = null;
      }
    }

    // Parse all salary components
    const basicSalary = parseFloat(data.basicSalary) || 0;
    const overtimeHours = parseFloat(data.overtimeHours) || 0;
    const overtimePay = parseFloat(data.overtimePay) || 0;
    const bonus = parseFloat(data.bonus) || 0;
    const commission = parseFloat(data.commission) || 0;
    
    // Allowances
    const housingAllowance = parseFloat(data.housingAllowance) || 0;
    const transportAllowance = parseFloat(data.transportAllowance) || 0;
    const medicalAllowance = parseFloat(data.medicalAllowance) || 0;
    const otherAllowances = parseFloat(data.otherAllowances) || 0;
    const allowances = parseFloat(data.allowances) || 0;
    const totalAllowances = allowances + housingAllowance + transportAllowance + medicalAllowance + otherAllowances;

    // Deductions
    const taxAmount = parseFloat(data.taxAmount) || 0;
    const insuranceAmount = parseFloat(data.insuranceAmount) || 0;
    const otherDeductions = parseFloat(data.otherDeductions) || 0;
    const deductions = parseFloat(data.deductions) || 0;
    const totalDeductions = deductions + taxAmount + insuranceAmount + otherDeductions;

    // Calculate gross and net salary
    const grossSalary = basicSalary + totalAllowances + overtimePay + bonus + commission;
    let finalNetSalary = grossSalary - totalDeductions;

    // Auto-calculate tax if needed and country is available
    let finalTaxAmount = taxAmount;
    if (!taxAmount && company?.country) {
      try {
        const payrollConfigService = new PayrollConfigService();
        finalTaxAmount = await payrollConfigService.calculateTax(grossSalary, company.country, companyId);
        finalNetSalary = grossSalary - (totalDeductions - taxAmount + finalTaxAmount);
      } catch (error) {
        // Use provided tax or 0
        finalTaxAmount = taxAmount;
      }
    }

    // Get country code from company or data
    const countryCode = data.countryCode || company?.country || null;

    const payroll = await prisma.payroll.create({
      data: {
        employeeId: data.employeeId,
        month: data.month,
        year: data.year,
        basicSalary,
        allowances: totalAllowances,
        deductions: totalDeductions,
        netSalary: finalNetSalary >= 0 ? finalNetSalary : 0,
        status: data.status || 'draft',
        notes: data.notes,
        companyId,
        currency: payrollCurrency,
        exchangeRate: exchangeRate,
        // Advanced fields
        overtimeHours: overtimeHours > 0 ? overtimeHours : null,
        overtimePay: overtimePay > 0 ? overtimePay : null,
        bonus: bonus > 0 ? bonus : null,
        commission: commission > 0 ? commission : null,
        grossSalary: grossSalary > 0 ? grossSalary : null,
        taxAmount: finalTaxAmount > 0 ? finalTaxAmount : null,
        insuranceAmount: insuranceAmount > 0 ? insuranceAmount : null,
        otherDeductions: otherDeductions > 0 ? otherDeductions : null,
        // Allowance breakdown
        housingAllowance: housingAllowance > 0 ? housingAllowance : null,
        transportAllowance: transportAllowance > 0 ? transportAllowance : null,
        medicalAllowance: medicalAllowance > 0 ? medicalAllowance : null,
        otherAllowances: otherAllowances > 0 ? otherAllowances : null,
        // Payroll configuration
        payrollTemplateId: data.payrollTemplateId || null,
        countryCode: countryCode,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
        payrollTemplate: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
    });

    // Emit webhook for payroll creation
    WebhookService.emit('payroll.created', 'payroll', payroll.id, companyId, payroll);

    return payroll;
  }

  async getPayrolls(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
    };

    if (filters.employeeId) {
      where.employeeId = filters.employeeId;
    }

    if (filters.month) {
      where.month = filters.month;
    }

    if (filters.year) {
      where.year = filters.year;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.search) {
      where.OR = [
        {
          employee: {
            firstName: { contains: filters.search },
          },
        },
        {
          employee: {
            lastName: { contains: filters.search },
          },
        },
        {
          employee: {
            employeeId: { contains: filters.search },
          },
        },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.year = 'desc';
      orderBy.month = 'desc';
      orderBy.createdAt = 'desc';
    }

    const [payrolls, total] = await Promise.all([
      prisma.payroll.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          employee: {
            select: {
              id: true,
              employeeId: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.payroll.count({ where }),
    ]);

    return { payrolls, total };
  }

  async getPayrollById(id: string, companyId: string) {
    const payroll = await prisma.payroll.findFirst({
      where: {
        id,
        companyId,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            userId: true,
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        payrollTemplate: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        transactions: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!payroll) {
      throw new AppError('Payroll not found', 404);
    }

    return payroll;
  }

  // Get payrolls for a specific user (through employee-user link)
  async getPayrollsByUserId(userId: string, companyId: string, pagination: PaginationParams, filters: any = {}) {
    // Find employee linked to this user
    const employee = await prisma.employee.findFirst({
      where: {
        userId,
        companyId,
      },
      select: { id: true },
    });

    if (!employee) {
      return { payrolls: [], total: 0 };
    }

    // Get payrolls for this employee
    return await this.getPayrolls(companyId, pagination, {
      ...filters,
      employeeId: employee.id,
    });
  }

  async updatePayroll(id: string, data: any, companyId: string) {
    await this.getPayrollById(id, companyId);

    const existing = await prisma.payroll.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Payroll not found', 404);
    }

    // Get company currency
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { currency: true, country: true },
    });

    const payrollCurrency = data.currency || existing.currency || company?.currency || 'AED';
    const companyCurrency = company?.currency || 'AED';

    // Get exchange rate if currency differs
    let exchangeRate: number | null = existing.exchangeRate ? Number(existing.exchangeRate) : null;
    if (payrollCurrency !== companyCurrency && data.currency) {
      try {
        const currencyService = new CurrencyService();
        exchangeRate = await currencyService.getExchangeRate(
          payrollCurrency,
          companyCurrency,
          companyId
        );
      } catch (error) {
        exchangeRate = null;
      }
    }

    // Parse all salary components
    const basicSalary = data.basicSalary !== undefined ? parseFloat(data.basicSalary) : (existing?.basicSalary ? Number(existing.basicSalary) : 0);
    const overtimeHours = data.overtimeHours !== undefined ? parseFloat(data.overtimeHours) : (existing?.overtimeHours ? Number(existing.overtimeHours) : 0);
    const overtimePay = data.overtimePay !== undefined ? parseFloat(data.overtimePay) : (existing?.overtimePay ? Number(existing.overtimePay) : 0);
    const bonus = data.bonus !== undefined ? parseFloat(data.bonus) : (existing?.bonus ? Number(existing.bonus) : 0);
    const commission = data.commission !== undefined ? parseFloat(data.commission) : (existing?.commission ? Number(existing.commission) : 0);
    
    // Allowances
    const housingAllowance = data.housingAllowance !== undefined ? parseFloat(data.housingAllowance) : (existing?.housingAllowance ? Number(existing.housingAllowance) : 0);
    const transportAllowance = data.transportAllowance !== undefined ? parseFloat(data.transportAllowance) : (existing?.transportAllowance ? Number(existing.transportAllowance) : 0);
    const medicalAllowance = data.medicalAllowance !== undefined ? parseFloat(data.medicalAllowance) : (existing?.medicalAllowance ? Number(existing.medicalAllowance) : 0);
    const otherAllowances = data.otherAllowances !== undefined ? parseFloat(data.otherAllowances) : (existing?.otherAllowances ? Number(existing.otherAllowances) : 0);
    const allowances = data.allowances !== undefined ? parseFloat(data.allowances) : (existing?.allowances ? Number(existing.allowances) : 0);
    const totalAllowances = allowances + housingAllowance + transportAllowance + medicalAllowance + otherAllowances;

    // Deductions
    const taxAmount = data.taxAmount !== undefined ? parseFloat(data.taxAmount) : (existing?.taxAmount ? Number(existing.taxAmount) : 0);
    const insuranceAmount = data.insuranceAmount !== undefined ? parseFloat(data.insuranceAmount) : (existing?.insuranceAmount ? Number(existing.insuranceAmount) : 0);
    const otherDeductions = data.otherDeductions !== undefined ? parseFloat(data.otherDeductions) : (existing?.otherDeductions ? Number(existing.otherDeductions) : 0);
    const deductions = data.deductions !== undefined ? parseFloat(data.deductions) : (existing?.deductions ? Number(existing.deductions) : 0);
    const totalDeductions = deductions + taxAmount + insuranceAmount + otherDeductions;

    // Calculate gross and net salary
    const grossSalary = basicSalary + totalAllowances + overtimePay + bonus + commission;
    const netSalary = grossSalary - totalDeductions;

    // Auto-calculate tax if needed
    let finalTaxAmount = taxAmount;
    if (!taxAmount && company?.country && !existing.taxAmount) {
      try {
        const payrollConfigService = new PayrollConfigService();
        finalTaxAmount = await payrollConfigService.calculateTax(grossSalary, company.country, companyId);
      } catch (error) {
        // Use existing tax or 0
        finalTaxAmount = existing.taxAmount ? Number(existing.taxAmount) : 0;
      }
    }

    const updateData: any = {};
    if (data.month !== undefined) updateData.month = data.month;
    if (data.year !== undefined) updateData.year = data.year;
    if (data.basicSalary !== undefined) updateData.basicSalary = basicSalary;
    if (data.allowances !== undefined || data.housingAllowance !== undefined || data.transportAllowance !== undefined || data.medicalAllowance !== undefined || data.otherAllowances !== undefined) {
      updateData.allowances = totalAllowances;
      updateData.housingAllowance = housingAllowance > 0 ? housingAllowance : null;
      updateData.transportAllowance = transportAllowance > 0 ? transportAllowance : null;
      updateData.medicalAllowance = medicalAllowance > 0 ? medicalAllowance : null;
      updateData.otherAllowances = otherAllowances > 0 ? otherAllowances : null;
    }
    if (data.deductions !== undefined || data.taxAmount !== undefined || data.insuranceAmount !== undefined || data.otherDeductions !== undefined) {
      updateData.deductions = totalDeductions;
      updateData.taxAmount = finalTaxAmount > 0 ? finalTaxAmount : null;
      updateData.insuranceAmount = insuranceAmount > 0 ? insuranceAmount : null;
      updateData.otherDeductions = otherDeductions > 0 ? otherDeductions : null;
    }
    if (data.overtimeHours !== undefined) updateData.overtimeHours = overtimeHours > 0 ? overtimeHours : null;
    if (data.overtimePay !== undefined) updateData.overtimePay = overtimePay > 0 ? overtimePay : null;
    if (data.bonus !== undefined) updateData.bonus = bonus > 0 ? bonus : null;
    if (data.commission !== undefined) updateData.commission = commission > 0 ? commission : null;
    if (data.currency !== undefined) {
      updateData.currency = payrollCurrency;
      updateData.exchangeRate = exchangeRate;
    }
    if (data.status !== undefined) updateData.status = data.status;
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.payrollTemplateId !== undefined) updateData.payrollTemplateId = data.payrollTemplateId || null;
    if (data.countryCode !== undefined) {
      updateData.countryCode = data.countryCode || company?.country || null;
    }
    
    updateData.grossSalary = grossSalary > 0 ? grossSalary : null;
    updateData.netSalary = netSalary >= 0 ? netSalary : 0;

    const updatedPayroll = await prisma.payroll.update({
      where: { id },
      data: updateData,
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for payroll update
    WebhookService.emit('payroll.updated', 'payroll', updatedPayroll.id, companyId, updatedPayroll);

    return updatedPayroll;
  }

  async deletePayroll(id: string, companyId: string) {
    const payroll = await this.getPayrollById(id, companyId);
    await prisma.payroll.delete({
      where: { id },
    });

    // Emit webhook for payroll deletion
    WebhookService.emit('payroll.deleted', 'payroll', payroll.id, companyId, { id: payroll.id, employeeId: payroll.employeeId });
  }

  async processPayroll(id: string, companyId: string) {
    const payroll = await this.getPayrollById(id, companyId);

    if (payroll.status === 'processed' || payroll.status === 'paid') {
      throw new AppError('Payroll is already processed or paid', 400);
    }

    const processedPayroll = await prisma.payroll.update({
      where: { id },
      data: {
        status: 'processed',
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for payroll processing
    WebhookService.emit('payroll.processed', 'payroll', processedPayroll.id, companyId, processedPayroll);

    return processedPayroll;
  }

  async markPayrollAsPaid(id: string, companyId: string) {
    const payroll = await this.getPayrollById(id, companyId);

    if (payroll.status === 'paid') {
      throw new AppError('Payroll is already marked as paid', 400);
    }

    const paidPayroll = await prisma.payroll.update({
      where: { id },
      data: {
        status: 'paid',
        paidAt: new Date(),
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for payroll payment
    WebhookService.emit('payroll.paid', 'payroll', paidPayroll.id, companyId, paidPayroll);

    return paidPayroll;
  }

  // ==================== PAYROLL TRANSACTION LINKING ====================
  async linkTransactionToPayroll(
    payrollId: string,
    transactionType: string,
    transactionId: string,
    companyId: string,
    amount?: number,
    notes?: string
  ) {
    // Verify payroll exists and belongs to company
    const payroll = await this.getPayrollById(payrollId, companyId);

    // Check if employee-user linking is enabled for the company
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { employeeUserLinkingEnabled: true },
    });

    if (!company?.employeeUserLinkingEnabled) {
      throw new AppError('Employee-user linking is disabled for this company', 403);
    }

    // Verify that the employee has a linked user (required for transaction linking)
    const employee = await prisma.employee.findUnique({
      where: { id: payroll.employeeId },
      select: { id: true, userId: true, user: { select: { id: true, email: true } } },
    });

    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    if (!employee.userId || !employee.user) {
      throw new AppError('Employee must be linked to a user before linking transactions to payroll', 400);
    }

    // Verify the transaction exists and belongs to the same employee
    if (transactionType === 'leave_request') {
      const leaveRequest = await prisma.leaveRequest.findFirst({
        where: {
          id: transactionId,
          companyId,
          employeeId: payroll.employeeId,
        },
      });

      if (!leaveRequest) {
        throw new AppError('Leave request not found or does not belong to this employee', 404);
      }
    }

    // Check if link already exists
    const existing = await prisma.payrollTransaction.findFirst({
      where: {
        payrollId,
        transactionType,
        transactionId,
      },
    });

    if (existing) {
      throw new AppError('Transaction is already linked to this payroll', 400);
    }

    return await prisma.payrollTransaction.create({
      data: {
        payrollId,
        transactionType,
        transactionId,
        companyId,
        amount: amount ? amount : null,
        notes: notes || null,
      },
      include: {
        payroll: {
          select: {
            id: true,
            month: true,
            year: true,
            employee: {
              select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  async unlinkTransactionFromPayroll(
    payrollId: string,
    transactionType: string,
    transactionId: string,
    companyId: string
  ) {
    // Verify payroll exists
    await this.getPayrollById(payrollId, companyId);

    const transaction = await prisma.payrollTransaction.findFirst({
      where: {
        payrollId,
        transactionType,
        transactionId,
        companyId,
      },
    });

    if (!transaction) {
      throw new AppError('Transaction link not found', 404);
    }

    await prisma.payrollTransaction.delete({
      where: { id: transaction.id },
    });

    return { message: 'Transaction unlinked successfully' };
  }

  async getPayrollTransactions(payrollId: string, companyId: string) {
    // Verify payroll exists
    await this.getPayrollById(payrollId, companyId);

    const transactions = await prisma.payrollTransaction.findMany({
      where: {
        payrollId,
        companyId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Enrich with transaction details
    const enrichedTransactions = await Promise.all(
      transactions.map(async (tx) => {
        let transactionDetails: any = null;

        if (tx.transactionType === 'leave_request') {
          const leaveRequest = await prisma.leaveRequest.findUnique({
            where: { id: tx.transactionId },
            select: {
              id: true,
              type: true,
              startDate: true,
              endDate: true,
              days: true,
              status: true,
              reason: true,
            },
          });
          transactionDetails = leaveRequest;
        }

        return {
          ...tx,
          transactionDetails,
        };
      })
    );

    return enrichedTransactions;
  }

  async checkEmployeeUserLinkingEnabled(companyId: string): Promise<boolean> {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { employeeUserLinkingEnabled: true },
    });

    return company?.employeeUserLinkingEnabled ?? true;
  }

  async linkEmployeeToUser(employeeId: string, userId: string, companyId: string) {
    // Check if employee-user linking is enabled
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { employeeUserLinkingEnabled: true },
    });

    if (!company?.employeeUserLinkingEnabled) {
      throw new AppError('Employee-user linking is disabled for this company', 403);
    }

    // Verify employee exists and belongs to company
    await this.getEmployeeById(employeeId, companyId);

    // Verify user exists and belongs to company
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId,
      },
    });

    if (!user) {
      throw new AppError('User not found or does not belong to this company', 404);
    }

    // Check if user is already linked to another employee
    const existingEmployee = await prisma.employee.findFirst({
      where: {
        userId,
        companyId,
        id: { not: employeeId },
      },
    });

    if (existingEmployee) {
      throw new AppError('User is already linked to another employee', 400);
    }

    const linkedEmployee = await prisma.employee.update({
      where: { id: employeeId },
      data: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for employee linking
    WebhookService.emit('employee.linked', 'employee', linkedEmployee.id, companyId, linkedEmployee);

    return linkedEmployee;
  }

  async unlinkEmployeeFromUser(employeeId: string, companyId: string) {
    // Check if employee-user linking is enabled
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { employeeUserLinkingEnabled: true },
    });

    if (!company?.employeeUserLinkingEnabled) {
      throw new AppError('Employee-user linking is disabled for this company', 403);
    }

    await this.getEmployeeById(employeeId, companyId);

    const unlinkedEmployee = await prisma.employee.update({
      where: { id: employeeId },
      data: { userId: null },
      include: {
        department: true,
        designation: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Emit webhook for employee unlinking
    WebhookService.emit('employee.unlinked', 'employee', unlinkedEmployee.id, companyId, unlinkedEmployee);

    return unlinkedEmployee;
  }
}

