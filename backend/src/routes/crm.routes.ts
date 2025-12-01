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

// ==================== TAGS ====================
router.post('/tags', checkPermission('crm.tags.create'), crmController.createTag.bind(crmController) as any);
router.get('/tags', checkPermission('crm.tags.read'), crmController.getTags.bind(crmController) as any);
router.post('/leads/:id/tags', checkPermission('crm.leads.update'), crmController.addTagToLead.bind(crmController) as any);
router.delete('/leads/:id/tags', checkPermission('crm.leads.update'), crmController.removeTagFromLead.bind(crmController) as any);
router.post('/contacts/:id/tags', checkPermission('crm.contacts.update'), crmController.addTagToContact.bind(crmController) as any);
router.delete('/contacts/:id/tags', checkPermission('crm.contacts.update'), crmController.removeTagFromContact.bind(crmController) as any);
router.post('/accounts/:id/tags', checkPermission('crm.accounts.update'), crmController.addTagToAccount.bind(crmController) as any);
router.delete('/accounts/:id/tags', checkPermission('crm.accounts.update'), crmController.removeTagFromAccount.bind(crmController) as any);
router.post('/deals/:id/tags', checkPermission('crm.deals.update'), crmController.addTagToDeal.bind(crmController) as any);
router.delete('/deals/:id/tags', checkPermission('crm.deals.update'), crmController.removeTagFromDeal.bind(crmController) as any);

// ==================== ATTACHMENTS ====================
router.post('/attachments', checkPermission('crm.attachments.create'), crmController.createAttachment.bind(crmController) as any);
router.get('/attachments', checkPermission('crm.attachments.read'), crmController.getAttachments.bind(crmController) as any);
router.delete('/attachments/:id', checkPermission('crm.attachments.delete'), crmController.deleteAttachment.bind(crmController) as any);

// ==================== NOTES ====================
router.post('/notes', checkPermission('crm.notes.create'), crmController.createNote.bind(crmController) as any);
router.get('/notes', checkPermission('crm.notes.read'), crmController.getNotes.bind(crmController) as any);
router.put('/notes/:id', checkPermission('crm.notes.update'), crmController.updateNote.bind(crmController) as any);
router.delete('/notes/:id', checkPermission('crm.notes.delete'), crmController.deleteNote.bind(crmController) as any);

// ==================== LEAD FOLLOW-UPS ====================
router.post('/leads/:leadId/followups', checkPermission('crm.leads.update'), crmController.createLeadFollowup.bind(crmController) as any);
router.get('/leads/:leadId/followups', checkPermission('crm.leads.read'), crmController.getLeadFollowups.bind(crmController) as any);
router.get('/leads/:leadId/followups/latest', checkPermission('crm.leads.read'), crmController.getLatestLeadFollowup.bind(crmController) as any);
router.get('/followups/:id', checkPermission('crm.leads.read'), crmController.getFollowupById.bind(crmController) as any);
router.put('/followups/:id', checkPermission('crm.leads.update'), crmController.updateFollowup.bind(crmController) as any);
router.delete('/followups/:id', checkPermission('crm.leads.update'), crmController.deleteFollowup.bind(crmController) as any);

export default router;

