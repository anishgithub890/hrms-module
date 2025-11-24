import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';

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

    return await prisma.employee.create({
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
            },
          },
        },
      }),
      prisma.employee.count({ where }),
    ]);

    return { employees, total };
  }

  async getEmployeeById(id: string, companyId: string) {
    const employee = await prisma.employee.findFirst({
      where: { id, companyId },
      include: {
        department: true,
        designation: true,
        user: true,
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

    return await prisma.employee.update({
      where: { id },
      data: updateData,
      include: {
        department: true,
        designation: true,
        user: true,
      },
    });
  }

  async deleteEmployee(id: string, companyId: string) {
    await this.getEmployeeById(id, companyId);
    await prisma.employee.delete({ where: { id } });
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
    return await prisma.attendance.create({
      data: {
        ...data,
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
  }

  async getAttendance(companyId: string, pagination: PaginationParams, filters: any = {}) {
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

    if (attendance) {
      attendance = await prisma.attendance.update({
        where: { id: attendance.id },
        data: {
          checkIn: new Date(),
          status: 'present',
        },
      });
    } else {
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

    return attendance;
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

    return await prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        checkOut,
        totalHours: totalHours > 0 ? totalHours : 0,
      },
    });
  }

  // ==================== LEAVE REQUESTS ====================
  async createLeaveRequest(data: any, companyId: string, employeeId: string) {
    // Calculate days
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return await prisma.leaveRequest.create({
      data: {
        ...data,
        days,
        employeeId,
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
  }

  async getLeaveRequests(companyId: string, pagination: PaginationParams, filters: any = {}) {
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

    return await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: 'approved',
        approvedBy,
        approvedAt: new Date(),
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

    return await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: 'rejected',
        rejectionReason,
      },
    });
  }

  // ==================== PAYROLL ====================
  async createPayroll(data: any, companyId: string) {
    const netSalary = data.basicSalary + data.allowances - data.deductions;

    return await prisma.payroll.create({
      data: {
        ...data,
        netSalary,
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
  }

  async getPayrolls(companyId: string, pagination: PaginationParams, filters: any = {}) {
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

  async processPayroll(id: string, companyId: string) {
    const payroll = await prisma.payroll.findFirst({
      where: { id, companyId },
    });

    if (!payroll) {
      throw new AppError('Payroll not found', 404);
    }

    return await prisma.payroll.update({
      where: { id },
      data: {
        status: 'processed',
      },
    });
  }
}

