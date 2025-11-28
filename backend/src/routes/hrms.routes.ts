import { Router } from 'express';
import { HRMSController } from '../controllers/hrms.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const hrmsController = new HRMSController();

// All HRMS routes require authentication
router.use(authenticate);

// ==================== EMPLOYEES ====================
router.post('/employees', checkPermission('hrms.employees.create'), hrmsController.createEmployee.bind(hrmsController) as any);
router.get('/employees', checkPermission('hrms.employees.read'), hrmsController.getEmployees.bind(hrmsController) as any);
router.get('/employees/:id', checkPermission('hrms.employees.read'), hrmsController.getEmployeeById.bind(hrmsController) as any);
router.put('/employees/:id', checkPermission('hrms.employees.update'), hrmsController.updateEmployee.bind(hrmsController) as any);
router.delete('/employees/:id', checkPermission('hrms.employees.delete'), hrmsController.deleteEmployee.bind(hrmsController) as any);

// ==================== DEPARTMENTS ====================
router.post('/departments', checkPermission('hrms.departments.create'), hrmsController.createDepartment.bind(hrmsController) as any);
router.get('/departments', checkPermission('hrms.departments.read'), hrmsController.getDepartments.bind(hrmsController) as any);
router.put('/departments/:id', checkPermission('hrms.departments.update'), hrmsController.updateDepartment.bind(hrmsController) as any);
router.delete('/departments/:id', checkPermission('hrms.departments.delete'), hrmsController.deleteDepartment.bind(hrmsController) as any);

// ==================== DESIGNATIONS ====================
router.post('/designations', checkPermission('hrms.designations.create'), hrmsController.createDesignation.bind(hrmsController) as any);
router.get('/designations', checkPermission('hrms.designations.read'), hrmsController.getDesignations.bind(hrmsController) as any);
router.put('/designations/:id', checkPermission('hrms.designations.update'), hrmsController.updateDesignation.bind(hrmsController) as any);
router.delete('/designations/:id', checkPermission('hrms.designations.delete'), hrmsController.deleteDesignation.bind(hrmsController) as any);

// ==================== ATTENDANCE ====================
router.post('/attendance', checkPermission('hrms.attendance.create'), hrmsController.createAttendance.bind(hrmsController) as any);
router.get('/attendance', checkPermission('hrms.attendance.read'), hrmsController.getAttendance.bind(hrmsController) as any);
router.get('/attendance/:id', checkPermission('hrms.attendance.read'), hrmsController.getAttendanceById.bind(hrmsController) as any);
router.put('/attendance/:id', checkPermission('hrms.attendance.update'), hrmsController.updateAttendance.bind(hrmsController) as any);
router.delete('/attendance/:id', checkPermission('hrms.attendance.delete'), hrmsController.deleteAttendance.bind(hrmsController) as any);
router.post('/attendance/check-in', checkPermission('hrms.attendance.create'), hrmsController.checkIn.bind(hrmsController) as any);
router.post('/attendance/check-out', checkPermission('hrms.attendance.create'), hrmsController.checkOut.bind(hrmsController) as any);

// ==================== LEAVE REQUESTS ====================
router.post('/leave-requests', checkPermission('hrms.leave.create'), hrmsController.createLeaveRequest.bind(hrmsController) as any);
router.get('/leave-requests', checkPermission('hrms.leave.read'), hrmsController.getLeaveRequests.bind(hrmsController) as any);
router.get('/leave-requests/:id', checkPermission('hrms.leave.read'), hrmsController.getLeaveRequestById.bind(hrmsController) as any);
router.put('/leave-requests/:id', checkPermission('hrms.leave.update'), hrmsController.updateLeaveRequest.bind(hrmsController) as any);
router.delete('/leave-requests/:id', checkPermission('hrms.leave.delete'), hrmsController.deleteLeaveRequest.bind(hrmsController) as any);
router.post('/leave-requests/:id/approve', checkPermission('hrms.leave.approve'), hrmsController.approveLeaveRequest.bind(hrmsController) as any);
router.post('/leave-requests/:id/reject', checkPermission('hrms.leave.approve'), hrmsController.rejectLeaveRequest.bind(hrmsController) as any);
router.post('/leave-requests/:id/cancel', checkPermission('hrms.leave.update'), hrmsController.cancelLeaveRequest.bind(hrmsController) as any);
router.patch('/leave-requests/:id/status', checkPermission('hrms.leave.approve'), hrmsController.updateLeaveRequestStatus.bind(hrmsController) as any);

// ==================== PAYROLL ====================
router.post('/payrolls', checkPermission('hrms.payroll.create'), hrmsController.createPayroll.bind(hrmsController) as any);
router.get('/payrolls', checkPermission('hrms.payroll.read'), hrmsController.getPayrolls.bind(hrmsController) as any);
router.get('/payrolls/:id', checkPermission('hrms.payroll.read'), hrmsController.getPayrollById.bind(hrmsController) as any);
router.put('/payrolls/:id', checkPermission('hrms.payroll.update'), hrmsController.updatePayroll.bind(hrmsController) as any);
router.delete('/payrolls/:id', checkPermission('hrms.payroll.delete'), hrmsController.deletePayroll.bind(hrmsController) as any);
router.post('/payrolls/:id/process', checkPermission('hrms.payroll.process'), hrmsController.processPayroll.bind(hrmsController) as any);
router.post('/payrolls/:id/mark-paid', checkPermission('hrms.payroll.process'), hrmsController.markPayrollAsPaid.bind(hrmsController) as any);

// ==================== PAYROLL TRANSACTION LINKING ====================
router.post('/payrolls/:id/link-transaction', checkPermission('hrms.payroll.update'), hrmsController.linkTransactionToPayroll.bind(hrmsController) as any);
router.post('/payrolls/:id/unlink-transaction', checkPermission('hrms.payroll.update'), hrmsController.unlinkTransactionFromPayroll.bind(hrmsController) as any);
router.get('/payrolls/:id/transactions', checkPermission('hrms.payroll.read'), hrmsController.getPayrollTransactions.bind(hrmsController) as any);
router.get('/payrolls/employee-user-linking-status', checkPermission('hrms.payroll.read'), hrmsController.checkEmployeeUserLinkingEnabled.bind(hrmsController) as any);

// ==================== SCHEDULED PAYROLL ====================
router.post('/payrolls/:id/schedule', checkPermission('hrms.payroll.update'), hrmsController.schedulePayroll.bind(hrmsController) as any);
router.post('/payrolls/:id/cancel-schedule', checkPermission('hrms.payroll.update'), hrmsController.cancelScheduledPayroll.bind(hrmsController) as any);
router.get('/payrolls/scheduled', checkPermission('hrms.payroll.read'), hrmsController.getScheduledPayrolls.bind(hrmsController) as any);
router.post('/payrolls/:id/schedule-payment', checkPermission('hrms.payroll.update'), hrmsController.schedulePayment.bind(hrmsController) as any);
router.post('/payrolls/:id/cancel-schedule-payment', checkPermission('hrms.payroll.update'), hrmsController.cancelScheduledPayment.bind(hrmsController) as any);

// ==================== EMPLOYEE-USER LINKING ====================
router.post('/employees/:id/link-user', checkPermission('hrms.employees.update'), hrmsController.linkEmployeeToUser.bind(hrmsController) as any);
router.post('/employees/:id/unlink-user', checkPermission('hrms.employees.update'), hrmsController.unlinkEmployeeFromUser.bind(hrmsController) as any);

export default router;

