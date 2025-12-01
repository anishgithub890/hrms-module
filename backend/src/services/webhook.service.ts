import { emitToCompany, emitToUser, emitToSuperAdmins, emitToAll } from '../config/socket';
import logger from '../utils/logger';

export type WebhookEventType =
  | 'payroll.created'
  | 'payroll.updated'
  | 'payroll.deleted'
  | 'payroll.processed'
  | 'payroll.paid'
  | 'payroll.scheduled'
  | 'payroll.payment_scheduled'
  | 'employee.created'
  | 'employee.updated'
  | 'employee.deleted'
  | 'employee.linked'
  | 'employee.unlinked'
  | 'leave_request.created'
  | 'leave_request.updated'
  | 'leave_request.approved'
  | 'leave_request.rejected'
  | 'attendance.created'
  | 'attendance.updated'
  | 'attendance.deleted'
  | 'lead.created'
  | 'lead.updated'
  | 'lead.deleted'
  | 'lead.converted'
  | 'contact.created'
  | 'contact.updated'
  | 'contact.deleted'
  | 'deal.created'
  | 'deal.updated'
  | 'deal.deleted'
  | 'deal.won'
  | 'deal.lost'
  | 'account.created'
  | 'account.updated'
  | 'account.deleted'
  | 'activity.created'
  | 'activity.updated'
  | 'activity.completed'
  | 'notification.created'
  | 'notification.updated'
  | 'notification.deleted'
  | 'user.created'
  | 'user.updated'
  | 'user.deleted'
  | 'role.created'
  | 'role.updated'
  | 'role.deleted'
  | 'kanban_board.created'
  | 'kanban_board.updated'
  | 'kanban_board.deleted'
  | 'kanban_card.created'
  | 'kanban_card.updated'
  | 'kanban_card.deleted'
  | 'kanban_card.moved'
  | 'session.revoked'
  | 'session.revoked_all'
  | 'session.created'
  | 'lead_followup.created'
  | 'lead_followup.updated'
  | 'lead_followup.deleted';

export interface WebhookEvent {
  type: WebhookEventType;
  entity: string; // e.g., 'payroll', 'employee', 'lead'
  entityId: string;
  companyId: string;
  userId?: string;
  data: any;
  timestamp: string;
}

export class WebhookService {
  /**
   * Emit a webhook event to the company
   */
  static emit(eventType: WebhookEventType, entity: string, entityId: string, companyId: string, data: any, userId?: string) {
    try {
      if (!companyId) {
        logger.warn(`Cannot emit webhook: companyId is missing for ${eventType}`);
        return;
      }

      const event: WebhookEvent = {
        type: eventType,
        entity,
        entityId,
        companyId,
        userId,
        data,
        timestamp: new Date().toISOString(),
      };

      // Emit to company room
      emitToCompany(companyId, 'entity:update', event);
      
      // Emit specific event type
      emitToCompany(companyId, eventType, event);

      logger.info(`Webhook emitted: ${eventType} for ${entity} ${entityId} in company ${companyId}`);
    } catch (error: any) {
      logger.error(`Error emitting webhook ${eventType}:`, error.message || error);
    }
  }

  /**
   * Emit a webhook event to a specific user
   */
  static emitToUser(eventType: WebhookEventType, entity: string, entityId: string, companyId: string, userId: string, data: any) {
    try {
      if (!userId) {
        logger.warn(`Cannot emit webhook to user: userId is missing for ${eventType}`);
        return;
      }

      const event: WebhookEvent = {
        type: eventType,
        entity,
        entityId,
        companyId,
        userId,
        data,
        timestamp: new Date().toISOString(),
      };

      // Emit to user room
      emitToUser(userId, 'entity:update', event);
      emitToUser(userId, eventType, event);

      logger.info(`Webhook emitted to user: ${eventType} for ${entity} ${entityId}`);
    } catch (error: any) {
      logger.error(`Error emitting webhook to user ${eventType}:`, error.message || error);
    }
  }

  /**
   * Emit a webhook event to all super admins
   */
  static emitToSuperAdmins(eventType: WebhookEventType, entity: string, entityId: string, data: any) {
    try {
      const event: WebhookEvent = {
        type: eventType,
        entity,
        entityId,
        companyId: 'system',
        data,
        timestamp: new Date().toISOString(),
      };

      emitToSuperAdmins('entity:update', event);
      emitToSuperAdmins(eventType, event);

      logger.info(`Webhook emitted to super admins: ${eventType} for ${entity} ${entityId}`);
    } catch (error: any) {
      logger.error(`Error emitting webhook to super admins ${eventType}:`, error.message || error);
    }
  }

  /**
   * Emit a webhook event to all connected clients
   */
  static emitToAll(eventType: WebhookEventType, entity: string, entityId: string, data: any) {
    try {
      const event: WebhookEvent = {
        type: eventType,
        entity,
        entityId,
        companyId: 'all',
        data,
        timestamp: new Date().toISOString(),
      };

      emitToAll('entity:update', event);
      emitToAll(eventType, event);

      logger.info(`Webhook emitted to all: ${eventType} for ${entity} ${entityId}`);
    } catch (error: any) {
      logger.error(`Error emitting webhook to all ${eventType}:`, error.message || error);
    }
  }
}

