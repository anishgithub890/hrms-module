import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { CRMService } from '../services/crm.service';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { logCreate, logDelete, logEditChanges } from '../middleware/edit-log.middleware';

const crmService = new CRMService();

export class CRMController {
  // ==================== LEADS ====================
  async createLead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const lead = await crmService.createLead(
        req.body,
        req.user.companyId,
        req.user.id
      );

      // Log creation
      await logCreate(req, 'lead', lead.id, lead);

      sendSuccess(res, lead, 'Lead created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getLeads(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.status) filters.status = req.query.status;
      if (req.query.assignedToId) filters.assignedToId = req.query.assignedToId;
      if (req.query.search) {
        filters.OR = [
          { firstName: { contains: req.query.search as string, mode: 'insensitive' } },
          { lastName: { contains: req.query.search as string, mode: 'insensitive' } },
          { email: { contains: req.query.search as string, mode: 'insensitive' } },
        ];
      }

      const { leads, total } = await crmService.getLeads(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, leads, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getLeadById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const lead = await crmService.getLeadById(req.params.id, req.user.companyId);
      sendSuccess(res, lead);
    } catch (error) {
      next(error);
    }
  }

  async updateLead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Get old data before update
      const oldLead = await crmService.getLeadById(req.params.id, req.user.companyId);

      const lead = await crmService.updateLead(
        req.params.id,
        req.body,
        req.user.companyId
      );

      // Log changes
      await logEditChanges(req, res, next, 'lead', lead.id, oldLead, lead);

