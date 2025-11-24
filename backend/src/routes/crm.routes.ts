import { Router } from 'express';
import { CRMController } from '../controllers/crm.controller';
import { authenticate } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';

const router = Router();
const crmController = new CRMController();

// All CRM routes require authentication
router.use(authenticate);

// ==================== LEADS ====================
router.post('/leads', checkPermission('crm.leads.create'), crmController.createLead.bind(crmController) as any);
router.get('/leads', checkPermission('crm.leads.read'), crmController.getLeads.bind(crmController) as any);
router.get('/leads/:id', checkPermission('crm.leads.read'), crmController.getLeadById.bind(crmController) as any);
router.put('/leads/:id', checkPermission('crm.leads.update'), crmController.updateLead.bind(crmController) as any);
router.delete('/leads/:id', checkPermission('crm.leads.delete'), crmController.deleteLead.bind(crmController) as any);
router.post('/leads/:id/convert', checkPermission('crm.leads.convert'), crmController.convertLeadToContact.bind(crmController) as any);

// ==================== CONTACTS ====================
router.post('/contacts', checkPermission('crm.contacts.create'), crmController.createContact.bind(crmController) as any);
router.get('/contacts', checkPermission('crm.contacts.read'), crmController.getContacts.bind(crmController) as any);
router.get('/contacts/:id', checkPermission('crm.contacts.read'), crmController.getContactById.bind(crmController) as any);
router.put('/contacts/:id', checkPermission('crm.contacts.update'), crmController.updateContact.bind(crmController) as any);
router.delete('/contacts/:id', checkPermission('crm.contacts.delete'), crmController.deleteContact.bind(crmController) as any);

// ==================== ACCOUNTS ====================
router.post('/accounts', checkPermission('crm.accounts.create'), crmController.createAccount.bind(crmController) as any);
router.get('/accounts', checkPermission('crm.accounts.read'), crmController.getAccounts.bind(crmController) as any);
router.get('/accounts/:id', checkPermission('crm.accounts.read'), crmController.getAccountById.bind(crmController) as any);
router.put('/accounts/:id', checkPermission('crm.accounts.update'), crmController.updateAccount.bind(crmController) as any);
router.delete('/accounts/:id', checkPermission('crm.accounts.delete'), crmController.deleteAccount.bind(crmController) as any);

// ==================== DEALS ====================
router.post('/deals', checkPermission('crm.deals.create'), crmController.createDeal.bind(crmController) as any);
router.get('/deals', checkPermission('crm.deals.read'), crmController.getDeals.bind(crmController) as any);
router.get('/deals/:id', checkPermission('crm.deals.read'), crmController.getDealById.bind(crmController) as any);
router.put('/deals/:id', checkPermission('crm.deals.update'), crmController.updateDeal.bind(crmController) as any);
router.delete('/deals/:id', checkPermission('crm.deals.delete'), crmController.deleteDeal.bind(crmController) as any);

// ==================== ACTIVITIES ====================
router.post('/activities', checkPermission('crm.activities.create'), crmController.createActivity.bind(crmController) as any);
router.get('/activities', checkPermission('crm.activities.read'), crmController.getActivities.bind(crmController) as any);
router.get('/activities/:id', checkPermission('crm.activities.read'), crmController.getActivityById.bind(crmController) as any);
router.put('/activities/:id', checkPermission('crm.activities.update'), crmController.updateActivity.bind(crmController) as any);
router.delete('/activities/:id', checkPermission('crm.activities.delete'), crmController.deleteActivity.bind(crmController) as any);
router.post('/activities/:id/complete', checkPermission('crm.activities.update'), crmController.completeActivity.bind(crmController) as any);

export default router;

