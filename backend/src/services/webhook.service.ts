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
  | 'lead_followup.deleted'
  // Advanced CRM Events
  | 'campaign.created'
  | 'campaign.updated'
  | 'campaign.deleted'
  | 'campaign_member.created'
  | 'campaign_member.deleted'
  | 'opportunity.created'
  | 'opportunity.updated'
  | 'opportunity.deleted'
  | 'opportunity_product.created'
  | 'opportunity_product.deleted'
  | 'opportunity_competitor.created'
  | 'opportunity_competitor.deleted'
  | 'sales_order.created'
  | 'sales_order.updated'
  | 'sales_order.deleted'
  | 'sales_order_line_item.created'
  | 'sales_order_line_item.deleted'
  | 'quote.created'
  | 'quote.updated'
  | 'quote.deleted'
  | 'quote_line_item.created'
  | 'quote_line_item.deleted'
  | 'contract.created'
  | 'contract.updated'
  | 'contract.deleted'
  | 'case.created'
  | 'case.updated'
  | 'case.deleted'
  | 'case_comment.created'
  | 'case_comment.deleted'
  | 'product.created'
  | 'product.updated'
  | 'product.deleted'
  // Advanced HRMS Events
  | 'job_requisition.created'
  | 'job_requisition.updated'
  | 'job_requisition.deleted'
  | 'candidate.created'
  | 'candidate.updated'
  | 'candidate.deleted'
  | 'application.created'
  | 'application.updated'
  | 'application.deleted'
  | 'onboarding_plan.created'
  | 'onboarding_plan.updated'
  | 'onboarding_plan.deleted'
  | 'onboarding_instance.created'
  | 'onboarding_instance.updated'
  | 'onboarding_instance.deleted'
  | 'offboarding_plan.created'
  | 'offboarding_plan.updated'
  | 'offboarding_plan.deleted'
  | 'offboarding_instance.created'
  | 'offboarding_instance.updated'
  | 'offboarding_instance.deleted'
  | 'performance_cycle.created'
  | 'performance_cycle.updated'
  | 'performance_cycle.deleted'
  | 'performance_review.created'
  | 'performance_review.updated'
  | 'performance_review.deleted'
  | 'goal.created'
  | 'goal.updated'
  | 'goal.deleted'
  | 'course.created'
  | 'course.updated'
  | 'course.deleted'
  | 'enrollment.created'
  | 'enrollment.updated'
  | 'enrollment.deleted'
  | 'time_tracking.created'
  | 'time_tracking.updated'
  | 'time_tracking.deleted'
  | 'position.created'
  | 'position.updated'
  | 'position.deleted'
  | 'job_profile.created'
  | 'job_profile.updated'
  | 'job_profile.deleted'
  // Lead Scoring & Routing Events
  | 'lead_scoring_rule.created'
  | 'lead_scoring_rule.updated'
  | 'lead_scoring_rule.deleted'
  | 'lead_routing_rule.created'
  | 'lead_routing_rule.updated'
  | 'lead_routing_rule.deleted'
  // Account & Contact Relationships Events
  | 'account_relationship.created'
  | 'account_relationship.updated'
  | 'account_relationship.deleted'
  | 'contact_relationship.created'
  | 'contact_relationship.updated'
  | 'contact_relationship.deleted'
  // Sales Process Events
  | 'sales_process.created'
  | 'sales_process.updated'
  | 'sales_process.deleted'
  | 'sales_process_stage.created'
  | 'sales_process_stage.updated'
  | 'sales_process_stage.deleted'
  // CRM Analytics Events
  | 'crm_report.created'
  | 'crm_report.updated'
  | 'crm_report.deleted'
  | 'crm_dashboard.created'
  | 'crm_dashboard.updated'
  | 'crm_dashboard.deleted'
  | 'crm_dashboard_widget.created'
  | 'crm_dashboard_widget.updated'
  | 'crm_dashboard_widget.deleted'
  // Social CRM Events
  | 'social_profile.created'
  | 'social_profile.updated'
  | 'social_profile.deleted'
  | 'social_interaction.created'
  | 'social_interaction.updated'
  | 'social_interaction.deleted'
  // Workforce Planning Events
  | 'workforce_plan.created'
  | 'workforce_plan.updated'
  | 'workforce_plan.deleted'
  | 'workforce_plan_position.created'
  | 'workforce_plan_position.updated'
  | 'workforce_plan_position.deleted'
  | 'workforce_budget.created'
  | 'workforce_budget.updated'
  | 'workforce_budget.deleted'
  | 'service_request.created'
  | 'service_request.updated'
  | 'service_request.deleted'
  | 'travel_request.created'
  | 'travel_request.updated'
  | 'travel_request.deleted'
  // People Analytics Events
  | 'people_analytics_report.created'
  | 'people_analytics_report.updated'
  | 'people_analytics_report.deleted'
  | 'people_analytics_dashboard.created'
  | 'people_analytics_dashboard.updated'
  | 'people_analytics_dashboard.deleted'
  | 'people_analytics_widget.created'
  | 'people_analytics_widget.updated'
  | 'people_analytics_widget.deleted'
  // Employee Journey Events
  | 'employee_journey.created'
  | 'employee_journey.updated'
  | 'employee_journey.deleted'
  | 'employee_journey_step.created'
  | 'employee_journey_step.updated'
  | 'employee_journey_step.deleted'
  | 'employee_journey_instance.created'
  | 'employee_journey_instance.updated'
  | 'employee_journey_instance.deleted'
  | 'employee_journey_step_instance.updated'
  // Knowledge Base Events
  | 'knowledge_base.created'
  | 'knowledge_base.updated'
  | 'knowledge_base.deleted'
  // Contingent Workforce Events
  | 'contingent_worker.created'
  | 'contingent_worker.updated'
  | 'contingent_worker.deleted'
  | 'contingent_timesheet.created'
  | 'contingent_timesheet.updated'
  | 'contingent_timesheet.deleted'
  | 'contingent_timesheet_entry.created'
  | 'contingent_timesheet_entry.updated'
  | 'contingent_timesheet_entry.deleted'
  | 'contingent_payment.created'
  | 'contingent_payment.updated'
  | 'contingent_payment.deleted'
  // Time & Attendance Events
  | 'shift.created'
  | 'shift.updated'
  | 'shift.deleted'
  | 'roster.created'
  | 'roster.updated'
  | 'roster.deleted'
  | 'roster_shift.created'
  | 'roster_shift.updated'
  | 'roster_shift.deleted'
  // Organizational Management Events
  | 'cost_center.created'
  | 'cost_center.updated'
  | 'cost_center.deleted'
  | 'organizational_unit.created'
  | 'organizational_unit.updated'
  | 'organizational_unit.deleted'
  // Travel Management Events
  | 'travel_expense.created'
  | 'travel_expense.updated'
  | 'travel_expense.deleted'
  | 'travel_advance.created'
  | 'travel_advance.updated'
  | 'travel_advance.deleted';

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

