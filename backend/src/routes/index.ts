import { Router } from 'express';
import authRoutes from './auth.routes';
import crmRoutes from './crm.routes';
import hrmsRoutes from './hrms.routes';
import currencyRoutes from './currency.routes';
import payrollConfigRoutes from './payroll-config.routes';
import leaveConfigRoutes from './leave-config.routes';
import leaveTypeRoutes from './leave-type.routes';
import dashboardRoutes from './dashboard.routes';
import kanbanRoutes from './kanban.routes';
import importExportRoutes from './import-export.routes';
import paymentRoutes from './payment.routes';
import masterDataRoutes from './master-data.routes';
import editLogRoutes from './edit-log.routes';
import companyRoutes from './company.routes';
import roleRoutes from './role.routes';
import permissionRoutes from './permission.routes';
import twoFactorRoutes from './twoFactor.routes';
import sessionRoutes from './session.routes';
import notificationRoutes from './notification.routes';
import apiKeyRoutes from './api-key.routes';
import superAdminRoutes from './super-admin.routes';
import campaignRoutes from './campaign.routes';
import opportunityRoutes from './opportunity.routes';
import advancedCRMRoutes from './advanced-crm.routes';
import advancedHRMSRoutes from './advanced-hrms.routes';
import extendedHRMSRoutes from './extended-hrms.routes';
import territoryPartnerRoutes from './territory-partner.routes';
// Feature-specific CRM routes
import salesForecastRoutes from './sales-forecast.routes';
import shipmentRoutes from './shipment.routes';
import priceBookRoutes from './price-book.routes';
import contractManagementRoutes from './contract-management.routes';
import quoteManagementRoutes from './quote-management.routes';
import partnerReferralRoutes from './partner-referral.routes';
// New CRM feature routes
import leadScoringRoutingRoutes from './lead-scoring-routing.routes';
import accountContactRelationshipsRoutes from './account-contact-relationships.routes';
import salesProcessRoutes from './sales-process.routes';
import crmAnalyticsRoutes from './crm-analytics.routes';
import socialCRMRoutes from './social-crm.routes';
// New HRMS feature routes
import workforcePlanningRoutes from './workforce-planning.routes';
import peopleAnalyticsRoutes from './people-analytics.routes';
import employeeJourneyRoutes from './employee-journey.routes';
import knowledgeBaseRoutes from './knowledge-base.routes';
import contingentWorkforceRoutes from './contingent-workforce.routes';
import productRoutes from './product.routes';

const router = Router();

// API Routes
router.use('/auth', authRoutes);
router.use('/crm', crmRoutes);
router.use('/hrms', hrmsRoutes);
router.use('/currency', currencyRoutes);
router.use('/payroll-config', payrollConfigRoutes);
router.use('/leave-config', leaveConfigRoutes);
router.use('/leave-types', leaveTypeRoutes);
router.use('/dashboards', dashboardRoutes);
router.use('/kanban', kanbanRoutes);
router.use('/import-export', importExportRoutes);
router.use('/payments', paymentRoutes);
router.use('/master-data', masterDataRoutes);
router.use('/edit-logs', editLogRoutes);
router.use('/company', companyRoutes);
router.use('/roles', roleRoutes);
router.use('/permissions', permissionRoutes);
router.use('/two-factor', twoFactorRoutes);
router.use('/sessions', sessionRoutes);
router.use('/notifications', notificationRoutes);
router.use('/api-keys', apiKeyRoutes);
router.use('/super-admin', superAdminRoutes);
// Advanced CRM Routes
router.use('/campaigns', campaignRoutes);
router.use('/opportunities', opportunityRoutes);
router.use('/advanced-crm', advancedCRMRoutes);
router.use('/territory-partner', territoryPartnerRoutes);
// Feature-specific CRM Routes
router.use('/sales-forecasts', salesForecastRoutes);
router.use('/shipments', shipmentRoutes);
router.use('/price-books', priceBookRoutes);
router.use('/contracts', contractManagementRoutes);
router.use('/quotes', quoteManagementRoutes);
router.use('/partner-referrals', partnerReferralRoutes);
// Advanced HRMS Routes
router.use('/advanced-hrms', advancedHRMSRoutes);
router.use('/extended-hrms', extendedHRMSRoutes);
// New CRM feature routes
router.use('/lead-scoring-routing', leadScoringRoutingRoutes);
router.use('/account-contact-relationships', accountContactRelationshipsRoutes);
router.use('/sales-processes', salesProcessRoutes);
router.use('/crm-analytics', crmAnalyticsRoutes);
router.use('/social-crm', socialCRMRoutes);
// New HRMS feature routes
router.use('/workforce-planning', workforcePlanningRoutes);
router.use('/people-analytics', peopleAnalyticsRoutes);
router.use('/employee-journeys', employeeJourneyRoutes);
router.use('/knowledge-base', knowledgeBaseRoutes);
router.use('/contingent-workforce', contingentWorkforceRoutes);
router.use('/products', productRoutes);

export default router;