      sendSuccess(res, lead, 'Lead updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteLead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      // Get data before delete
      const oldLead = await crmService.getLeadById(req.params.id, req.user.companyId);

      await crmService.deleteLead(req.params.id, req.user.companyId);

      // Log deletion
      await logDelete(req, 'lead', req.params.id, oldLead);

      sendSuccess(res, null, 'Lead deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async convertLeadToContact(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const contact = await crmService.convertLeadToContact(
        req.params.id,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, contact, 'Lead converted to contact successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== CONTACTS ====================
  async createContact(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const contact = await crmService.createContact(
        req.body,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, contact, 'Contact created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getContacts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.accountId) filters.accountId = req.query.accountId;
      if (req.query.search) {
        filters.OR = [
          { firstName: { contains: req.query.search as string, mode: 'insensitive' } },
          { lastName: { contains: req.query.search as string, mode: 'insensitive' } },
          { email: { contains: req.query.search as string, mode: 'insensitive' } },
        ];
      }

      const { contacts, total } = await crmService.getContacts(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, contacts, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getContactById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const contact = await crmService.getContactById(req.params.id, req.user.companyId);
      sendSuccess(res, contact);
    } catch (error) {
      next(error);
    }
  }

  async updateContact(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const contact = await crmService.updateContact(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, contact, 'Contact updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteContact(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await crmService.deleteContact(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Contact deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ACCOUNTS ====================
  async createAccount(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const account = await crmService.createAccount(
        req.body,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, account, 'Account created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getAccounts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.industry) filters.industry = req.query.industry;
      if (req.query.type) filters.type = req.query.type;
      if (req.query.search) {
        filters.OR = [
          { name: { contains: req.query.search as string, mode: 'insensitive' } },
          { email: { contains: req.query.search as string, mode: 'insensitive' } },
        ];
      }

      const { accounts, total } = await crmService.getAccounts(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, accounts, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getAccountById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const account = await crmService.getAccountById(req.params.id, req.user.companyId);
      sendSuccess(res, account);
    } catch (error) {
      next(error);
    }
  }

  async updateAccount(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const account = await crmService.updateAccount(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, account, 'Account updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteAccount(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await crmService.deleteAccount(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Account deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== DEALS ====================
  async createDeal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const deal = await crmService.createDeal(
        req.body,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, deal, 'Deal created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getDeals(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.stage) filters.stage = req.query.stage;
      if (req.query.assignedToId) filters.assignedToId = req.query.assignedToId;
      if (req.query.accountId) filters.accountId = req.query.accountId;
      if (req.query.search) {
        filters.title = { contains: req.query.search as string, mode: 'insensitive' };
      }

      const { deals, total } = await crmService.getDeals(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, deals, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getDealById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const deal = await crmService.getDealById(req.params.id, req.user.companyId);
      sendSuccess(res, deal);
    } catch (error) {
      next(error);
    }
  }

  async updateDeal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const deal = await crmService.updateDeal(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, deal, 'Deal updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteDeal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await crmService.deleteDeal(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Deal deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ACTIVITIES ====================
  async createActivity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const activity = await crmService.createActivity(
        req.body,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, activity, 'Activity created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getActivities(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters: any = {};

      if (req.query.type) filters.type = req.query.type;
      if (req.query.status) filters.status = req.query.status;
      if (req.query.leadId) filters.leadId = req.query.leadId;
      if (req.query.contactId) filters.contactId = req.query.contactId;
      if (req.query.accountId) filters.accountId = req.query.accountId;
      if (req.query.dealId) filters.dealId = req.query.dealId;

      const { activities, total } = await crmService.getActivities(
        req.user.companyId,
        pagination,
        filters
      );

      sendPaginated(res, activities, { ...pagination, total });
    } catch (error) {
      next(error);
    }
  }

  async getActivityById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const activity = await crmService.getActivityById(req.params.id, req.user.companyId);
      sendSuccess(res, activity);
    } catch (error) {
      next(error);
    }
  }

  async updateActivity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const activity = await crmService.updateActivity(
        req.params.id,
        req.body,
        req.user.companyId
      );
      sendSuccess(res, activity, 'Activity updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteActivity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await crmService.deleteActivity(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Activity deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async completeActivity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const activity = await crmService.completeActivity(req.params.id, req.user.companyId);
      sendSuccess(res, activity, 'Activity completed successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== TAGS ====================
  async createTag(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const tag = await crmService.createTag(req.body, req.user.companyId);
      sendSuccess(res, tag, 'Tag created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getTags(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const tags = await crmService.getTags(req.user.companyId);
      sendSuccess(res, tags);
    } catch (error) {
      next(error);
    }
  }

  async addTagToLead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      const result = await crmService.addTagToLead(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, result, 'Tag added to lead successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeTagFromLead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      await crmService.removeTagFromLead(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, null, 'Tag removed from lead successfully');
    } catch (error) {
      next(error);
    }
  }

  async addTagToContact(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      const result = await crmService.addTagToContact(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, result, 'Tag added to contact successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeTagFromContact(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      await crmService.removeTagFromContact(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, null, 'Tag removed from contact successfully');
    } catch (error) {
      next(error);
    }
  }

  async addTagToAccount(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      const result = await crmService.addTagToAccount(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, result, 'Tag added to account successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeTagFromAccount(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      await crmService.removeTagFromAccount(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, null, 'Tag removed from account successfully');
    } catch (error) {
      next(error);
    }
  }

  async addTagToDeal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      const result = await crmService.addTagToDeal(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, result, 'Tag added to deal successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeTagFromDeal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { tagId } = req.body;
      await crmService.removeTagFromDeal(req.params.id, tagId, req.user.companyId);
      sendSuccess(res, null, 'Tag removed from deal successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== ATTACHMENTS ====================
  async createAttachment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const attachment = await crmService.createAttachment(
        req.body,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, attachment, 'Attachment created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getAttachments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { entityType, entityId } = req.query;
      const attachments = await crmService.getAttachments(
        entityType as string,
        entityId as string,
        req.user.companyId
      );
      sendSuccess(res, attachments);
    } catch (error) {
      next(error);
    }
  }

  async deleteAttachment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await crmService.deleteAttachment(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Attachment deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== NOTES ====================
  async createNote(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const note = await crmService.createNote(
        req.body,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, note, 'Note created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getNotes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { entityType, entityId } = req.query;
      const notes = await crmService.getNotes(
        entityType as string,
        entityId as string,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, notes);
    } catch (error) {
      next(error);
    }
  }

  async updateNote(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const note = await crmService.updateNote(
        req.params.id,
        req.body,
        req.user.companyId,
        req.user.id
      );
      sendSuccess(res, note, 'Note updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteNote(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      await crmService.deleteNote(req.params.id, req.user.companyId, req.user.id);
      sendSuccess(res, null, 'Note deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // ==================== LEAD FOLLOW-UPS ====================
  async createLeadFollowup(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const followup = await crmService.createLeadFollowup(
        req.params.leadId,
        req.body,
        req.user.companyId,
        req.user.id
      );

      // Log creation
      await logCreate(req, 'lead_followup', followup.id, followup);

      sendSuccess(res, followup, 'Follow-up created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getLeadFollowups(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const followups = await crmService.getLeadFollowups(
        req.params.leadId,
        req.user.companyId
      );
      sendSuccess(res, followups);
    } catch (error) {
      next(error);
    }
  }

  async getLatestLeadFollowup(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const followup = await crmService.getLatestLeadFollowup(
        req.params.leadId,
        req.user.companyId
      );
      sendSuccess(res, followup);
    } catch (error) {
      next(error);
    }
  }

  async getFollowupById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const followup = await crmService.getLeadFollowupById(
        req.params.id,
        req.user.companyId
      );
      sendSuccess(res, followup);
    } catch (error) {
      next(error);
    }
  }

  async updateFollowup(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const oldFollowup = await crmService.getLeadFollowupById(
        req.params.id,
        req.user.companyId
      );

      const followup = await crmService.updateLeadFollowup(
        req.params.id,
        req.body,
        req.user.companyId,
        req.user.id
      );

      // Log changes
      await logEditChanges(req, res, next, 'lead_followup', followup.id, oldFollowup, followup);

      sendSuccess(res, followup, 'Follow-up updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteFollowup(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const followup = await crmService.getLeadFollowupById(
        req.params.id,
        req.user.companyId
      );

      await crmService.deleteLeadFollowup(
        req.params.id,
        req.user.companyId,
        req.user.id
      );

      // Log deletion
      await logDelete(req, 'lead_followup', followup.id, followup);

      sendSuccess(res, null, 'Follow-up deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

