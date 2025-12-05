import { Router } from 'express';
import { CompanyController } from '../controllers/company.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const companyController = new CompanyController();

router.use(authenticate);

// ==================== EDIT LOG ROUTES ====================
router.post('/edit-log/enable', companyController.enableEditLog.bind(companyController) as any);
router.post('/edit-log/disable', companyController.disableEditLog.bind(companyController) as any);
router.get('/edit-log/status', companyController.getEditLogStatus.bind(companyController) as any);

// ==================== EMPLOYEE-USER LINKING ROUTES ====================
router.post('/employee-user-linking/enable', companyController.enableEmployeeUserLinking.bind(companyController) as any);
router.post('/employee-user-linking/disable', companyController.disableEmployeeUserLinking.bind(companyController) as any);
router.get('/employee-user-linking/status', companyController.getEmployeeUserLinkingStatus.bind(companyController) as any);

// ==================== COMPANY ADMIN: OWN COMPANY ====================
// Company admin can view and update their own company (limited fields)
// NOTE: These routes must come before /:id routes to avoid route conflicts
router.get('/me/company', companyController.getMyCompany.bind(companyController) as any);
router.put('/me/company', companyController.updateMyCompany.bind(companyController) as any);

// ==================== SUPER ADMIN: COMPANY MANAGEMENT ====================
// Only super admin can manage companies (create, update, delete, view all)
router.post('/', companyController.createCompany.bind(companyController) as any);
router.get('/', companyController.getCompanies.bind(companyController) as any);
// Specific routes must come before generic /:id route to avoid route conflicts
router.post('/:id/activate', companyController.activateCompany.bind(companyController) as any);
router.post('/:id/deactivate', companyController.deactivateCompany.bind(companyController) as any);
router.post('/:id/restore', companyController.restoreCompany.bind(companyController) as any);
router.delete('/:id/permanent', companyController.permanentlyDeleteCompany.bind(companyController) as any);
router.get('/:id', companyController.getCompanyById.bind(companyController) as any);
router.put('/:id', companyController.updateCompany.bind(companyController) as any);
router.delete('/:id', companyController.deleteCompany.bind(companyController) as any);

export default router;

