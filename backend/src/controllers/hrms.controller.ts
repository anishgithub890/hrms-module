import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { HRMSService } from '../services/hrms.service';
import { ScheduledPayrollService } from '../services/scheduled-payroll.service';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';

const hrmsService = new HRMSService();
const scheduledPayrollService = new ScheduledPayrollService();

export class HRMSController {
  // ==================== EMPLOYEES ====================
  async createEmployee(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const employee = await hrmsService.createEmployee(
        req.body,
        req.user.companyId
      );
      sendSuccess(res, employee, 'Employee created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getEmployees(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.departmentId) filters.departmentId = req.query.departmentId;
      if (req.query.designationId) filters.designationId = req.query.designationId;
      if (req.query.status) filters.status = req.query.status;
      if (req.query.search) {
        filters.OR = [
          { firstName: { contains: req.query.search as string, mode: 'insensitive' } },
          { lastName: { contains: req.query.search as string, mode: 'insensitive' } },
          { employeeId: { contains: req.query.search as string, mode: 'insensitive' } },
          { email: { contains: req.query.search as string, mode: 'insensitive' } },
        ];
      }

      const { employees, total } = await hrmsService.getEmployees(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, employees, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getEmployeeById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const employee = await hrmsService.getEmployeeById(req.params.id, req.user.companyId);
      sendSuccess(res, employee);
    } catch (error) {
      next(error);
    }
  }

  async updateEmployee(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const employee = await hrmsService.updateEmployee(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, employee, 'Employee updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteEmployee(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await hrmsService.deleteEmployee(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Employee deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== DEPARTMENTS ====================
  async createDepartment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const department = await hrmsService.createDepartment(
        req.body,
        req.user.companyId
      );
      sendSuccess(res, department, 'Department created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getDepartments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const departments = await hrmsService.getDepartments(req.user.companyId);
      sendSuccess(res, departments);
    } catch (error) {
      next(error);
    }
  }

  async updateDepartment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const department = await hrmsService.updateDepartment(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, department, 'Department updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteDepartment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await hrmsService.deleteDepartment(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Department deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== DESIGNATIONS ====================
  async createDesignation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const designation = await hrmsService.createDesignation(
        req.body,
        req.user.companyId
      );
      sendSuccess(res, designation, 'Designation created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getDesignations(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const designations = await hrmsService.getDesignations(
        req.user.companyId,
        req.query.departmentId as string | undefined
      );
      sendSuccess(res, designations);
    } catch (error) {
      next(error);
    }
  }

  async updateDesignation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const designation = await hrmsService.updateDesignation(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, designation, 'Designation updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteDesignation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await hrmsService.deleteDesignation(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Designation deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ATTENDANCE ====================
  async createAttendance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const attendance = await hrmsService.createAttendance(
        req.body,
        req.user.companyId
      );
      sendSuccess(res, attendance, 'Attendance created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getAttendance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.employeeId) filters.employeeId = req.query.employeeId as string;
      if (req.query.date) {
        filters.date = req.query.date as string;
      }
      if (req.query.status) filters.status = req.query.status as string;
      if (req.query.search) filters.search = req.query.search as string;

      const { attendances, total } = await hrmsService.getAttendance(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, attendances, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async checkIn(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      let employeeId = req.body.employeeId;
      
      // If employeeId not provided, find employee by userId
      if (!employeeId) {
        const employee = await hrmsService.getEmployeeByUserId(req.user.id, req.user.companyId);
        if (!employee) {
          return sendError(res, 'Employee record not found for this user', 404);
        }
        employeeId = employee.id;
      }

      const attendance = await hrmsService.markCheckIn(employeeId, req.user.companyId);
      sendSuccess(res, attendance, 'Checked in successfully');
    } catch (error) {
      next(error);
    }
  }

  async checkOut(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      let employeeId = req.body.employeeId;
      
      // If employeeId not provided, find employee by userId
      if (!employeeId) {
        const employee = await hrmsService.getEmployeeByUserId(req.user.id, req.user.companyId);
        if (!employee) {
          return sendError(res, 'Employee record not found for this user', 404);
        }
        employeeId = employee.id;
      }

      const attendance = await hrmsService.markCheckOut(employeeId, req.user.companyId);
      sendSuccess(res, attendance, 'Checked out successfully');
    } catch (error) {
      next(error);
    }
  }

  async getAttendanceById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const attendance = await hrmsService.getAttendanceById(req.params.id, req.user.companyId);
      sendSuccess(res, attendance, 'Attendance retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateAttendance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const attendance = await hrmsService.updateAttendance(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, attendance, 'Attendance updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteAttendance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await hrmsService.deleteAttendance(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Attendance deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== LEAVE REQUESTS ====================
  async createLeaveRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      let employeeId = req.body.employeeId;
      
      // If employeeId not provided, find employee by userId
      if (!employeeId) {
        const employee = await hrmsService.getEmployeeByUserId(req.user.id, req.user.companyId);
        if (!employee) {
          return sendError(res, 'Employee record not found for this user', 404);
        }
        employeeId = employee.id;
      }

      const leaveRequest = await hrmsService.createLeaveRequest(
        req.body,
        req.user.companyId,
        employeeId
      );
      sendSuccess(res, leaveRequest, 'Leave request created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getLeaveRequests(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.employeeId) filters.employeeId = req.query.employeeId as string;
      if (req.query.status) filters.status = req.query.status as string;
      if (req.query.type) filters.type = req.query.type as string;
      if (req.query.search) filters.search = req.query.search as string;

      const { leaveRequests, total } = await hrmsService.getLeaveRequests(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, leaveRequests, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async approveLeaveRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const leaveRequest = await hrmsService.approveLeaveRequest(
        req.params.id,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, leaveRequest, 'Leave request approved successfully');
    } catch (error) {
      next(error);
    }
  }

  async rejectLeaveRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const leaveRequest = await hrmsService.rejectLeaveRequest(
        req.params.id,
        req.user.companyId,
        req.body.rejectionReason || ''
      );
      sendSuccess(res, leaveRequest, 'Leave request rejected successfully');
    } catch (error) {
      next(error);
    }
  }

  async getLeaveRequestById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const leaveRequest = await hrmsService.getLeaveRequestById(req.params.id, req.user.companyId);
      sendSuccess(res, leaveRequest, 'Leave request retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateLeaveRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const leaveRequest = await hrmsService.updateLeaveRequest(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, leaveRequest, 'Leave request updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteLeaveRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await hrmsService.deleteLeaveRequest(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Leave request deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async cancelLeaveRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const leaveRequest = await hrmsService.cancelLeaveRequest(req.params.id, req.user.companyId);
      sendSuccess(res, leaveRequest, 'Leave request cancelled successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateLeaveRequestStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only company admin or super admin can update status
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only admins can update leave request status', 403);
      }

      const { status, rejectionReason } = req.body;

      if (!status || !['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
        return sendError(res, 'Invalid status. Must be one of: pending, approved, rejected, cancelled', 400);
      }

      const leaveRequest = await hrmsService.updateLeaveRequestStatus(
        req.params.id,
        req.user.companyId,
        status,
        req.user.id, // approvedBy
        rejectionReason
      );

      sendSuccess(res, leaveRequest, `Leave request status updated to ${status} successfully`);
    } catch (error) {
      next(error);
    }
  }

  // ==================== PAYROLL ====================
  async createPayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const payroll = await hrmsService.createPayroll(
        req.body,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Payroll created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getPayrolls(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      // If userId is provided, get payrolls for that user's linked employee
      if (req.query.userId) {
        const { payrolls, total } = await hrmsService.getPayrollsByUserId(
          req.query.userId as string,
          req.user.companyId,
          pagination,
          filters
        );
        return sendPaginated(res, payrolls, { ...pagination, total });
      }

      if (req.query.employeeId) filters.employeeId = req.query.employeeId as string;
      if (req.query.month) filters.month = parseInt(req.query.month as string);
      if (req.query.year) filters.year = parseInt(req.query.year as string);
      if (req.query.status) filters.status = req.query.status as string;
      if (req.query.search) filters.search = req.query.search as string;

      const { payrolls, total } = await hrmsService.getPayrolls(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, payrolls, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getPayrollById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const payroll = await hrmsService.getPayrollById(req.params.id, req.user.companyId);
      sendSuccess(res, payroll, 'Payroll retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async updatePayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const payroll = await hrmsService.updatePayroll(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Payroll updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await hrmsService.deletePayroll(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Payroll deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async processPayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const payroll = await hrmsService.processPayroll(
        req.params.id,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Payroll processed successfully');
    } catch (error) {
      next(error);
    }
  }

  async markPayrollAsPaid(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const payroll = await hrmsService.markPayrollAsPaid(
        req.params.id,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Payroll marked as paid successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== PAYROLL TRANSACTION LINKING ====================
  async linkTransactionToPayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { transactionType, transactionId, amount, notes } = req.body;

      if (!transactionType || !transactionId) {
        return sendError(res, 'transactionType and transactionId are required', 400);
      }

      const result = await hrmsService.linkTransactionToPayroll(
        req.params.id,
        transactionType,
        transactionId,
        req.user.companyId,
        amount,
        notes
      );
      sendSuccess(res, result, 'Transaction linked to payroll successfully');
    } catch (error) {
      next(error);
    }
  }

  async unlinkTransactionFromPayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { transactionType, transactionId } = req.body;

      if (!transactionType || !transactionId) {
        return sendError(res, 'transactionType and transactionId are required', 400);
      }

      const result = await hrmsService.unlinkTransactionFromPayroll(
        req.params.id,
        transactionType,
        transactionId,
        req.user.companyId
      );
      sendSuccess(res, result, 'Transaction unlinked from payroll successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPayrollTransactions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const transactions = await hrmsService.getPayrollTransactions(
        req.params.id,
        req.user.companyId
      );
      sendSuccess(res, transactions, 'Payroll transactions retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async checkEmployeeUserLinkingEnabled(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const enabled = await hrmsService.checkEmployeeUserLinkingEnabled(req.user.companyId);
      sendSuccess(res, { enabled }, 'Employee-user linking status retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== EMPLOYEE-USER LINKING ====================
  async linkEmployeeToUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only admins can link employees to users
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only admins can link employees to users', 403);
      }

      const { userId } = req.body;

      if (!userId) {
        return sendError(res, 'userId is required', 400);
      }

      const employee = await hrmsService.linkEmployeeToUser(
        req.params.id,
        userId,
        req.user.companyId
      );
      sendSuccess(res, employee, 'Employee linked to user successfully');
    } catch (error) {
      next(error);
    }
  }

  async unlinkEmployeeFromUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Only admins can unlink employees from users
      if (!req.user.isCompanyAdmin && !req.user.isSuperAdmin) {
        return sendError(res, 'Only admins can unlink employees from users', 403);
      }

      const employee = await hrmsService.unlinkEmployeeFromUser(
        req.params.id,
        req.user.companyId
      );
      sendSuccess(res, employee, 'Employee unlinked from user successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== SCHEDULED PAYROLL ====================
  async schedulePayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { scheduledAt } = req.body;

      if (!scheduledAt) {
        return sendError(res, 'scheduledAt is required', 400);
      }

      const scheduledDate = new Date(scheduledAt);
      if (isNaN(scheduledDate.getTime())) {
        return sendError(res, 'Invalid scheduledAt date format', 400);
      }

      const payroll = await scheduledPayrollService.schedulePayroll(
        req.params.id,
        scheduledDate,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Payroll scheduled successfully');
    } catch (error) {
      next(error);
    }
  }

  async cancelScheduledPayroll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const payroll = await scheduledPayrollService.cancelScheduledPayroll(
        req.params.id,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Scheduled payroll cancelled successfully');
    } catch (error) {
      next(error);
    }
  }

  async getScheduledPayrolls(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const result = await scheduledPayrollService.getScheduledPayrolls(
        req.user.companyId,
        pagination
      );
      sendPaginated(res, result.data, result.pagination, 'Scheduled payrolls retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async schedulePayment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { paymentScheduledAt } = req.body;

      if (!paymentScheduledAt) {
        return sendError(res, 'paymentScheduledAt is required', 400);
      }

      const scheduledDate = new Date(paymentScheduledAt);
      if (isNaN(scheduledDate.getTime())) {
        return sendError(res, 'Invalid paymentScheduledAt date format', 400);
      }

      const payroll = await scheduledPayrollService.schedulePayment(
        req.params.id,
        scheduledDate,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Payment scheduled successfully');
    } catch (error) {
      next(error);
    }
  }

  async cancelScheduledPayment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const payroll = await scheduledPayrollService.cancelScheduledPayment(
        req.params.id,
        req.user.companyId
      );
      sendSuccess(res, payroll, 'Scheduled payment cancelled successfully');
    } catch (error) {
      next(error);
    }
  }
}

