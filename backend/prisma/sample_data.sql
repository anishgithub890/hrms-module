-- =============================================================================
-- Sample Data for HRMS & CRM System
-- This file contains sample data for testing and development
-- Run this AFTER running mysql-schema.sql
-- NOTE: This script will DELETE existing sample data before inserting new data
-- =============================================================================
--
-- ARCHITECTURE:
-- 1. Super Admin (System Owner) - Owns the platform, can create companies and set user limits
-- 2. Companies (License Holders) - Companies that purchased licenses, have user limits set by super admin
-- 3. Company Admins - Admins within each company who can create users up to their company's limit
-- 4. Regular Users - Created by company admins within the user limit
--
-- Hierarchy: Super Admin → Companies → Company Admins → Users
-- =============================================================================

START TRANSACTION;

USE `hrms_module`;

SET @dbname = DATABASE();

-- ==================== CLEANUP EXISTING SAMPLE DATA ====================
-- Delete in reverse order of dependencies to avoid foreign key constraints
-- Must delete all records that reference users BEFORE deleting users

-- Temporarily disable safe update mode for cleanup
SET @old_safe_updates = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;

-- Delete records that reference users through foreign keys (using JOINs to avoid subquery issues)
DELETE s FROM `sessions` s
INNER JOIN `users` u ON s.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE up FROM `user_permissions` up
INNER JOIN `users` u ON up.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete company admin permissions by pattern
DELETE FROM `company_admin_permissions` WHERE `id` LIKE 'cap_%';

-- Delete dashboard widgets (by pattern first, then by user)
DELETE FROM `dashboard_widgets` WHERE `id` LIKE 'widget_%';
DELETE dw FROM `dashboard_widgets` dw
INNER JOIN `users` u ON dw.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete dashboards (by pattern)
DELETE FROM `dashboards` WHERE `id` LIKE 'dashboard_%';

DELETE el FROM `edit_logs` el
INNER JOIN `users` u ON el.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE il FROM `import_logs` il
INNER JOIN `users` u ON il.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE exl FROM `export_logs` exl
INNER JOIN `users` u ON exl.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE p FROM `payments` p
INNER JOIN `users` u ON p.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE FROM `deal_products` WHERE `id` LIKE 'deal_prod_%';

-- Delete products by pattern first, then by createdBy
DELETE FROM `products` WHERE `id` LIKE 'prod_%';
DELETE pr FROM `products` pr
INNER JOIN `users` u ON pr.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete email templates by pattern first, then by createdBy
DELETE FROM `email_templates` WHERE `id` LIKE 'template_%';
DELETE et FROM `email_templates` et
INNER JOIN `users` u ON et.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete API keys
DELETE FROM `api_keys`;

-- Delete notifications by pattern first, then by createdBy
DELETE FROM `notifications` WHERE `id` LIKE 'notif_%';
DELETE n FROM `notifications` n
INNER JOIN `users` u ON n.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete notes by pattern first, then by createdBy
DELETE FROM `notes` WHERE `id` LIKE 'note_%';
DELETE nt FROM `notes` nt
INNER JOIN `users` u ON nt.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE FROM `attachments` WHERE `id` LIKE 'attach_%';

DELETE kc FROM `kanban_cards` kc
INNER JOIN `users` u ON kc.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE FROM `deal_tags` WHERE `id` LIKE 'deal_tag_%';
DELETE FROM `account_tags` WHERE `id` LIKE 'account_tag_%';
DELETE FROM `contact_tags` WHERE `id` LIKE 'contact_tag_%';
DELETE FROM `lead_tags` WHERE `id` LIKE 'lead_tag_%';
DELETE FROM `tags` WHERE `id` LIKE 'tag_%';

-- Delete leave requests by pattern first, then by approvedBy
DELETE FROM `leave_requests` WHERE `id` LIKE 'leave_%';
DELETE lr FROM `leave_requests` lr
INNER JOIN `users` u ON lr.`approvedBy` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE FROM `leave_types` WHERE `id` LIKE 'leave_type_%';
DELETE FROM `leave_configurations` WHERE `id` LIKE 'leave_config_%';

-- Delete activities by pattern first, then by userId
DELETE FROM `activities` WHERE `id` LIKE 'act_%';
DELETE a FROM `activities` a
INNER JOIN `users` u ON a.`userId` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE inv FROM `invoices` inv
INNER JOIN `users` u ON inv.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete deals by pattern first, then by createdBy
DELETE FROM `deals` WHERE `id` LIKE 'deal_%';
DELETE d FROM `deals` d
INNER JOIN `users` u ON d.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete accounts by pattern first, then by createdBy
DELETE FROM `accounts` WHERE `id` LIKE 'account_%';
DELETE acc FROM `accounts` acc
INNER JOIN `users` u ON acc.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete contacts by pattern first, then by createdBy
DELETE FROM `contacts` WHERE `id` LIKE 'contact_%';
DELETE c FROM `contacts` c
INNER JOIN `users` u ON c.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

-- Delete leads by pattern first, then by createdBy
DELETE FROM `leads` WHERE `id` LIKE 'lead_%';
DELETE l FROM `leads` l
INNER JOIN `users` u ON l.`createdById` = u.`id`
WHERE u.`id` LIKE 'user_%' OR u.`id` LIKE 'super_admin_%';

DELETE FROM `employees` WHERE `id` LIKE 'emp_%';
DELETE FROM `statuses` WHERE `id` LIKE 'status_%';
DELETE FROM `activity_sources` WHERE `id` LIKE 'source_%';
DELETE FROM `designations` WHERE `id` LIKE 'desig_%';
DELETE FROM `departments` WHERE `id` LIKE 'dept_%';

-- Delete sample permissions
DELETE FROM `permissions` WHERE `id` LIKE 'perm_%';

-- Delete company admin permissions
DELETE FROM `company_admin_permissions` WHERE `id` LIKE 'cap_%';

-- Now safe to delete users
DELETE FROM `users` WHERE `id` LIKE 'user_%' OR `id` LIKE 'super_admin_%';
DELETE FROM `roles` WHERE `id` LIKE 'role_%' OR `id` LIKE 'super_admin_%';
DELETE FROM `companies` WHERE `id` LIKE 'comp_sample_%' OR `slug` = 'super-admin';

-- Re-enable safe update mode
SET SQL_SAFE_UPDATES = @old_safe_updates;

-- ==================== SAMPLE COMPANIES ====================

-- Super Admin Company (System Owner - must be created first)
-- This is the company that owns the platform/system
-- Super admin can create other companies and set their user limits
INSERT INTO `companies` (`id`, `name`, `slug`, `email`, `phone`, `address`, `city`, `state`, `country`, `zipCode`, `maxUsers`, `currentUserCount`, `isActive`, `subscriptionPlan`, `editLogEnabled`, `currency`, `employeeUserLinkingEnabled`, `createdAt`, `updatedAt`) VALUES
('super_admin_company', 'Super Admin Company', 'super-admin', 'admin@hrmscrm.com', NULL, NULL, NULL, NULL, NULL, NULL, 9999, 0, TRUE, 'enterprise', FALSE, 'AED', TRUE, NOW(), NOW());

-- Sample Companies (License Holders)
-- These are companies that purchased licenses
-- maxUsers is set by super admin based on the license purchased
-- Company admins within these companies can create users up to the maxUsers limit
INSERT INTO `companies` (`id`, `name`, `slug`, `email`, `phone`, `address`, `city`, `state`, `country`, `zipCode`, `maxUsers`, `currentUserCount`, `isActive`, `subscriptionPlan`, `editLogEnabled`, `currency`, `employeeUserLinkingEnabled`, `createdAt`, `updatedAt`) VALUES
('comp_sample_1', 'Acme Corporation', 'acme-corp', 'contact@acme.com', '+1-555-0101', '123 Business St', 'New York', 'NY', 'USA', '10001', 50, 0, TRUE, 'premium', FALSE, 'USD', TRUE, NOW(), NOW()),
('comp_sample_2', 'TechStart Inc', 'techstart', 'hello@techstart.com', '+1-555-0102', '456 Innovation Ave', 'San Francisco', 'CA', 'USA', '94102', 25, 0, TRUE, 'basic', FALSE, 'AED', TRUE, NOW(), NOW());

-- ==================== SAMPLE ROLES ====================

-- Super Admin Role
INSERT INTO `roles` (`id`, `name`, `slug`, `description`, `companyId`, `isSystem`, `createdAt`, `updatedAt`) VALUES
('super_admin_role', 'Super Admin', 'super_admin', 'Super administrator with all permissions', 'super_admin_company', TRUE, NOW(), NOW());

-- For Acme Corporation
INSERT INTO `roles` (`id`, `name`, `slug`, `description`, `companyId`, `isSystem`, `createdAt`, `updatedAt`) VALUES
('role_acme_admin', 'Company Admin', 'company_admin', 'Administrator for Acme Corporation', 'comp_sample_1', TRUE, NOW(), NOW()),
('role_acme_manager', 'Manager', 'manager', 'Manager role for Acme Corporation', 'comp_sample_1', FALSE, NOW(), NOW()),
('role_acme_employee', 'Employee', 'employee', 'Employee role for Acme Corporation', 'comp_sample_1', FALSE, NOW(), NOW());

-- For TechStart Inc
INSERT INTO `roles` (`id`, `name`, `slug`, `description`, `companyId`, `isSystem`, `createdAt`, `updatedAt`) VALUES
('role_techstart_admin', 'Company Admin', 'company_admin', 'Administrator for TechStart Inc', 'comp_sample_2', TRUE, NOW(), NOW()),
('role_techstart_employee', 'Employee', 'employee', 'Employee role for TechStart Inc', 'comp_sample_2', FALSE, NOW(), NOW());

-- ==================== SAMPLE USERS ====================

-- Super Admin User (System Owner)
-- This user owns the platform and can:
-- - Create companies (license holders)
-- - Set user limits (maxUsers) for each company
-- - Manage all companies and their data
-- Password: admin123 (hashed with bcrypt)
INSERT INTO `users` (`id`, `email`, `password`, `firstName`, `lastName`, `phone`, `isEmailVerified`, `isActive`, `isCompanyAdmin`, `isSuperAdmin`, `companyId`, `roleId`, `createdAt`, `updatedAt`) VALUES
('super_admin_user', 'admin@hrmscrm.com', '$2a$10$fWBD84w3IdvJXxMuQyBR8e23FY.eYX9eyIYzf08CcxQcHCFmxoSgu', 'Super', 'Admin', NULL, TRUE, TRUE, FALSE, TRUE, 'super_admin_company', 'super_admin_role', NOW(), NOW());

-- Sample Users (Company Admins and Regular Users)
-- Company Admins can create users within their company up to the maxUsers limit
-- Regular users have permissions based on their assigned role
-- Password: password123 (hashed with bcrypt)
INSERT INTO `users` (`id`, `email`, `password`, `firstName`, `lastName`, `phone`, `isEmailVerified`, `isActive`, `isCompanyAdmin`, `isSuperAdmin`, `companyId`, `roleId`, `createdAt`, `updatedAt`) VALUES
('user_acme_admin', 'admin@acme.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'John', 'Admin', '+1-555-1001', TRUE, TRUE, TRUE, FALSE, 'comp_sample_1', 'role_acme_admin', NOW(), NOW()),
('user_acme_manager', 'manager@acme.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'Jane', 'Manager', '+1-555-1002', TRUE, TRUE, FALSE, FALSE, 'comp_sample_1', 'role_acme_manager', NOW(), NOW()),
('user_techstart_admin', 'admin@techstart.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'Bob', 'Admin', '+1-555-2001', TRUE, TRUE, TRUE, FALSE, 'comp_sample_2', 'role_techstart_admin', NOW(), NOW()),
('user_acme_sales1', 'sales1@acme.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'Emily', 'Chen', '+1-555-1003', TRUE, TRUE, FALSE, FALSE, 'comp_sample_1', 'role_acme_manager', NOW(), NOW()),
('user_acme_sales2', 'sales2@acme.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'Robert', 'Taylor', '+1-555-1004', TRUE, TRUE, FALSE, FALSE, 'comp_sample_1', 'role_acme_manager', NOW(), NOW()),
('user_acme_sales3', 'sales3@acme.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'Maria', 'Garcia', '+1-555-1005', TRUE, TRUE, FALSE, FALSE, 'comp_sample_1', 'role_acme_manager', NOW(), NOW()),
('user_acme_sales4', 'sales4@acme.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'James', 'Anderson', '+1-555-1006', TRUE, TRUE, FALSE, FALSE, 'comp_sample_1', 'role_acme_manager', NOW(), NOW()),
('user_acme_sales5', 'sales5@acme.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'Lisa', 'Martinez', '+1-555-1007', TRUE, TRUE, FALSE, FALSE, 'comp_sample_1', 'role_acme_manager', NOW(), NOW());

-- ==================== SAMPLE PERMISSIONS ====================
-- Permissions created by Super Admin
-- These are the base permissions that Super Admin can assign to Company Admins
-- Comprehensive permissions for all modules to prevent "Access Denied" errors

INSERT INTO `permissions` (`id`, `name`, `slug`, `module`, `description`, `createdBySuperAdmin`, `createdAt`) VALUES
-- ==================== CRM CORE MODULE ====================
('perm_crm_view', 'View CRM', 'crm:view', 'crm', 'View CRM module and basic data', TRUE, NOW()),
('perm_crm_read', 'Read CRM Data', 'crm:read', 'crm', 'Read all CRM data', TRUE, NOW()),
-- Leads
('perm_crm_leads_view', 'View Leads', 'crm:leads:view', 'crm', 'View leads list', TRUE, NOW()),
('perm_crm_leads_read', 'Read Leads', 'crm:leads:read', 'crm', 'Read lead details', TRUE, NOW()),
('perm_crm_leads_create', 'Create Leads', 'crm:leads:create', 'crm', 'Create new leads', TRUE, NOW()),
('perm_crm_leads_update', 'Update Leads', 'crm:leads:update', 'crm', 'Update existing leads', TRUE, NOW()),
('perm_crm_leads_delete', 'Delete Leads', 'crm:leads:delete', 'crm', 'Delete leads', TRUE, NOW()),
-- Contacts
('perm_crm_contacts_view', 'View Contacts', 'crm:contacts:view', 'crm', 'View contacts list', TRUE, NOW()),
('perm_crm_contacts_read', 'Read Contacts', 'crm:contacts:read', 'crm', 'Read contact details', TRUE, NOW()),
('perm_crm_contacts_create', 'Create Contacts', 'crm:contacts:create', 'crm', 'Create new contacts', TRUE, NOW()),
('perm_crm_contacts_update', 'Update Contacts', 'crm:contacts:update', 'crm', 'Update existing contacts', TRUE, NOW()),
('perm_crm_contacts_delete', 'Delete Contacts', 'crm:contacts:delete', 'crm', 'Delete contacts', TRUE, NOW()),
-- Deals
('perm_crm_deals_view', 'View Deals', 'crm:deals:view', 'crm', 'View deals list', TRUE, NOW()),
('perm_crm_deals_read', 'Read Deals', 'crm:deals:read', 'crm', 'Read deal details', TRUE, NOW()),
('perm_crm_deals_create', 'Create Deals', 'crm:deals:create', 'crm', 'Create new deals', TRUE, NOW()),
('perm_crm_deals_update', 'Update Deals', 'crm:deals:update', 'crm', 'Update existing deals', TRUE, NOW()),
('perm_crm_deals_delete', 'Delete Deals', 'crm:deals:delete', 'crm', 'Delete deals', TRUE, NOW()),
-- Accounts
('perm_crm_accounts_view', 'View Accounts', 'crm:accounts:view', 'crm', 'View accounts list', TRUE, NOW()),
('perm_crm_accounts_read', 'Read Accounts', 'crm:accounts:read', 'crm', 'Read account details', TRUE, NOW()),
('perm_crm_accounts_create', 'Create Accounts', 'crm:accounts:create', 'crm', 'Create new accounts', TRUE, NOW()),
('perm_crm_accounts_update', 'Update Accounts', 'crm:accounts:update', 'crm', 'Update existing accounts', TRUE, NOW()),
('perm_crm_accounts_delete', 'Delete Accounts', 'crm:accounts:delete', 'crm', 'Delete accounts', TRUE, NOW()),
-- Activities
('perm_crm_activities_view', 'View Activities', 'crm:activities:view', 'crm', 'View activities list', TRUE, NOW()),
('perm_crm_activities_read', 'Read Activities', 'crm:activities:read', 'crm', 'Read activity details', TRUE, NOW()),
('perm_crm_activities_create', 'Create Activities', 'crm:activities:create', 'crm', 'Create new activities', TRUE, NOW()),
('perm_crm_activities_update', 'Update Activities', 'crm:activities:update', 'crm', 'Update existing activities', TRUE, NOW()),
('perm_crm_activities_delete', 'Delete Activities', 'crm:activities:delete', 'crm', 'Delete activities', TRUE, NOW()),

-- ==================== CRM ADVANCED MODULE ====================
-- Campaigns
('perm_crm_campaigns_view', 'View Campaigns', 'crm:campaigns:view', 'crm', 'View campaigns list', TRUE, NOW()),
('perm_crm_campaigns_read', 'Read Campaigns', 'crm:campaigns:read', 'crm', 'Read campaign details', TRUE, NOW()),
('perm_crm_campaigns_create', 'Create Campaigns', 'crm:campaigns:create', 'crm', 'Create new campaigns', TRUE, NOW()),
('perm_crm_campaigns_update', 'Update Campaigns', 'crm:campaigns:update', 'crm', 'Update existing campaigns', TRUE, NOW()),
('perm_crm_campaigns_delete', 'Delete Campaigns', 'crm:campaigns:delete', 'crm', 'Delete campaigns', TRUE, NOW()),
-- Opportunities
('perm_crm_opportunities_view', 'View Opportunities', 'crm:opportunities:view', 'crm', 'View opportunities list', TRUE, NOW()),
('perm_crm_opportunities_read', 'Read Opportunities', 'crm:opportunities:read', 'crm', 'Read opportunity details', TRUE, NOW()),
('perm_crm_opportunities_create', 'Create Opportunities', 'crm:opportunities:create', 'crm', 'Create new opportunities', TRUE, NOW()),
('perm_crm_opportunities_update', 'Update Opportunities', 'crm:opportunities:update', 'crm', 'Update existing opportunities', TRUE, NOW()),
('perm_crm_opportunities_delete', 'Delete Opportunities', 'crm:opportunities:delete', 'crm', 'Delete opportunities', TRUE, NOW()),
-- Sales Orders
('perm_crm_sales_orders_view', 'View Sales Orders', 'crm:sales_orders:view', 'crm', 'View sales orders list', TRUE, NOW()),
('perm_crm_sales_orders_read', 'Read Sales Orders', 'crm:sales_orders:read', 'crm', 'Read sales order details', TRUE, NOW()),
('perm_crm_sales_orders_create', 'Create Sales Orders', 'crm:sales_orders:create', 'crm', 'Create new sales orders', TRUE, NOW()),
('perm_crm_sales_orders_update', 'Update Sales Orders', 'crm:sales_orders:update', 'crm', 'Update existing sales orders', TRUE, NOW()),
('perm_crm_sales_orders_delete', 'Delete Sales Orders', 'crm:sales_orders:delete', 'crm', 'Delete sales orders', TRUE, NOW()),
-- Quotes
('perm_crm_quotes_view', 'View Quotes', 'crm:quotes:view', 'crm', 'View quotes list', TRUE, NOW()),
('perm_crm_quotes_read', 'Read Quotes', 'crm:quotes:read', 'crm', 'Read quote details', TRUE, NOW()),
('perm_crm_quotes_create', 'Create Quotes', 'crm:quotes:create', 'crm', 'Create new quotes', TRUE, NOW()),
('perm_crm_quotes_update', 'Update Quotes', 'crm:quotes:update', 'crm', 'Update existing quotes', TRUE, NOW()),
('perm_crm_quotes_delete', 'Delete Quotes', 'crm:quotes:delete', 'crm', 'Delete quotes', TRUE, NOW()),
-- Contracts
('perm_crm_contracts_view', 'View Contracts', 'crm:contracts:view', 'crm', 'View contracts list', TRUE, NOW()),
('perm_crm_contracts_read', 'Read Contracts', 'crm:contracts:read', 'crm', 'Read contract details', TRUE, NOW()),
('perm_crm_contracts_create', 'Create Contracts', 'crm:contracts:create', 'crm', 'Create new contracts', TRUE, NOW()),
('perm_crm_contracts_update', 'Update Contracts', 'crm:contracts:update', 'crm', 'Update existing contracts', TRUE, NOW()),
('perm_crm_contracts_delete', 'Delete Contracts', 'crm:contracts:delete', 'crm', 'Delete contracts', TRUE, NOW()),
-- Cases
('perm_crm_cases_view', 'View Cases', 'crm:cases:view', 'crm', 'View cases list', TRUE, NOW()),
('perm_crm_cases_read', 'Read Cases', 'crm:cases:read', 'crm', 'Read case details', TRUE, NOW()),
('perm_crm_cases_create', 'Create Cases', 'crm:cases:create', 'crm', 'Create new cases', TRUE, NOW()),
('perm_crm_cases_update', 'Update Cases', 'crm:cases:update', 'crm', 'Update existing cases', TRUE, NOW()),
('perm_crm_cases_delete', 'Delete Cases', 'crm:cases:delete', 'crm', 'Delete cases', TRUE, NOW()),
-- Products
('perm_crm_products_view', 'View Products', 'crm:products:view', 'crm', 'View products list', TRUE, NOW()),
('perm_crm_products_read', 'Read Products', 'crm:products:read', 'crm', 'Read product details', TRUE, NOW()),
('perm_crm_products_create', 'Create Products', 'crm:products:create', 'crm', 'Create new products', TRUE, NOW()),
('perm_crm_products_update', 'Update Products', 'crm:products:update', 'crm', 'Update existing products', TRUE, NOW()),
('perm_crm_products_delete', 'Delete Products', 'crm:products:delete', 'crm', 'Delete products', TRUE, NOW()),
-- Sales Forecasts
('perm_crm_sales_forecasts_view', 'View Sales Forecasts', 'crm:sales_forecasts:view', 'crm', 'View sales forecasts list', TRUE, NOW()),
('perm_crm_sales_forecasts_read', 'Read Sales Forecasts', 'crm:sales_forecasts:read', 'crm', 'Read sales forecast details', TRUE, NOW()),
('perm_crm_sales_forecasts_create', 'Create Sales Forecasts', 'crm:sales_forecasts:create', 'crm', 'Create new sales forecasts', TRUE, NOW()),
('perm_crm_sales_forecasts_update', 'Update Sales Forecasts', 'crm:sales_forecasts:update', 'crm', 'Update existing sales forecasts', TRUE, NOW()),
('perm_crm_sales_forecasts_delete', 'Delete Sales Forecasts', 'crm:sales_forecasts:delete', 'crm', 'Delete sales forecasts', TRUE, NOW()),
-- Shipments
('perm_crm_shipments_view', 'View Shipments', 'crm:shipments:view', 'crm', 'View shipments list', TRUE, NOW()),
('perm_crm_shipments_read', 'Read Shipments', 'crm:shipments:read', 'crm', 'Read shipment details', TRUE, NOW()),
('perm_crm_shipments_create', 'Create Shipments', 'crm:shipments:create', 'crm', 'Create new shipments', TRUE, NOW()),
('perm_crm_shipments_update', 'Update Shipments', 'crm:shipments:update', 'crm', 'Update existing shipments', TRUE, NOW()),
('perm_crm_shipments_delete', 'Delete Shipments', 'crm:shipments:delete', 'crm', 'Delete shipments', TRUE, NOW()),
-- Price Books
('perm_crm_price_books_view', 'View Price Books', 'crm:price_books:view', 'crm', 'View price books list', TRUE, NOW()),
('perm_crm_price_books_read', 'Read Price Books', 'crm:price_books:read', 'crm', 'Read price book details', TRUE, NOW()),
('perm_crm_price_books_create', 'Create Price Books', 'crm:price_books:create', 'crm', 'Create new price books', TRUE, NOW()),
('perm_crm_price_books_update', 'Update Price Books', 'crm:price_books:update', 'crm', 'Update existing price books', TRUE, NOW()),
('perm_crm_price_books_delete', 'Delete Price Books', 'crm:price_books:delete', 'crm', 'Delete price books', TRUE, NOW()),
-- Territories & Partners
('perm_crm_territories_view', 'View Territories', 'crm:territories:view', 'crm', 'View territories list', TRUE, NOW()),
('perm_crm_territories_read', 'Read Territories', 'crm:territories:read', 'crm', 'Read territory details', TRUE, NOW()),
('perm_crm_territories_create', 'Create Territories', 'crm:territories:create', 'crm', 'Create new territories', TRUE, NOW()),
('perm_crm_territories_update', 'Update Territories', 'crm:territories:update', 'crm', 'Update existing territories', TRUE, NOW()),
('perm_crm_territories_delete', 'Delete Territories', 'crm:territories:delete', 'crm', 'Delete territories', TRUE, NOW()),
('perm_crm_partners_view', 'View Partners', 'crm:partners:view', 'crm', 'View partners list', TRUE, NOW()),
('perm_crm_partners_read', 'Read Partners', 'crm:partners:read', 'crm', 'Read partner details', TRUE, NOW()),
('perm_crm_partners_create', 'Create Partners', 'crm:partners:create', 'crm', 'Create new partners', TRUE, NOW()),
('perm_crm_partners_update', 'Update Partners', 'crm:partners:update', 'crm', 'Update existing partners', TRUE, NOW()),
('perm_crm_partners_delete', 'Delete Partners', 'crm:partners:delete', 'crm', 'Delete partners', TRUE, NOW()),
-- Partner Referrals
('perm_crm_partner_referrals_view', 'View Partner Referrals', 'crm:partner_referrals:view', 'crm', 'View partner referrals list', TRUE, NOW()),
('perm_crm_partner_referrals_read', 'Read Partner Referrals', 'crm:partner_referrals:read', 'crm', 'Read partner referral details', TRUE, NOW()),
('perm_crm_partner_referrals_create', 'Create Partner Referrals', 'crm:partner_referrals:create', 'crm', 'Create new partner referrals', TRUE, NOW()),
('perm_crm_partner_referrals_update', 'Update Partner Referrals', 'crm:partner_referrals:update', 'crm', 'Update existing partner referrals', TRUE, NOW()),
('perm_crm_partner_referrals_delete', 'Delete Partner Referrals', 'crm:partner_referrals:delete', 'crm', 'Delete partner referrals', TRUE, NOW()),
-- Lead Scoring & Routing
('perm_crm_lead_scoring_view', 'View Lead Scoring', 'crm:lead_scoring:view', 'crm', 'View lead scoring rules', TRUE, NOW()),
('perm_crm_lead_scoring_read', 'Read Lead Scoring', 'crm:lead_scoring:read', 'crm', 'Read lead scoring details', TRUE, NOW()),
('perm_crm_lead_scoring_create', 'Create Lead Scoring', 'crm:lead_scoring:create', 'crm', 'Create new lead scoring rules', TRUE, NOW()),
('perm_crm_lead_scoring_update', 'Update Lead Scoring', 'crm:lead_scoring:update', 'crm', 'Update existing lead scoring rules', TRUE, NOW()),
('perm_crm_lead_scoring_delete', 'Delete Lead Scoring', 'crm:lead_scoring:delete', 'crm', 'Delete lead scoring rules', TRUE, NOW()),
('perm_crm_lead_routing_view', 'View Lead Routing', 'crm:lead_routing:view', 'crm', 'View lead routing rules', TRUE, NOW()),
('perm_crm_lead_routing_read', 'Read Lead Routing', 'crm:lead_routing:read', 'crm', 'Read lead routing details', TRUE, NOW()),
('perm_crm_lead_routing_create', 'Create Lead Routing', 'crm:lead_routing:create', 'crm', 'Create new lead routing rules', TRUE, NOW()),
('perm_crm_lead_routing_update', 'Update Lead Routing', 'crm:lead_routing:update', 'crm', 'Update existing lead routing rules', TRUE, NOW()),
('perm_crm_lead_routing_delete', 'Delete Lead Routing', 'crm:lead_routing:delete', 'crm', 'Delete lead routing rules', TRUE, NOW()),
-- Account & Contact Relationships
('perm_crm_account_relationships_view', 'View Account Relationships', 'crm:account_relationships:view', 'crm', 'View account relationships', TRUE, NOW()),
('perm_crm_account_relationships_read', 'Read Account Relationships', 'crm:account_relationships:read', 'crm', 'Read account relationship details', TRUE, NOW()),
('perm_crm_account_relationships_create', 'Create Account Relationships', 'crm:account_relationships:create', 'crm', 'Create new account relationships', TRUE, NOW()),
('perm_crm_account_relationships_update', 'Update Account Relationships', 'crm:account_relationships:update', 'crm', 'Update existing account relationships', TRUE, NOW()),
('perm_crm_account_relationships_delete', 'Delete Account Relationships', 'crm:account_relationships:delete', 'crm', 'Delete account relationships', TRUE, NOW()),
('perm_crm_contact_relationships_view', 'View Contact Relationships', 'crm:contact_relationships:view', 'crm', 'View contact relationships', TRUE, NOW()),
('perm_crm_contact_relationships_read', 'Read Contact Relationships', 'crm:contact_relationships:read', 'crm', 'Read contact relationship details', TRUE, NOW()),
('perm_crm_contact_relationships_create', 'Create Contact Relationships', 'crm:contact_relationships:create', 'crm', 'Create new contact relationships', TRUE, NOW()),
('perm_crm_contact_relationships_update', 'Update Contact Relationships', 'crm:contact_relationships:update', 'crm', 'Update existing contact relationships', TRUE, NOW()),
('perm_crm_contact_relationships_delete', 'Delete Contact Relationships', 'crm:contact_relationships:delete', 'crm', 'Delete contact relationships', TRUE, NOW()),
-- Sales Processes
('perm_crm_sales_processes_view', 'View Sales Processes', 'crm:sales_processes:view', 'crm', 'View sales processes list', TRUE, NOW()),
('perm_crm_sales_processes_read', 'Read Sales Processes', 'crm:sales_processes:read', 'crm', 'Read sales process details', TRUE, NOW()),
('perm_crm_sales_processes_create', 'Create Sales Processes', 'crm:sales_processes:create', 'crm', 'Create new sales processes', TRUE, NOW()),
('perm_crm_sales_processes_update', 'Update Sales Processes', 'crm:sales_processes:update', 'crm', 'Update existing sales processes', TRUE, NOW()),
('perm_crm_sales_processes_delete', 'Delete Sales Processes', 'crm:sales_processes:delete', 'crm', 'Delete sales processes', TRUE, NOW()),
-- CRM Analytics
('perm_crm_analytics_view', 'View CRM Analytics', 'crm:analytics:view', 'crm', 'View CRM analytics and reports', TRUE, NOW()),
('perm_crm_analytics_read', 'Read CRM Analytics', 'crm:analytics:read', 'crm', 'Read CRM analytics details', TRUE, NOW()),
('perm_crm_analytics_create', 'Create CRM Analytics', 'crm:analytics:create', 'crm', 'Create new CRM analytics reports', TRUE, NOW()),
('perm_crm_analytics_update', 'Update CRM Analytics', 'crm:analytics:update', 'crm', 'Update existing CRM analytics', TRUE, NOW()),
('perm_crm_analytics_delete', 'Delete CRM Analytics', 'crm:analytics:delete', 'crm', 'Delete CRM analytics', TRUE, NOW()),
-- Social CRM
('perm_crm_social_view', 'View Social CRM', 'crm:social:view', 'crm', 'View social CRM profiles', TRUE, NOW()),
('perm_crm_social_read', 'Read Social CRM', 'crm:social:read', 'crm', 'Read social CRM details', TRUE, NOW()),
('perm_crm_social_create', 'Create Social CRM', 'crm:social:create', 'crm', 'Create new social CRM profiles', TRUE, NOW()),
('perm_crm_social_update', 'Update Social CRM', 'crm:social:update', 'crm', 'Update existing social CRM', TRUE, NOW()),
('perm_crm_social_delete', 'Delete Social CRM', 'crm:social:delete', 'crm', 'Delete social CRM profiles', TRUE, NOW()),

-- ==================== HRMS CORE MODULE ====================
('perm_hrms_view', 'View HRMS', 'hrms:view', 'hrms', 'View HRMS module and basic data', TRUE, NOW()),
('perm_hrms_read', 'Read HRMS Data', 'hrms:read', 'hrms', 'Read all HRMS data', TRUE, NOW()),
-- Employees
('perm_hrms_employees_view', 'View Employees', 'hrms:employees:view', 'hrms', 'View employees list', TRUE, NOW()),
('perm_hrms_employees_read', 'Read Employees', 'hrms:employees:read', 'hrms', 'Read employee details', TRUE, NOW()),
('perm_hrms_employees_create', 'Create Employees', 'hrms:employees:create', 'hrms', 'Create new employees', TRUE, NOW()),
('perm_hrms_employees_update', 'Update Employees', 'hrms:employees:update', 'hrms', 'Update existing employees', TRUE, NOW()),
('perm_hrms_employees_delete', 'Delete Employees', 'hrms:employees:delete', 'hrms', 'Delete employees', TRUE, NOW()),
-- Departments
('perm_hrms_departments_view', 'View Departments', 'hrms:departments:view', 'hrms', 'View departments list', TRUE, NOW()),
('perm_hrms_departments_read', 'Read Departments', 'hrms:departments:read', 'hrms', 'Read department details', TRUE, NOW()),
('perm_hrms_departments_create', 'Create Departments', 'hrms:departments:create', 'hrms', 'Create new departments', TRUE, NOW()),
('perm_hrms_departments_update', 'Update Departments', 'hrms:departments:update', 'hrms', 'Update existing departments', TRUE, NOW()),
('perm_hrms_departments_delete', 'Delete Departments', 'hrms:departments:delete', 'hrms', 'Delete departments', TRUE, NOW()),
-- Designations
('perm_hrms_designations_view', 'View Designations', 'hrms:designations:view', 'hrms', 'View designations list', TRUE, NOW()),
('perm_hrms_designations_read', 'Read Designations', 'hrms:designations:read', 'hrms', 'Read designation details', TRUE, NOW()),
('perm_hrms_designations_create', 'Create Designations', 'hrms:designations:create', 'hrms', 'Create new designations', TRUE, NOW()),
('perm_hrms_designations_update', 'Update Designations', 'hrms:designations:update', 'hrms', 'Update existing designations', TRUE, NOW()),
('perm_hrms_designations_delete', 'Delete Designations', 'hrms:designations:delete', 'hrms', 'Delete designations', TRUE, NOW()),
-- Attendance
('perm_hrms_attendance_view', 'View Attendance', 'hrms:attendance:view', 'hrms', 'View attendance records', TRUE, NOW()),
('perm_hrms_attendance_read', 'Read Attendance', 'hrms:attendance:read', 'hrms', 'Read attendance details', TRUE, NOW()),
('perm_hrms_attendance_create', 'Create Attendance', 'hrms:attendance:create', 'hrms', 'Create new attendance records', TRUE, NOW()),
('perm_hrms_attendance_update', 'Update Attendance', 'hrms:attendance:update', 'hrms', 'Update existing attendance records', TRUE, NOW()),
('perm_hrms_attendance_delete', 'Delete Attendance', 'hrms:attendance:delete', 'hrms', 'Delete attendance records', TRUE, NOW()),
-- Leave
('perm_hrms_leave_view', 'View Leave Requests', 'hrms:leave:view', 'hrms', 'View leave requests', TRUE, NOW()),
('perm_hrms_leave_read', 'Read Leave Requests', 'hrms:leave:read', 'hrms', 'Read leave request details', TRUE, NOW()),
('perm_hrms_leave_create', 'Create Leave Requests', 'hrms:leave:create', 'hrms', 'Create new leave requests', TRUE, NOW()),
('perm_hrms_leave_update', 'Update Leave Requests', 'hrms:leave:update', 'hrms', 'Update existing leave requests', TRUE, NOW()),
('perm_hrms_leave_delete', 'Delete Leave Requests', 'hrms:leave:delete', 'hrms', 'Delete leave requests', TRUE, NOW()),
('perm_hrms_leave_approve', 'Approve Leave Requests', 'hrms:leave:approve', 'hrms', 'Approve or reject leave requests', TRUE, NOW()),
('perm_hrms_leave_config', 'Manage Leave Configuration', 'hrms:leave:config', 'hrms', 'Configure leave settings and types', TRUE, NOW()),
-- Payroll
('perm_hrms_payroll_view', 'View Payroll', 'hrms:payroll:view', 'hrms', 'View payroll records', TRUE, NOW()),
('perm_hrms_payroll_read', 'Read Payroll', 'hrms:payroll:read', 'hrms', 'Read payroll details', TRUE, NOW()),
('perm_hrms_payroll_create', 'Create Payroll', 'hrms:payroll:create', 'hrms', 'Create new payroll records', TRUE, NOW()),
('perm_hrms_payroll_update', 'Update Payroll', 'hrms:payroll:update', 'hrms', 'Update existing payroll records', TRUE, NOW()),
('perm_hrms_payroll_delete', 'Delete Payroll', 'hrms:payroll:delete', 'hrms', 'Delete payroll records', TRUE, NOW()),
('perm_hrms_payroll_process', 'Process Payroll', 'hrms:payroll:process', 'hrms', 'Process and finalize payroll', TRUE, NOW()),
('perm_hrms_payroll_config', 'Manage Payroll Configuration', 'hrms:payroll:config', 'hrms', 'Configure payroll settings', TRUE, NOW()),

-- ==================== HRMS ADVANCED MODULE ====================
-- Job Requisitions
('perm_hrms_job_requisitions_view', 'View Job Requisitions', 'hrms:job_requisitions:view', 'hrms', 'View job requisitions list', TRUE, NOW()),
('perm_hrms_job_requisitions_read', 'Read Job Requisitions', 'hrms:job_requisitions:read', 'hrms', 'Read job requisition details', TRUE, NOW()),
('perm_hrms_job_requisitions_create', 'Create Job Requisitions', 'hrms:job_requisitions:create', 'hrms', 'Create new job requisitions', TRUE, NOW()),
('perm_hrms_job_requisitions_update', 'Update Job Requisitions', 'hrms:job_requisitions:update', 'hrms', 'Update existing job requisitions', TRUE, NOW()),
('perm_hrms_job_requisitions_delete', 'Delete Job Requisitions', 'hrms:job_requisitions:delete', 'hrms', 'Delete job requisitions', TRUE, NOW()),
-- Candidates
('perm_hrms_candidates_view', 'View Candidates', 'hrms:candidates:view', 'hrms', 'View candidates list', TRUE, NOW()),
('perm_hrms_candidates_read', 'Read Candidates', 'hrms:candidates:read', 'hrms', 'Read candidate details', TRUE, NOW()),
('perm_hrms_candidates_create', 'Create Candidates', 'hrms:candidates:create', 'hrms', 'Create new candidates', TRUE, NOW()),
('perm_hrms_candidates_update', 'Update Candidates', 'hrms:candidates:update', 'hrms', 'Update existing candidates', TRUE, NOW()),
('perm_hrms_candidates_delete', 'Delete Candidates', 'hrms:candidates:delete', 'hrms', 'Delete candidates', TRUE, NOW()),
-- Applications
('perm_hrms_applications_view', 'View Applications', 'hrms:applications:view', 'hrms', 'View applications list', TRUE, NOW()),
('perm_hrms_applications_read', 'Read Applications', 'hrms:applications:read', 'hrms', 'Read application details', TRUE, NOW()),
('perm_hrms_applications_create', 'Create Applications', 'hrms:applications:create', 'hrms', 'Create new applications', TRUE, NOW()),
('perm_hrms_applications_update', 'Update Applications', 'hrms:applications:update', 'hrms', 'Update existing applications', TRUE, NOW()),
('perm_hrms_applications_delete', 'Delete Applications', 'hrms:applications:delete', 'hrms', 'Delete applications', TRUE, NOW()),
-- Job Postings
('perm_hrms_job_postings_view', 'View Job Postings', 'hrms:job_postings:view', 'hrms', 'View job postings list', TRUE, NOW()),
('perm_hrms_job_postings_read', 'Read Job Postings', 'hrms:job_postings:read', 'hrms', 'Read job posting details', TRUE, NOW()),
('perm_hrms_job_postings_create', 'Create Job Postings', 'hrms:job_postings:create', 'hrms', 'Create new job postings', TRUE, NOW()),
('perm_hrms_job_postings_update', 'Update Job Postings', 'hrms:job_postings:update', 'hrms', 'Update existing job postings', TRUE, NOW()),
('perm_hrms_job_postings_delete', 'Delete Job Postings', 'hrms:job_postings:delete', 'hrms', 'Delete job postings', TRUE, NOW()),
-- Interviews
('perm_hrms_interviews_view', 'View Interviews', 'hrms:interviews:view', 'hrms', 'View interviews list', TRUE, NOW()),
('perm_hrms_interviews_read', 'Read Interviews', 'hrms:interviews:read', 'hrms', 'Read interview details', TRUE, NOW()),
('perm_hrms_interviews_create', 'Create Interviews', 'hrms:interviews:create', 'hrms', 'Create new interviews', TRUE, NOW()),
('perm_hrms_interviews_update', 'Update Interviews', 'hrms:interviews:update', 'hrms', 'Update existing interviews', TRUE, NOW()),
('perm_hrms_interviews_delete', 'Delete Interviews', 'hrms:interviews:delete', 'hrms', 'Delete interviews', TRUE, NOW()),
-- Onboarding & Offboarding
('perm_hrms_onboarding_view', 'View Onboarding', 'hrms:onboarding:view', 'hrms', 'View onboarding data', TRUE, NOW()),
('perm_hrms_onboarding_read', 'Read Onboarding', 'hrms:onboarding:read', 'hrms', 'Read onboarding details', TRUE, NOW()),
('perm_hrms_onboarding_create', 'Create Onboarding', 'hrms:onboarding:create', 'hrms', 'Create new onboarding records', TRUE, NOW()),
('perm_hrms_onboarding_update', 'Update Onboarding', 'hrms:onboarding:update', 'hrms', 'Update existing onboarding records', TRUE, NOW()),
('perm_hrms_onboarding_delete', 'Delete Onboarding', 'hrms:onboarding:delete', 'hrms', 'Delete onboarding records', TRUE, NOW()),
('perm_hrms_offboarding_view', 'View Offboarding', 'hrms:offboarding:view', 'hrms', 'View offboarding data', TRUE, NOW()),
('perm_hrms_offboarding_read', 'Read Offboarding', 'hrms:offboarding:read', 'hrms', 'Read offboarding details', TRUE, NOW()),
('perm_hrms_offboarding_create', 'Create Offboarding', 'hrms:offboarding:create', 'hrms', 'Create new offboarding records', TRUE, NOW()),
('perm_hrms_offboarding_update', 'Update Offboarding', 'hrms:offboarding:update', 'hrms', 'Update existing offboarding records', TRUE, NOW()),
('perm_hrms_offboarding_delete', 'Delete Offboarding', 'hrms:offboarding:delete', 'hrms', 'Delete offboarding records', TRUE, NOW()),
-- Performance & Goals
('perm_hrms_performance_view', 'View Performance', 'hrms:performance:view', 'hrms', 'View performance reviews', TRUE, NOW()),
('perm_hrms_performance_read', 'Read Performance', 'hrms:performance:read', 'hrms', 'Read performance details', TRUE, NOW()),
('perm_hrms_performance_create', 'Create Performance', 'hrms:performance:create', 'hrms', 'Create new performance reviews', TRUE, NOW()),
('perm_hrms_performance_update', 'Update Performance', 'hrms:performance:update', 'hrms', 'Update existing performance reviews', TRUE, NOW()),
('perm_hrms_performance_delete', 'Delete Performance', 'hrms:performance:delete', 'hrms', 'Delete performance reviews', TRUE, NOW()),
('perm_hrms_goals_view', 'View Goals', 'hrms:goals:view', 'hrms', 'View goals', TRUE, NOW()),
('perm_hrms_goals_read', 'Read Goals', 'hrms:goals:read', 'hrms', 'Read goal details', TRUE, NOW()),
('perm_hrms_goals_create', 'Create Goals', 'hrms:goals:create', 'hrms', 'Create new goals', TRUE, NOW()),
('perm_hrms_goals_update', 'Update Goals', 'hrms:goals:update', 'hrms', 'Update existing goals', TRUE, NOW()),
('perm_hrms_goals_delete', 'Delete Goals', 'hrms:goals:delete', 'hrms', 'Delete goals', TRUE, NOW()),
-- Learning Management
('perm_hrms_learning_view', 'View Learning', 'hrms:learning:view', 'hrms', 'View learning courses and enrollments', TRUE, NOW()),
('perm_hrms_learning_read', 'Read Learning', 'hrms:learning:read', 'hrms', 'Read learning details', TRUE, NOW()),
('perm_hrms_learning_create', 'Create Learning', 'hrms:learning:create', 'hrms', 'Create new learning courses', TRUE, NOW()),
('perm_hrms_learning_update', 'Update Learning', 'hrms:learning:update', 'hrms', 'Update existing learning courses', TRUE, NOW()),
('perm_hrms_learning_delete', 'Delete Learning', 'hrms:learning:delete', 'hrms', 'Delete learning courses', TRUE, NOW()),
-- Succession & Development
('perm_hrms_succession_view', 'View Succession', 'hrms:succession:view', 'hrms', 'View succession plans', TRUE, NOW()),
('perm_hrms_succession_read', 'Read Succession', 'hrms:succession:read', 'hrms', 'Read succession plan details', TRUE, NOW()),
('perm_hrms_succession_create', 'Create Succession', 'hrms:succession:create', 'hrms', 'Create new succession plans', TRUE, NOW()),
('perm_hrms_succession_update', 'Update Succession', 'hrms:succession:update', 'hrms', 'Update existing succession plans', TRUE, NOW()),
('perm_hrms_succession_delete', 'Delete Succession', 'hrms:succession:delete', 'hrms', 'Delete succession plans', TRUE, NOW()),
('perm_hrms_development_view', 'View Development', 'hrms:development:view', 'hrms', 'View development plans', TRUE, NOW()),
('perm_hrms_development_read', 'Read Development', 'hrms:development:read', 'hrms', 'Read development plan details', TRUE, NOW()),
('perm_hrms_development_create', 'Create Development', 'hrms:development:create', 'hrms', 'Create new development plans', TRUE, NOW()),
('perm_hrms_development_update', 'Update Development', 'hrms:development:update', 'hrms', 'Update existing development plans', TRUE, NOW()),
('perm_hrms_development_delete', 'Delete Development', 'hrms:development:delete', 'hrms', 'Delete development plans', TRUE, NOW()),
-- Compensation
('perm_hrms_compensation_view', 'View Compensation', 'hrms:compensation:view', 'hrms', 'View compensation plans', TRUE, NOW()),
('perm_hrms_compensation_read', 'Read Compensation', 'hrms:compensation:read', 'hrms', 'Read compensation details', TRUE, NOW()),
('perm_hrms_compensation_create', 'Create Compensation', 'hrms:compensation:create', 'hrms', 'Create new compensation plans', TRUE, NOW()),
('perm_hrms_compensation_update', 'Update Compensation', 'hrms:compensation:update', 'hrms', 'Update existing compensation plans', TRUE, NOW()),
('perm_hrms_compensation_delete', 'Delete Compensation', 'hrms:compensation:delete', 'hrms', 'Delete compensation plans', TRUE, NOW()),
-- Time Tracking
('perm_hrms_time_tracking_view', 'View Time Tracking', 'hrms:time_tracking:view', 'hrms', 'View time tracking records', TRUE, NOW()),
('perm_hrms_time_tracking_read', 'Read Time Tracking', 'hrms:time_tracking:read', 'hrms', 'Read time tracking details', TRUE, NOW()),
('perm_hrms_time_tracking_create', 'Create Time Tracking', 'hrms:time_tracking:create', 'hrms', 'Create new time tracking records', TRUE, NOW()),
('perm_hrms_time_tracking_update', 'Update Time Tracking', 'hrms:time_tracking:update', 'hrms', 'Update existing time tracking records', TRUE, NOW()),
('perm_hrms_time_tracking_delete', 'Delete Time Tracking', 'hrms:time_tracking:delete', 'hrms', 'Delete time tracking records', TRUE, NOW()),
-- Organizational Management
('perm_hrms_organizational_view', 'View Organizational', 'hrms:organizational:view', 'hrms', 'View organizational structure', TRUE, NOW()),
('perm_hrms_organizational_read', 'Read Organizational', 'hrms:organizational:read', 'hrms', 'Read organizational details', TRUE, NOW()),
('perm_hrms_organizational_create', 'Create Organizational', 'hrms:organizational:create', 'hrms', 'Create new organizational units', TRUE, NOW()),
('perm_hrms_organizational_update', 'Update Organizational', 'hrms:organizational:update', 'hrms', 'Update existing organizational units', TRUE, NOW()),
('perm_hrms_organizational_delete', 'Delete Organizational', 'hrms:organizational:delete', 'hrms', 'Delete organizational units', TRUE, NOW()),

-- ==================== HRMS EXTENDED MODULE ====================
-- Workforce Planning
('perm_hrms_workforce_planning_view', 'View Workforce Planning', 'hrms:workforce_planning:view', 'hrms', 'View workforce plans', TRUE, NOW()),
('perm_hrms_workforce_planning_read', 'Read Workforce Planning', 'hrms:workforce_planning:read', 'hrms', 'Read workforce plan details', TRUE, NOW()),
('perm_hrms_workforce_planning_create', 'Create Workforce Planning', 'hrms:workforce_planning:create', 'hrms', 'Create new workforce plans', TRUE, NOW()),
('perm_hrms_workforce_planning_update', 'Update Workforce Planning', 'hrms:workforce_planning:update', 'hrms', 'Update existing workforce plans', TRUE, NOW()),
('perm_hrms_workforce_planning_delete', 'Delete Workforce Planning', 'hrms:workforce_planning:delete', 'hrms', 'Delete workforce plans', TRUE, NOW()),
-- People Analytics
('perm_hrms_people_analytics_view', 'View People Analytics', 'hrms:people_analytics:view', 'hrms', 'View people analytics reports', TRUE, NOW()),
('perm_hrms_people_analytics_read', 'Read People Analytics', 'hrms:people_analytics:read', 'hrms', 'Read people analytics details', TRUE, NOW()),
('perm_hrms_people_analytics_create', 'Create People Analytics', 'hrms:people_analytics:create', 'hrms', 'Create new people analytics reports', TRUE, NOW()),
('perm_hrms_people_analytics_update', 'Update People Analytics', 'hrms:people_analytics:update', 'hrms', 'Update existing people analytics', TRUE, NOW()),
('perm_hrms_people_analytics_delete', 'Delete People Analytics', 'hrms:people_analytics:delete', 'hrms', 'Delete people analytics reports', TRUE, NOW()),
-- Employee Journeys
('perm_hrms_employee_journeys_view', 'View Employee Journeys', 'hrms:employee_journeys:view', 'hrms', 'View employee journeys', TRUE, NOW()),
('perm_hrms_employee_journeys_read', 'Read Employee Journeys', 'hrms:employee_journeys:read', 'hrms', 'Read employee journey details', TRUE, NOW()),
('perm_hrms_employee_journeys_create', 'Create Employee Journeys', 'hrms:employee_journeys:create', 'hrms', 'Create new employee journeys', TRUE, NOW()),
('perm_hrms_employee_journeys_update', 'Update Employee Journeys', 'hrms:employee_journeys:update', 'hrms', 'Update existing employee journeys', TRUE, NOW()),
('perm_hrms_employee_journeys_delete', 'Delete Employee Journeys', 'hrms:employee_journeys:delete', 'hrms', 'Delete employee journeys', TRUE, NOW()),
-- Knowledge Base
('perm_hrms_knowledge_base_view', 'View Knowledge Base', 'hrms:knowledge_base:view', 'hrms', 'View knowledge base articles', TRUE, NOW()),
('perm_hrms_knowledge_base_read', 'Read Knowledge Base', 'hrms:knowledge_base:read', 'hrms', 'Read knowledge base details', TRUE, NOW()),
('perm_hrms_knowledge_base_create', 'Create Knowledge Base', 'hrms:knowledge_base:create', 'hrms', 'Create new knowledge base articles', TRUE, NOW()),
('perm_hrms_knowledge_base_update', 'Update Knowledge Base', 'hrms:knowledge_base:update', 'hrms', 'Update existing knowledge base articles', TRUE, NOW()),
('perm_hrms_knowledge_base_delete', 'Delete Knowledge Base', 'hrms:knowledge_base:delete', 'hrms', 'Delete knowledge base articles', TRUE, NOW()),
-- Contingent Workforce
('perm_hrms_contingent_workforce_view', 'View Contingent Workforce', 'hrms:contingent_workforce:view', 'hrms', 'View contingent workers', TRUE, NOW()),
('perm_hrms_contingent_workforce_read', 'Read Contingent Workforce', 'hrms:contingent_workforce:read', 'hrms', 'Read contingent worker details', TRUE, NOW()),
('perm_hrms_contingent_workforce_create', 'Create Contingent Workforce', 'hrms:contingent_workforce:create', 'hrms', 'Create new contingent workers', TRUE, NOW()),
('perm_hrms_contingent_workforce_update', 'Update Contingent Workforce', 'hrms:contingent_workforce:update', 'hrms', 'Update existing contingent workers', TRUE, NOW()),
('perm_hrms_contingent_workforce_delete', 'Delete Contingent Workforce', 'hrms:contingent_workforce:delete', 'hrms', 'Delete contingent workers', TRUE, NOW()),
-- Travel Management
('perm_hrms_travel_management_view', 'View Travel Management', 'hrms:travel_management:view', 'hrms', 'View travel expenses and advances', TRUE, NOW()),
('perm_hrms_travel_management_read', 'Read Travel Management', 'hrms:travel_management:read', 'hrms', 'Read travel management details', TRUE, NOW()),
('perm_hrms_travel_management_create', 'Create Travel Management', 'hrms:travel_management:create', 'hrms', 'Create new travel expenses and advances', TRUE, NOW()),
('perm_hrms_travel_management_update', 'Update Travel Management', 'hrms:travel_management:update', 'hrms', 'Update existing travel expenses and advances', TRUE, NOW()),
('perm_hrms_travel_management_delete', 'Delete Travel Management', 'hrms:travel_management:delete', 'hrms', 'Delete travel expenses and advances', TRUE, NOW()),
-- Service Center
('perm_hrms_service_center_view', 'View Service Center', 'hrms:service_center:view', 'hrms', 'View service requests and tickets', TRUE, NOW()),
('perm_hrms_service_center_read', 'Read Service Center', 'hrms:service_center:read', 'hrms', 'Read service request details', TRUE, NOW()),
('perm_hrms_service_center_create', 'Create Service Center', 'hrms:service_center:create', 'hrms', 'Create new service requests', TRUE, NOW()),
('perm_hrms_service_center_update', 'Update Service Center', 'hrms:service_center:update', 'hrms', 'Update existing service requests', TRUE, NOW()),
('perm_hrms_service_center_delete', 'Delete Service Center', 'hrms:service_center:delete', 'hrms', 'Delete service requests', TRUE, NOW()),

-- ==================== ADMIN MODULE ====================
-- Users
('perm_admin_users_view', 'View Users', 'admin:users:view', 'admin', 'View users list', TRUE, NOW()),
('perm_admin_users_read', 'Read Users', 'admin:users:read', 'admin', 'Read user details', TRUE, NOW()),
('perm_admin_users_create', 'Create Users', 'admin:users:create', 'admin', 'Create new users', TRUE, NOW()),
('perm_admin_users_update', 'Update Users', 'admin:users:update', 'admin', 'Update existing users', TRUE, NOW()),
('perm_admin_users_delete', 'Delete Users', 'admin:users:delete', 'admin', 'Delete users', TRUE, NOW()),
-- Roles
('perm_admin_roles_view', 'View Roles', 'admin:roles:view', 'admin', 'View roles list', TRUE, NOW()),
('perm_admin_roles_read', 'Read Roles', 'admin:roles:read', 'admin', 'Read role details', TRUE, NOW()),
('perm_admin_roles_create', 'Create Roles', 'admin:roles:create', 'admin', 'Create new roles', TRUE, NOW()),
('perm_admin_roles_update', 'Update Roles', 'admin:roles:update', 'admin', 'Update existing roles', TRUE, NOW()),
('perm_admin_roles_delete', 'Delete Roles', 'admin:roles:delete', 'admin', 'Delete roles', TRUE, NOW()),
-- Permissions
('perm_admin_permissions_view', 'View Permissions', 'admin:permissions:view', 'admin', 'View permissions list', TRUE, NOW()),
('perm_admin_permissions_read', 'Read Permissions', 'admin:permissions:read', 'admin', 'Read permission details', TRUE, NOW()),
('perm_admin_permissions_create', 'Create Permissions', 'admin:permissions:create', 'admin', 'Create new permissions', TRUE, NOW()),
('perm_admin_permissions_update', 'Update Permissions', 'admin:permissions:update', 'admin', 'Update existing permissions', TRUE, NOW()),
('perm_admin_permissions_delete', 'Delete Permissions', 'admin:permissions:delete', 'admin', 'Delete permissions', TRUE, NOW()),
-- Companies
('perm_admin_companies_view', 'View Companies', 'admin:companies:view', 'admin', 'View companies list', TRUE, NOW()),
('perm_admin_companies_read', 'Read Companies', 'admin:companies:read', 'admin', 'Read company details', TRUE, NOW()),
('perm_admin_companies_create', 'Create Companies', 'admin:companies:create', 'admin', 'Create new companies', TRUE, NOW()),
('perm_admin_companies_update', 'Update Companies', 'admin:companies:update', 'admin', 'Update existing companies', TRUE, NOW()),
('perm_admin_companies_delete', 'Delete Companies', 'admin:companies:delete', 'admin', 'Delete companies', TRUE, NOW()),
-- Notifications
('perm_admin_notifications_view', 'View Notifications', 'admin:notifications:view', 'admin', 'View notifications', TRUE, NOW()),
('perm_admin_notifications_read', 'Read Notifications', 'admin:notifications:read', 'admin', 'Read notification details', TRUE, NOW()),
('perm_admin_notifications_create', 'Create Notifications', 'admin:notifications:create', 'admin', 'Create new notifications', TRUE, NOW()),
('perm_admin_notifications_update', 'Update Notifications', 'admin:notifications:update', 'admin', 'Update existing notifications', TRUE, NOW()),
('perm_admin_notifications_delete', 'Delete Notifications', 'admin:notifications:delete', 'admin', 'Delete notifications', TRUE, NOW()),
-- Import/Export
('perm_admin_import_view', 'View Import', 'admin:import:view', 'admin', 'Access import functionality', TRUE, NOW()),
('perm_admin_import_create', 'Create Import', 'admin:import:create', 'admin', 'Perform data imports', TRUE, NOW()),
('perm_admin_export_view', 'View Export', 'admin:export:view', 'admin', 'Access export functionality', TRUE, NOW()),
('perm_admin_export_create', 'Create Export', 'admin:export:create', 'admin', 'Perform data exports', TRUE, NOW()),
-- Settings
('perm_admin_settings_view', 'View Settings', 'admin:settings:view', 'admin', 'View settings page', TRUE, NOW()),
('perm_admin_settings_read', 'Read Settings', 'admin:settings:read', 'admin', 'Read settings', TRUE, NOW()),
('perm_admin_settings_update', 'Update Settings', 'admin:settings:update', 'admin', 'Update settings', TRUE, NOW()),
-- API Keys
('perm_admin_api_keys_view', 'View API Keys', 'admin:api_keys:view', 'admin', 'View API keys', TRUE, NOW()),
('perm_admin_api_keys_read', 'Read API Keys', 'admin:api_keys:read', 'admin', 'Read API key details', TRUE, NOW()),
('perm_admin_api_keys_create', 'Create API Keys', 'admin:api_keys:create', 'admin', 'Create new API keys', TRUE, NOW()),
('perm_admin_api_keys_update', 'Update API Keys', 'admin:api_keys:update', 'admin', 'Update existing API keys', TRUE, NOW()),
('perm_admin_api_keys_delete', 'Delete API Keys', 'admin:api_keys:delete', 'admin', 'Delete API keys', TRUE, NOW()),

-- ==================== OTHER MODULES ====================
-- Currency
('perm_currency_view', 'View Currency', 'currency:view', 'currency', 'View currency settings', TRUE, NOW()),
('perm_currency_read', 'Read Currency', 'currency:read', 'currency', 'Read currency details', TRUE, NOW()),
('perm_currency_create', 'Create Currency', 'currency:create', 'currency', 'Create new currencies', TRUE, NOW()),
('perm_currency_update', 'Update Currency', 'currency:update', 'currency', 'Update existing currencies', TRUE, NOW()),
('perm_currency_delete', 'Delete Currency', 'currency:delete', 'currency', 'Delete currencies', TRUE, NOW()),
-- Dashboards
('perm_dashboards_view', 'View Dashboards', 'dashboards:view', 'dashboards', 'View dashboards', TRUE, NOW()),
('perm_dashboards_read', 'Read Dashboards', 'dashboards:read', 'dashboards', 'Read dashboard details', TRUE, NOW()),
('perm_dashboards_create', 'Create Dashboards', 'dashboards:create', 'dashboards', 'Create new dashboards', TRUE, NOW()),
('perm_dashboards_update', 'Update Dashboards', 'dashboards:update', 'dashboards', 'Update existing dashboards', TRUE, NOW()),
('perm_dashboards_delete', 'Delete Dashboards', 'dashboards:delete', 'dashboards', 'Delete dashboards', TRUE, NOW()),
-- Kanban
('perm_kanban_view', 'View Kanban', 'kanban:view', 'kanban', 'View kanban boards', TRUE, NOW()),
('perm_kanban_read', 'Read Kanban', 'kanban:read', 'kanban', 'Read kanban board details', TRUE, NOW()),
('perm_kanban_create', 'Create Kanban', 'kanban:create', 'kanban', 'Create new kanban boards', TRUE, NOW()),
('perm_kanban_update', 'Update Kanban', 'kanban:update', 'kanban', 'Update existing kanban boards', TRUE, NOW()),
('perm_kanban_delete', 'Delete Kanban', 'kanban:delete', 'kanban', 'Delete kanban boards', TRUE, NOW()),
-- Payments
('perm_payments_view', 'View Payments', 'payments:view', 'payments', 'View payment records', TRUE, NOW()),
('perm_payments_read', 'Read Payments', 'payments:read', 'payments', 'Read payment details', TRUE, NOW()),
('perm_payments_create', 'Create Payments', 'payments:create', 'payments', 'Create new payment records', TRUE, NOW()),
('perm_payments_update', 'Update Payments', 'payments:update', 'payments', 'Update existing payment records', TRUE, NOW()),
('perm_payments_delete', 'Delete Payments', 'payments:delete', 'payments', 'Delete payment records', TRUE, NOW()),
-- Master Data
('perm_master_data_view', 'View Master Data', 'master_data:view', 'master_data', 'View master data', TRUE, NOW()),
('perm_master_data_read', 'Read Master Data', 'master_data:read', 'master_data', 'Read master data details', TRUE, NOW()),
('perm_master_data_create', 'Create Master Data', 'master_data:create', 'master_data', 'Create new master data', TRUE, NOW()),
('perm_master_data_update', 'Update Master Data', 'master_data:update', 'master_data', 'Update existing master data', TRUE, NOW()),
('perm_master_data_delete', 'Delete Master Data', 'master_data:delete', 'master_data', 'Delete master data', TRUE, NOW()),
-- Edit Logs
('perm_edit_logs_view', 'View Edit Logs', 'edit_logs:view', 'edit_logs', 'View edit logs', TRUE, NOW()),
('perm_edit_logs_read', 'Read Edit Logs', 'edit_logs:read', 'edit_logs', 'Read edit log details', TRUE, NOW()),
-- Two-Factor Authentication
('perm_two_factor_view', 'View Two-Factor', 'two_factor:view', 'two_factor', 'View two-factor settings', TRUE, NOW()),
('perm_two_factor_read', 'Read Two-Factor', 'two_factor:read', 'two_factor', 'Read two-factor details', TRUE, NOW()),
('perm_two_factor_create', 'Create Two-Factor', 'two_factor:create', 'two_factor', 'Enable two-factor authentication', TRUE, NOW()),
('perm_two_factor_update', 'Update Two-Factor', 'two_factor:update', 'two_factor', 'Update two-factor settings', TRUE, NOW()),
('perm_two_factor_delete', 'Delete Two-Factor', 'two_factor:delete', 'two_factor', 'Disable two-factor authentication', TRUE, NOW()),
-- Sessions
('perm_sessions_view', 'View Sessions', 'sessions:view', 'sessions', 'View active sessions', TRUE, NOW()),
('perm_sessions_read', 'Read Sessions', 'sessions:read', 'sessions', 'Read session details', TRUE, NOW()),
('perm_sessions_delete', 'Delete Sessions', 'sessions:delete', 'sessions', 'Revoke sessions', TRUE, NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`);

-- ==================== SAMPLE COMPANY ADMIN PERMISSIONS ====================
-- Super Admin assigns ALL permissions to Company Admins
-- Company Admins can then assign any of these permissions to their users

-- Acme Corporation Admin gets ALL permissions (so they can assign any permission to users)
INSERT INTO `company_admin_permissions` (`id`, `companyId`, `adminId`, `permissionId`, `assignedBy`, `createdAt`)
SELECT 
  CONCAT('cap_acme_', p.`id`),
  'comp_sample_1',
  'user_acme_admin',
  p.`id`,
  'super_admin_user',
  NOW()
FROM `permissions` p
WHERE p.`id` LIKE 'perm_%'
ON DUPLICATE KEY UPDATE `assignedBy` = VALUES(`assignedBy`);

-- TechStart Admin gets ALL permissions as well (for demonstration - can be limited in production)
INSERT INTO `company_admin_permissions` (`id`, `companyId`, `adminId`, `permissionId`, `assignedBy`, `createdAt`)
SELECT 
  CONCAT('cap_techstart_', p.`id`),
  'comp_sample_2',
  'user_techstart_admin',
  p.`id`,
  'super_admin_user',
  NOW()
FROM `permissions` p
WHERE p.`id` LIKE 'perm_%'
ON DUPLICATE KEY UPDATE `assignedBy` = VALUES(`assignedBy`);

-- ==================== SAMPLE USER PERMISSIONS ====================
-- Company Admins assign permissions to regular users
-- Users can only get permissions that their Company Admin has

-- Acme Manager gets CRM view and read permissions (assigned by Acme Admin)
INSERT INTO `user_permissions` (`id`, `userId`, `permissionId`, `assignedBy`, `createdAt`) VALUES
('up_acme_manager_crm_view', 'user_acme_manager', 'perm_crm_view', 'user_acme_admin', NOW()),
('up_acme_manager_crm_read', 'user_acme_manager', 'perm_crm_read', 'user_acme_admin', NOW()),
('up_acme_manager_crm_leads_view', 'user_acme_manager', 'perm_crm_leads_view', 'user_acme_admin', NOW()),
('up_acme_manager_crm_leads_read', 'user_acme_manager', 'perm_crm_leads_read', 'user_acme_admin', NOW()),
('up_acme_manager_crm_leads_create', 'user_acme_manager', 'perm_crm_leads_create', 'user_acme_admin', NOW()),
('up_acme_manager_crm_leads_update', 'user_acme_manager', 'perm_crm_leads_update', 'user_acme_admin', NOW()),
('up_acme_manager_crm_contacts_view', 'user_acme_manager', 'perm_crm_contacts_view', 'user_acme_admin', NOW()),
('up_acme_manager_crm_contacts_read', 'user_acme_manager', 'perm_crm_contacts_read', 'user_acme_admin', NOW()),
('up_acme_manager_crm_deals_view', 'user_acme_manager', 'perm_crm_deals_view', 'user_acme_admin', NOW()),
('up_acme_manager_crm_deals_read', 'user_acme_manager', 'perm_crm_deals_read', 'user_acme_admin', NOW()),
('up_acme_manager_crm_deals_create', 'user_acme_manager', 'perm_crm_deals_create', 'user_acme_admin', NOW()),
('up_acme_manager_crm_accounts_view', 'user_acme_manager', 'perm_crm_accounts_view', 'user_acme_admin', NOW()),
('up_acme_manager_crm_accounts_read', 'user_acme_manager', 'perm_crm_accounts_read', 'user_acme_admin', NOW()),
('up_acme_manager_crm_activities_view', 'user_acme_manager', 'perm_crm_activities_view', 'user_acme_admin', NOW()),
('up_acme_manager_crm_activities_read', 'user_acme_manager', 'perm_crm_activities_read', 'user_acme_admin', NOW()),
('up_acme_manager_kanban_view', 'user_acme_manager', 'perm_kanban_view', 'user_acme_admin', NOW()),
('up_acme_manager_kanban_read', 'user_acme_manager', 'perm_kanban_read', 'user_acme_admin', NOW()),

-- Sales users get limited CRM permissions (only leads view/read, no create/update/delete)
('up_acme_sales1_crm_view', 'user_acme_sales1', 'perm_crm_view', 'user_acme_admin', NOW()),
('up_acme_sales1_crm_leads_view', 'user_acme_sales1', 'perm_crm_leads_view', 'user_acme_admin', NOW()),
('up_acme_sales1_crm_leads_read', 'user_acme_sales1', 'perm_crm_leads_read', 'user_acme_admin', NOW()),
('up_acme_sales1_crm_contacts_view', 'user_acme_sales1', 'perm_crm_contacts_view', 'user_acme_admin', NOW()),
('up_acme_sales1_crm_contacts_read', 'user_acme_sales1', 'perm_crm_contacts_read', 'user_acme_admin', NOW()),

('up_acme_sales2_crm_view', 'user_acme_sales2', 'perm_crm_view', 'user_acme_admin', NOW()),
('up_acme_sales2_crm_leads_view', 'user_acme_sales2', 'perm_crm_leads_view', 'user_acme_admin', NOW()),
('up_acme_sales2_crm_leads_read', 'user_acme_sales2', 'perm_crm_leads_read', 'user_acme_admin', NOW()),
('up_acme_sales2_crm_contacts_view', 'user_acme_sales2', 'perm_crm_contacts_view', 'user_acme_admin', NOW()),
('up_acme_sales2_crm_contacts_read', 'user_acme_sales2', 'perm_crm_contacts_read', 'user_acme_admin', NOW()),

('up_acme_sales3_crm_view', 'user_acme_sales3', 'perm_crm_view', 'user_acme_admin', NOW()),
('up_acme_sales3_crm_leads_view', 'user_acme_sales3', 'perm_crm_leads_view', 'user_acme_admin', NOW()),
('up_acme_sales3_crm_leads_read', 'user_acme_sales3', 'perm_crm_leads_read', 'user_acme_admin', NOW()),
('up_acme_sales3_crm_contacts_view', 'user_acme_sales3', 'perm_crm_contacts_view', 'user_acme_admin', NOW()),
('up_acme_sales3_crm_contacts_read', 'user_acme_sales3', 'perm_crm_contacts_read', 'user_acme_admin', NOW()),

('up_acme_sales4_crm_view', 'user_acme_sales4', 'perm_crm_view', 'user_acme_admin', NOW()),
('up_acme_sales4_crm_leads_view', 'user_acme_sales4', 'perm_crm_leads_view', 'user_acme_admin', NOW()),
('up_acme_sales4_crm_leads_read', 'user_acme_sales4', 'perm_crm_leads_read', 'user_acme_admin', NOW()),
('up_acme_sales4_crm_contacts_view', 'user_acme_sales4', 'perm_crm_contacts_view', 'user_acme_admin', NOW()),
('up_acme_sales4_crm_contacts_read', 'user_acme_sales4', 'perm_crm_contacts_read', 'user_acme_admin', NOW()),

('up_acme_sales5_crm_view', 'user_acme_sales5', 'perm_crm_view', 'user_acme_admin', NOW()),
('up_acme_sales5_crm_leads_view', 'user_acme_sales5', 'perm_crm_leads_view', 'user_acme_admin', NOW()),
('up_acme_sales5_crm_leads_read', 'user_acme_sales5', 'perm_crm_leads_read', 'user_acme_admin', NOW()),
('up_acme_sales5_crm_contacts_view', 'user_acme_sales5', 'perm_crm_contacts_view', 'user_acme_admin', NOW()),
('up_acme_sales5_crm_contacts_read', 'user_acme_sales5', 'perm_crm_contacts_read', 'user_acme_admin', NOW())
ON DUPLICATE KEY UPDATE `assignedBy` = VALUES(`assignedBy`);

-- ==================== SAMPLE DEPARTMENTS ====================

INSERT INTO `departments` (`id`, `name`, `code`, `description`, `companyId`, `createdAt`, `updatedAt`) VALUES
('dept_acme_sales', 'Sales', 'SALES', 'Sales Department', 'comp_sample_1', NOW(), NOW()),
('dept_acme_hr', 'Human Resources', 'HR', 'Human Resources Department', 'comp_sample_1', NOW(), NOW()),
('dept_acme_tech', 'Technology', 'TECH', 'Technology Department', 'comp_sample_1', NOW(), NOW()),
('dept_techstart_dev', 'Development', 'DEV', 'Software Development', 'comp_sample_2', NOW(), NOW());

-- ==================== SAMPLE DESIGNATIONS ====================

INSERT INTO `designations` (`id`, `name`, `code`, `description`, `departmentId`, `companyId`, `createdAt`, `updatedAt`) VALUES
('desig_acme_sales_rep', 'Sales Representative', 'SALES_REP', 'Sales Representative', 'dept_acme_sales', 'comp_sample_1', NOW(), NOW()),
('desig_acme_sales_mgr', 'Sales Manager', 'SALES_MGR', 'Sales Manager', 'dept_acme_sales', 'comp_sample_1', NOW(), NOW()),
('desig_acme_hr_specialist', 'HR Specialist', 'HR_SPEC', 'Human Resources Specialist', 'dept_acme_hr', 'comp_sample_1', NOW(), NOW()),
('desig_techstart_dev', 'Software Developer', 'DEV', 'Software Developer', 'dept_techstart_dev', 'comp_sample_2', NOW(), NOW());

-- ==================== SAMPLE EMPLOYEES ====================

INSERT INTO `employees` (`id`, `employeeId`, `firstName`, `lastName`, `email`, `phone`, `joiningDate`, `status`, `annualLeaveBalance`, `lastAccrualDate`, `companyId`, `departmentId`, `designationId`, `createdAt`, `updatedAt`) VALUES
('emp_acme_001', 'EMP001', 'Alice', 'Johnson', 'alice.johnson@acme.com', '+1-555-1011', '2023-01-15', 'active', 30.00, DATE_SUB(NOW(), INTERVAL 1 MONTH), 'comp_sample_1', 'dept_acme_sales', 'desig_acme_sales_rep', NOW(), NOW()),
('emp_acme_002', 'EMP002', 'Charlie', 'Brown', 'charlie.brown@acme.com', '+1-555-1012', '2023-02-01', 'active', 27.50, DATE_SUB(NOW(), INTERVAL 1 MONTH), 'comp_sample_1', 'dept_acme_hr', 'desig_acme_hr_specialist', NOW(), NOW()),
('emp_techstart_001', 'TS001', 'David', 'Wilson', 'david.wilson@techstart.com', '+1-555-2011', '2023-03-01', 'active', 25.00, DATE_SUB(NOW(), INTERVAL 1 MONTH), 'comp_sample_2', 'dept_techstart_dev', 'desig_techstart_dev', NOW(), NOW());

-- ==================== SAMPLE LEADS ====================

INSERT INTO `leads` (`id`, `firstName`, `lastName`, `email`, `phone`, `companyName`, `jobTitle`, `source`, `status`, `value`, `currency`, `score`, `budget`, `authority`, `need`, `timeline`, `linkedinUrl`, `twitterUrl`, `facebookUrl`, `website`, `leadSource`, `campaignId`, `lastContactedAt`, `nextFollowUpDate`, `isDuplicate`, `duplicateOfId`, `convertedAt`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('lead_acme_001', 'Michael', 'Smith', 'michael.smith@prospect.com', '+1-555-3001', 'Prospect Corp', 'CEO', 'Website', 'new', 50000.00, 'USD', 75, 100000.00, TRUE, 'Looking for enterprise CRM solution', 'Q2 2024', 'https://linkedin.com/in/michaelsmith', 'https://twitter.com/michaelsmith', 'https://facebook.com/michaelsmith', 'https://prospectcorp.com', 'Website Form', NULL, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 3 DAY), FALSE, NULL, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW()),
('lead_acme_002', 'Sarah', 'Davis', 'sarah.davis@client.com', '+1-555-3002', 'Client Inc', 'CTO', 'Referral', 'contacted', 75000.00, 'USD', 85, 150000.00, TRUE, 'Need to replace legacy system', 'Within 30 days', 'https://linkedin.com/in/sarahdavis', NULL, NULL, 'https://clientinc.com', 'Customer Referral', NULL, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_ADD(NOW(), INTERVAL 2 DAY), FALSE, NULL, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW());

-- ==================== SAMPLE LEAD FOLLOW-UPS ====================

INSERT INTO `lead_followups` (`id`, `leadId`, `type`, `status`, `subject`, `description`, `scheduledAt`, `completedAt`, `outcome`, `nextAction`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('followup_acme_001', 'lead_acme_001', 'call', 'completed', 'Initial contact call', 'Called to introduce our services and understand their requirements. They showed interest in enterprise CRM solution.', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), 'positive', 'Schedule demo call next week', 'comp_sample_1', 'user_acme_manager', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
('followup_acme_002', 'lead_acme_001', 'email', 'completed', 'Sent product brochure', 'Sent detailed product brochure and pricing information via email. They acknowledged receipt.', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), 'neutral', 'Follow up with demo scheduling', 'comp_sample_1', 'user_acme_manager', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
('followup_acme_003', 'lead_acme_001', 'meeting', 'scheduled', 'Product demo scheduled', 'Scheduled product demo for next week. Will show key features and discuss implementation timeline.', DATE_ADD(NOW(), INTERVAL 3 DAY), NULL, NULL, 'Prepare demo materials and case studies', 'comp_sample_1', 'user_acme_manager', NOW(), NOW()),
('followup_acme_004', 'lead_acme_002', 'call', 'completed', 'Discovery call', 'Had detailed discovery call. They need to replace legacy system within 30 days. Budget confirmed at $150K.', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), 'positive', 'Send proposal and implementation plan', 'comp_sample_1', 'user_acme_manager', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
('followup_acme_005', 'lead_acme_002', 'meeting', 'scheduled', 'Proposal review meeting', 'Scheduled meeting to review proposal and discuss implementation details.', DATE_ADD(NOW(), INTERVAL 2 DAY), NULL, NULL, 'Prepare proposal document and implementation timeline', 'comp_sample_1', 'user_acme_manager', NOW(), NOW());

-- ==================== SAMPLE LEAD DELEGATIONS ====================
-- Multiple users can be delegated to a lead for collaboration

INSERT INTO `lead_delegations` (`id`, `leadId`, `userId`, `createdAt`, `updatedAt`) VALUES
-- Lead 1 delegated to multiple sales team members
('delegation_acme_001', 'lead_acme_001', 'user_acme_sales1', NOW(), NOW()),
('delegation_acme_002', 'lead_acme_001', 'user_acme_sales2', NOW(), NOW()),
('delegation_acme_003', 'lead_acme_001', 'user_acme_sales3', NOW(), NOW()),
-- Lead 2 delegated to different team members
('delegation_acme_004', 'lead_acme_002', 'user_acme_sales4', NOW(), NOW()),
('delegation_acme_005', 'lead_acme_002', 'user_acme_sales5', NOW(), NOW()),
('delegation_acme_006', 'lead_acme_002', 'user_acme_manager', NOW(), NOW())
ON DUPLICATE KEY UPDATE `updatedAt` = NOW();

-- ==================== SAMPLE ACCOUNTS ====================
-- Accounts must be inserted BEFORE contacts since contacts reference accounts

INSERT INTO `accounts` (`id`, `name`, `email`, `phone`, `website`, `industry`, `type`, `annualRevenue`, `currency`, `employees`, `parentAccountId`, `ownership`, `tickerSymbol`, `description`, `sicCode`, `naicsCode`, `billingAddress`, `billingCity`, `billingState`, `billingCountry`, `billingZipCode`, `shippingAddress`, `shippingCity`, `shippingState`, `shippingCountry`, `shippingZipCode`, `lastContactedAt`, `nextFollowUpDate`, `isDuplicate`, `duplicateOfId`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('account_acme_001', 'Customer Co', 'info@customer.com', '+1-555-5001', 'https://customer.com', 'Technology', 'Customer', 5000000.00, 'USD', 150, NULL, 'Private', 'CUST', 'Leading technology company specializing in enterprise software solutions', '7372', '541511', '123 Tech Street', 'San Francisco', 'CA', 'USA', '94102', '123 Tech Street', 'San Francisco', 'CA', 'USA', '94102', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 7 DAY), FALSE, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW()),
('account_acme_002', 'Partner LLC', 'contact@partner.com', '+1-555-5002', 'https://partner.com', 'Services', 'Partner', 2000000.00, 'USD', 50, NULL, 'Private', NULL, 'Strategic partner providing consulting and integration services', '8742', '541611', '456 Business Ave', 'New York', 'NY', 'USA', '10001', '456 Business Ave', 'New York', 'NY', 'USA', '10001', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY), FALSE, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW());

-- ==================== SAMPLE CONTACTS ====================
-- Contacts are inserted AFTER accounts since they reference accounts

INSERT INTO `contacts` (`id`, `firstName`, `lastName`, `email`, `phone`, `companyName`, `jobTitle`, `linkedinUrl`, `twitterUrl`, `facebookUrl`, `birthday`, `assistantName`, `assistantPhone`, `department`, `lastContactedAt`, `nextFollowUpDate`, `isDuplicate`, `duplicateOfId`, `companyId`, `accountId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('contact_acme_001', 'Robert', 'Taylor', 'robert.taylor@customer.com', '+1-555-4001', 'Customer Co', 'VP Sales', 'https://linkedin.com/in/roberttaylor', 'https://twitter.com/roberttaylor', NULL, '1980-05-15', 'Sarah Johnson', '+1-555-4001-ext', 'Sales', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 7 DAY), FALSE, NULL, 'comp_sample_1', 'account_acme_001', 'user_acme_manager', NOW(), NOW()),
('contact_acme_002', 'Emily', 'Anderson', 'emily.anderson@partner.com', '+1-555-4002', 'Partner LLC', 'Director', 'https://linkedin.com/in/emilyanderson', NULL, 'https://facebook.com/emilyanderson', '1975-08-22', NULL, NULL, 'Business Development', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY), FALSE, NULL, 'comp_sample_1', 'account_acme_002', 'user_acme_manager', NOW(), NOW());

-- ==================== SAMPLE DEALS ====================

INSERT INTO `deals` (`id`, `title`, `value`, `currency`, `stage`, `probability`, `expectedCloseDate`, `source`, `type`, `forecastCategory`, `nextStep`, `competitor`, `winReason`, `lossReason`, `lossCategory`, `contractStartDate`, `contractEndDate`, `renewalDate`, `companyId`, `accountId`, `contactId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('deal_acme_001', 'Enterprise Software License', 100000.00, 'AED', 'proposal', 60, '2024-06-30', 'Website', 'New Business', 'Best Case', 'Send final proposal and schedule demo', 'Competitor A', NULL, NULL, NULL, NULL, NULL, NULL, 'comp_sample_1', 'account_acme_001', 'contact_acme_001', 'user_acme_manager', NOW(), NOW()),
('deal_acme_002', 'Annual Support Contract', 50000.00, 'AED', 'negotiation', 80, '2024-05-15', 'Referral', 'Renewal', 'Commit', 'Finalize contract terms and pricing', NULL, NULL, NULL, NULL, '2024-06-01', '2025-05-31', '2025-05-01', 'comp_sample_1', 'account_acme_002', 'contact_acme_002', 'user_acme_manager', NOW(), NOW());

-- ==================== SAMPLE ACTIVITIES ====================

INSERT INTO `activities` (`id`, `type`, `subject`, `description`, `dueDate`, `status`, `priority`, `location`, `duration`, `callType`, `emailStatus`, `emailOpenedAt`, `emailClickedAt`, `emailRepliedAt`, `reminderDate`, `isAllDay`, `startTime`, `endTime`, `attendees`, `companyId`, `userId`, `leadId`, `contactId`, `accountId`, `dealId`, `createdAt`, `updatedAt`) VALUES
('act_acme_001', 'call', 'Follow up with Michael Smith', 'Call to discuss requirements and answer questions', DATE_ADD(NOW(), INTERVAL 2 DAY), 'pending', 'high', NULL, 30, 'Outbound', NULL, NULL, NULL, NULL, DATE_ADD(NOW(), INTERVAL 1 DAY), FALSE, DATE_ADD(NOW(), INTERVAL 2 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 2 DAY), INTERVAL 30 MINUTE), NULL, 'comp_sample_1', 'user_acme_manager', 'lead_acme_001', NULL, NULL, NULL, NOW(), NOW()),
('act_acme_002', 'meeting', 'Product Demo - Customer Co', 'Schedule product demonstration for key stakeholders', DATE_ADD(NOW(), INTERVAL 5 DAY), 'pending', 'medium', 'Customer Co Office', 60, NULL, NULL, NULL, NULL, NULL, DATE_ADD(NOW(), INTERVAL 4 DAY), FALSE, DATE_ADD(NOW(), INTERVAL 5 DAY), DATE_ADD(DATE_ADD(NOW(), INTERVAL 5 DAY), INTERVAL 60 MINUTE), '["user_acme_manager", "contact_acme_001"]', 'comp_sample_1', 'user_acme_manager', NULL, 'contact_acme_001', 'account_acme_001', 'deal_acme_001', NOW(), NOW());

-- ==================== SAMPLE STATUSES ====================

INSERT INTO `statuses` (`id`, `name`, `type`, `color`, `order`, `companyId`, `isActive`, `createdAt`, `updatedAt`) VALUES
('status_acme_lead_new', 'New', 'lead', '#3B82F6', 1, 'comp_sample_1', TRUE, NOW(), NOW()),
('status_acme_lead_contacted', 'Contacted', 'lead', '#10B981', 2, 'comp_sample_1', TRUE, NOW(), NOW()),
('status_acme_lead_qualified', 'Qualified', 'lead', '#F59E0B', 3, 'comp_sample_1', TRUE, NOW(), NOW()),
('status_acme_deal_prospecting', 'Prospecting', 'deal', '#3B82F6', 1, 'comp_sample_1', TRUE, NOW(), NOW()),
('status_acme_deal_proposal', 'Proposal', 'deal', '#10B981', 2, 'comp_sample_1', TRUE, NOW(), NOW());

-- ==================== SAMPLE ACTIVITY SOURCES ====================

INSERT INTO `activity_sources` (`id`, `name`, `description`, `companyId`, `isActive`, `createdAt`, `updatedAt`) VALUES
('source_acme_website', 'Website', 'Lead from company website', 'comp_sample_1', TRUE, NOW(), NOW()),
('source_acme_referral', 'Referral', 'Referral from existing customer', 'comp_sample_1', TRUE, NOW(), NOW()),
('source_acme_social', 'Social Media', 'Lead from social media', 'comp_sample_1', TRUE, NOW(), NOW());

-- Update company user counts (using WHERE with key column to satisfy safe update mode)
UPDATE `companies` c
SET `currentUserCount` = (
    SELECT COUNT(*) 
    FROM `users` u 
    WHERE u.`companyId` = c.`id`
)
WHERE c.`id` IN ('super_admin_company', 'comp_sample_1', 'comp_sample_2');

-- ==================== SAMPLE CURRENCIES ====================
-- Initialize default global currencies

INSERT INTO `currencies` (`id`, `code`, `name`, `symbol`, `country`, `countryCode`, `isActive`, `isDefault`, `companyId`, `isEnabled`, `displayOrder`, `createdAt`, `updatedAt`) VALUES
('curr_aed', 'AED', 'UAE Dirham', 'د.إ', 'United Arab Emirates', 'AE', TRUE, TRUE, NULL, TRUE, 1, NOW(), NOW()),
('curr_usd', 'USD', 'US Dollar', '$', 'United States', 'US', TRUE, FALSE, NULL, TRUE, 2, NOW(), NOW()),
('curr_eur', 'EUR', 'Euro', '€', 'European Union', 'EU', TRUE, FALSE, NULL, TRUE, 3, NOW(), NOW()),
('curr_gbp', 'GBP', 'British Pound', '£', 'United Kingdom', 'GB', TRUE, FALSE, NULL, TRUE, 4, NOW(), NOW()),
('curr_inr', 'INR', 'Indian Rupee', '₹', 'India', 'IN', TRUE, FALSE, NULL, TRUE, 5, NOW(), NOW()),
('curr_npr', 'NPR', 'Nepalese Rupee', '₨', 'Nepal', 'NP', TRUE, FALSE, NULL, TRUE, 6, NOW(), NOW()),
('curr_sar', 'SAR', 'Saudi Riyal', 'ر.س', 'Saudi Arabia', 'SA', TRUE, FALSE, NULL, TRUE, 7, NOW(), NOW()),
('curr_kwd', 'KWD', 'Kuwaiti Dinar', 'د.ك', 'Kuwait', 'KW', TRUE, FALSE, NULL, TRUE, 8, NOW(), NOW()),
('curr_bhd', 'BHD', 'Bahraini Dinar', '.د.ب', 'Bahrain', 'BH', TRUE, FALSE, NULL, TRUE, 9, NOW(), NOW()),
('curr_omr', 'OMR', 'Omani Rial', 'ر.ع.', 'Oman', 'OM', TRUE, FALSE, NULL, TRUE, 10, NOW(), NOW()),
('curr_qar', 'QAR', 'Qatari Riyal', 'ر.ق', 'Qatar', 'QA', TRUE, FALSE, NULL, TRUE, 11, NOW(), NOW()),
('curr_pkr', 'PKR', 'Pakistani Rupee', '₨', 'Pakistan', 'PK', TRUE, FALSE, NULL, TRUE, 12, NOW(), NOW()),
('curr_bdt', 'BDT', 'Bangladeshi Taka', '৳', 'Bangladesh', 'BD', TRUE, FALSE, NULL, TRUE, 13, NOW(), NOW()),
('curr_cny', 'CNY', 'Chinese Yuan', '¥', 'China', 'CN', TRUE, FALSE, NULL, TRUE, 14, NOW(), NOW()),
('curr_jpy', 'JPY', 'Japanese Yen', '¥', 'Japan', 'JP', TRUE, FALSE, NULL, TRUE, 15, NOW(), NOW()),
('curr_sgd', 'SGD', 'Singapore Dollar', 'S$', 'Singapore', 'SG', TRUE, FALSE, NULL, TRUE, 16, NOW(), NOW()),
('curr_myr', 'MYR', 'Malaysian Ringgit', 'RM', 'Malaysia', 'MY', TRUE, FALSE, NULL, TRUE, 17, NOW(), NOW()),
('curr_thb', 'THB', 'Thai Baht', '฿', 'Thailand', 'TH', TRUE, FALSE, NULL, TRUE, 18, NOW(), NOW()),
('curr_aud', 'AUD', 'Australian Dollar', 'A$', 'Australia', 'AU', TRUE, FALSE, NULL, TRUE, 19, NOW(), NOW()),
('curr_cad', 'CAD', 'Canadian Dollar', 'C$', 'Canada', 'CA', TRUE, FALSE, NULL, TRUE, 20, NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `symbol` = VALUES(`symbol`), `country` = VALUES(`country`), `countryCode` = VALUES(`countryCode`);

-- ==================== SAMPLE CURRENCY EXCHANGE RATES ====================
-- Comprehensive exchange rates for all currency pairs
-- Note: These are example rates. In production, fetch from external API
-- Rates are approximate and should be updated regularly

INSERT INTO `currency_exchange_rates` (`id`, `fromCurrency`, `toCurrency`, `rate`, `effectiveDate`, `source`, `companyId`, `isActive`, `createdAt`, `updatedAt`) VALUES
-- AED to all currencies
('rate_aed_usd', 'AED', 'USD', 0.2723, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_eur', 'AED', 'EUR', 0.2512, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_gbp', 'AED', 'GBP', 0.2145, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_inr', 'AED', 'INR', 22.65, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_npr', 'AED', 'NPR', 36.25, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_sar', 'AED', 'SAR', 1.02, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_kwd', 'AED', 'KWD', 0.0823, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_bhd', 'AED', 'BHD', 0.1026, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_omr', 'AED', 'OMR', 0.1046, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_qar', 'AED', 'QAR', 1.00, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_pkr', 'AED', 'PKR', 75.50, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_bdt', 'AED', 'BDT', 29.85, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_cny', 'AED', 'CNY', 1.97, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_jpy', 'AED', 'JPY', 40.25, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_sgd', 'AED', 'SGD', 0.3675, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_myr', 'AED', 'MYR', 1.28, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_thb', 'AED', 'THB', 9.85, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_aud', 'AED', 'AUD', 0.4125, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_cad', 'AED', 'CAD', 0.3675, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- All currencies to AED (reverse rates)
('rate_usd_aed', 'USD', 'AED', 3.673, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_eur_aed', 'EUR', 'AED', 3.981, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_gbp_aed', 'GBP', 'AED', 4.662, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_aed', 'INR', 'AED', 0.0441, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_npr_aed', 'NPR', 'AED', 0.0276, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sar_aed', 'SAR', 'AED', 0.9804, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_kwd_aed', 'KWD', 'AED', 12.15, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_bhd_aed', 'BHD', 'AED', 9.75, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_omr_aed', 'OMR', 'AED', 9.56, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_qar_aed', 'QAR', 'AED', 1.00, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_pkr_aed', 'PKR', 'AED', 0.0132, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_bdt_aed', 'BDT', 'AED', 0.0335, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cny_aed', 'CNY', 'AED', 0.5076, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_jpy_aed', 'JPY', 'AED', 0.0248, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sgd_aed', 'SGD', 'AED', 2.721, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_myr_aed', 'MYR', 'AED', 0.7813, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_thb_aed', 'THB', 'AED', 0.1015, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aud_aed', 'AUD', 'AED', 2.424, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cad_aed', 'CAD', 'AED', 2.721, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- USD to major currencies
('rate_usd_eur', 'USD', 'EUR', 0.9225, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_gbp', 'USD', 'GBP', 0.7875, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_inr', 'USD', 'INR', 83.15, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_sar', 'USD', 'SAR', 3.75, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_cny', 'USD', 'CNY', 7.25, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_jpy', 'USD', 'JPY', 147.85, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_sgd', 'USD', 'SGD', 1.35, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_aud', 'USD', 'AUD', 1.515, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_cad', 'USD', 'CAD', 1.35, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- EUR to major currencies
('rate_eur_usd', 'EUR', 'USD', 1.084, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_eur_gbp', 'EUR', 'GBP', 0.8535, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_eur_inr', 'EUR', 'INR', 90.15, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_eur_sar', 'EUR', 'SAR', 4.065, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_eur_cny', 'EUR', 'CNY', 7.86, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_eur_jpy', 'EUR', 'JPY', 160.25, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- GBP to major currencies
('rate_gbp_usd', 'GBP', 'USD', 1.27, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_gbp_eur', 'GBP', 'EUR', 1.1715, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_gbp_inr', 'GBP', 'INR', 105.65, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_gbp_sar', 'GBP', 'SAR', 4.7625, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_gbp_cny', 'GBP', 'CNY', 9.20, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_gbp_jpy', 'GBP', 'JPY', 187.75, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- INR to major currencies
('rate_inr_usd', 'INR', 'USD', 0.0120, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_eur', 'INR', 'EUR', 0.0111, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_gbp', 'INR', 'GBP', 0.0095, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_sar', 'INR', 'SAR', 0.0451, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_pkr', 'INR', 'PKR', 3.33, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_bdt', 'INR', 'BDT', 1.32, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_npr', 'INR', 'NPR', 1.60, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- SAR to GCC currencies
('rate_sar_usd', 'SAR', 'USD', 0.2667, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sar_kwd', 'SAR', 'KWD', 0.0806, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sar_bhd', 'SAR', 'BHD', 0.1006, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sar_omr', 'SAR', 'OMR', 0.1026, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sar_qar', 'SAR', 'QAR', 0.9804, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- PKR to regional currencies
('rate_pkr_usd', 'PKR', 'USD', 0.0036, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_pkr_inr', 'PKR', 'INR', 0.30, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_pkr_bdt', 'PKR', 'BDT', 0.395, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- BDT to regional currencies
('rate_bdt_usd', 'BDT', 'USD', 0.0091, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_bdt_inr', 'BDT', 'INR', 0.7576, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_bdt_pkr', 'BDT', 'PKR', 2.53, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- NPR to regional currencies
('rate_npr_usd', 'NPR', 'USD', 0.0075, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_npr_inr', 'NPR', 'INR', 0.625, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- CNY to major currencies
('rate_cny_usd', 'CNY', 'USD', 0.1379, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cny_eur', 'CNY', 'EUR', 0.1272, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cny_gbp', 'CNY', 'GBP', 0.1087, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cny_jpy', 'CNY', 'JPY', 20.39, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- JPY to major currencies
('rate_jpy_usd', 'JPY', 'USD', 0.0068, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_jpy_eur', 'JPY', 'EUR', 0.0062, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_jpy_gbp', 'JPY', 'GBP', 0.0053, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_jpy_cny', 'JPY', 'CNY', 0.0491, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- SGD to major currencies
('rate_sgd_usd', 'SGD', 'USD', 0.7407, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sgd_eur', 'SGD', 'EUR', 0.6833, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sgd_gbp', 'SGD', 'GBP', 0.5833, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sgd_myr', 'SGD', 'MYR', 3.48, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_sgd_thb', 'SGD', 'THB', 26.80, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- MYR to regional currencies
('rate_myr_usd', 'MYR', 'USD', 0.2128, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_myr_sgd', 'MYR', 'SGD', 0.2874, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_myr_thb', 'MYR', 'THB', 7.70, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- THB to regional currencies
('rate_thb_usd', 'THB', 'USD', 0.0276, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_thb_sgd', 'THB', 'SGD', 0.0373, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_thb_myr', 'THB', 'MYR', 0.1299, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- AUD to major currencies
('rate_aud_usd', 'AUD', 'USD', 0.6601, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aud_eur', 'AUD', 'EUR', 0.6088, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aud_gbp', 'AUD', 'GBP', 0.5198, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aud_cad', 'AUD', 'CAD', 0.8911, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- CAD to major currencies
('rate_cad_usd', 'CAD', 'USD', 0.7407, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cad_eur', 'CAD', 'EUR', 0.6833, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cad_gbp', 'CAD', 'GBP', 0.5833, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_cad_aud', 'CAD', 'AUD', 1.1222, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),

-- GCC currencies cross-rates
('rate_kwd_usd', 'KWD', 'USD', 3.25, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_kwd_eur', 'KWD', 'EUR', 3.00, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_bhd_usd', 'BHD', 'USD', 2.65, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_bhd_eur', 'BHD', 'EUR', 2.445, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_omr_usd', 'OMR', 'USD', 2.60, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_omr_eur', 'OMR', 'EUR', 2.40, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_qar_usd', 'QAR', 'USD', 0.2747, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_qar_eur', 'QAR', 'EUR', 0.2534, NOW(), 'manual', NULL, TRUE, NOW(), NOW())
ON DUPLICATE KEY UPDATE `rate` = VALUES(`rate`), `updatedAt` = NOW();

-- ==================== SAMPLE PAYROLL CONFIGURATIONS ====================
-- Country-specific payroll configurations

INSERT INTO `payroll_configurations` (`id`, `countryCode`, `countryName`, `companyId`, `taxRate`, `socialSecurityRate`, `insuranceRate`, `standardHousingAllowance`, `standardTransportAllowance`, `standardMedicalAllowance`, `standardWorkingHours`, `overtimeMultiplier`, `isActive`, `createdAt`, `updatedAt`) VALUES
('payroll_config_ae', 'AE', 'United Arab Emirates', NULL, 0.00, 0.00, 0.00, 2000.00, 500.00, 300.00, 40, 1.5, TRUE, NOW(), NOW()),
('payroll_config_us', 'US', 'United States', NULL, 22.00, 6.20, 1.45, 0.00, 0.00, 0.00, 40, 1.5, TRUE, NOW(), NOW()),
('payroll_config_in', 'IN', 'India', NULL, 30.00, 12.00, 0.00, 0.00, 0.00, 0.00, 48, 2.0, TRUE, NOW(), NOW()),
('payroll_config_np', 'NP', 'Nepal', NULL, 25.00, 10.00, 0.00, 0.00, 0.00, 0.00, 48, 2.0, TRUE, NOW(), NOW()),
('payroll_config_sa', 'SA', 'Saudi Arabia', NULL, 0.00, 0.00, 0.00, 1500.00, 400.00, 250.00, 40, 1.5, TRUE, NOW(), NOW())
ON DUPLICATE KEY UPDATE `countryName` = VALUES(`countryName`), `taxRate` = VALUES(`taxRate`), `updatedAt` = NOW();

-- ==================== SAMPLE PAYROLL TEMPLATES ====================

INSERT INTO `payroll_templates` (`id`, `name`, `description`, `countryCode`, `companyId`, `structure`, `isDefault`, `isActive`, `createdAt`, `updatedAt`) VALUES
('template_ae_standard', 'UAE Standard Payroll', 'Standard payroll template for UAE companies', 'AE', NULL, 
 JSON_OBJECT(
   'basicSalary', 5000,
   'housingAllowance', 2000,
   'transportAllowance', 500,
   'medicalAllowance', 300,
   'overtimeMultiplier', 1.5
 ), TRUE, TRUE, NOW(), NOW()),
('template_us_standard', 'US Standard Payroll', 'Standard payroll template for US companies', 'US', NULL,
 JSON_OBJECT(
   'basicSalary', 5000,
   'taxRate', 22,
   'socialSecurityRate', 6.2,
   'insuranceRate', 1.45,
   'overtimeMultiplier', 1.5
 ), FALSE, TRUE, NOW(), NOW()),
('template_in_standard', 'India Standard Payroll', 'Standard payroll template for Indian companies', 'IN', NULL,
 JSON_OBJECT(
   'basicSalary', 50000,
   'taxRate', 30,
   'socialSecurityRate', 12,
   'overtimeMultiplier', 2.0
 ), FALSE, TRUE, NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`), `updatedAt` = NOW();

-- ==================== SAMPLE LEAVE CONFIGURATIONS ====================
-- Leave configuration for each company with default values

INSERT INTO `leave_configurations` (`id`, `companyId`, `annualLeaveAccrualRate`, `annualLeaveMaxBalance`, `medicalCertLimit`, `medicalNonCertLimit`, `compOffEnabled`, `compOffValidityDays`, `createdAt`, `updatedAt`) VALUES
('leave_config_acme', 'comp_sample_1', 2.5, 30.0, 10, 5, TRUE, 90, NOW(), NOW()),
('leave_config_techstart', 'comp_sample_2', 2.5, NULL, 10, 5, TRUE, NULL, NOW(), NOW())
ON DUPLICATE KEY UPDATE 
  `annualLeaveAccrualRate` = VALUES(`annualLeaveAccrualRate`),
  `medicalCertLimit` = VALUES(`medicalCertLimit`),
  `medicalNonCertLimit` = VALUES(`medicalNonCertLimit`),
  `compOffEnabled` = VALUES(`compOffEnabled`),
  `updatedAt` = NOW();

-- ==================== SAMPLE CUSTOM LEAVE TYPES ====================
-- Custom leave types for each company

INSERT INTO `leave_types` (`id`, `companyId`, `name`, `code`, `description`, `limit`, `limitPeriod`, `requiresApproval`, `isActive`, `order`, `createdAt`, `updatedAt`) VALUES
-- Acme Corporation custom leave types
('leave_type_acme_sick', 'comp_sample_1', 'Sick Leave', 'sick_leave', 'Sick leave for employees', 12, 'year', TRUE, TRUE, 5, NOW(), NOW()),
('leave_type_acme_casual', 'comp_sample_1', 'Casual Leave', 'casual_leave', 'Casual leave for personal matters', 10, 'year', TRUE, TRUE, 6, NOW(), NOW()),
('leave_type_acme_maternity', 'comp_sample_1', 'Maternity Leave', 'maternity_leave', 'Maternity leave for expecting mothers', 90, 'lifetime', TRUE, TRUE, 7, NOW(), NOW()),
('leave_type_acme_paternity', 'comp_sample_1', 'Paternity Leave', 'paternity_leave', 'Paternity leave for new fathers', 7, 'lifetime', TRUE, TRUE, 8, NOW(), NOW()),
-- TechStart Inc custom leave types
('leave_type_techstart_sick', 'comp_sample_2', 'Sick Leave', 'sick_leave', 'Sick leave for employees', 10, 'year', TRUE, TRUE, 5, NOW(), NOW()),
('leave_type_techstart_personal', 'comp_sample_2', 'Personal Leave', 'personal_leave', 'Personal leave for various needs', NULL, 'year', TRUE, TRUE, 6, NOW(), NOW())
ON DUPLICATE KEY UPDATE 
  `name` = VALUES(`name`),
  `description` = VALUES(`description`),
  `limit` = VALUES(`limit`),
  `limitPeriod` = VALUES(`limitPeriod`),
  `updatedAt` = NOW();

-- ==================== SAMPLE LEAVE REQUESTS ====================
-- Sample leave requests with new leave types

INSERT INTO `leave_requests` (`id`, `type`, `startDate`, `endDate`, `days`, `reason`, `status`, `approvedBy`, `approvedAt`, `employeeId`, `companyId`, `createdAt`, `updatedAt`) VALUES
('leave_acme_001', 'annual', DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), 3, 'Family vacation', 'approved', 'user_acme_admin', DATE_SUB(NOW(), INTERVAL 4 DAY), 'emp_acme_001', 'comp_sample_1', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
('leave_acme_002', 'medical_cert', DATE_ADD(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 4 DAY), 3, 'Medical appointment with certificate', 'pending', NULL, NULL, 'emp_acme_001', 'comp_sample_1', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
('leave_acme_003', 'medical_non_cert', DATE_ADD(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 10 DAY), 1, 'Sick day', 'pending', NULL, NULL, 'emp_acme_002', 'comp_sample_1', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
('leave_techstart_001', 'annual', DATE_ADD(CURDATE(), INTERVAL 7 DAY), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 8, 'Annual leave', 'pending', NULL, NULL, 'emp_techstart_001', 'comp_sample_2', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
('leave_acme_004', 'comp_off', DATE_ADD(CURDATE(), INTERVAL 20 DAY), DATE_ADD(CURDATE(), INTERVAL 20 DAY), 1, 'Compensatory off for weekend work', 'pending', NULL, NULL, 'emp_acme_001', 'comp_sample_1', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY))
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`), `updatedAt` = NOW();

-- ==================== SAMPLE TAGS ====================

INSERT INTO `tags` (`id`, `name`, `color`, `companyId`, `createdAt`, `updatedAt`) VALUES
('tag_acme_hot', 'Hot Lead', '#EF4444', 'comp_sample_1', NOW(), NOW()),
('tag_acme_vip', 'VIP Customer', '#F59E0B', 'comp_sample_1', NOW(), NOW()),
('tag_acme_partner', 'Partner', '#10B981', 'comp_sample_1', NOW(), NOW()),
('tag_acme_enterprise', 'Enterprise', '#3B82F6', 'comp_sample_1', NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `color` = VALUES(`color`), `updatedAt` = NOW();

-- ==================== SAMPLE TAG ASSIGNMENTS ====================

INSERT INTO `lead_tags` (`id`, `leadId`, `tagId`, `createdAt`) VALUES
('lead_tag_001', 'lead_acme_001', 'tag_acme_hot', NOW()),
('lead_tag_002', 'lead_acme_001', 'tag_acme_enterprise', NOW()),
('lead_tag_003', 'lead_acme_002', 'tag_acme_hot', NOW())
ON DUPLICATE KEY UPDATE `createdAt` = VALUES(`createdAt`);

INSERT INTO `contact_tags` (`id`, `contactId`, `tagId`, `createdAt`) VALUES
('contact_tag_001', 'contact_acme_001', 'tag_acme_vip', NOW()),
('contact_tag_002', 'contact_acme_002', 'tag_acme_partner', NOW())
ON DUPLICATE KEY UPDATE `createdAt` = VALUES(`createdAt`);

INSERT INTO `account_tags` (`id`, `accountId`, `tagId`, `createdAt`) VALUES
('account_tag_001', 'account_acme_001', 'tag_acme_vip', NOW()),
('account_tag_002', 'account_acme_001', 'tag_acme_enterprise', NOW()),
('account_tag_003', 'account_acme_002', 'tag_acme_partner', NOW())
ON DUPLICATE KEY UPDATE `createdAt` = VALUES(`createdAt`);

INSERT INTO `deal_tags` (`id`, `dealId`, `tagId`, `createdAt`) VALUES
('deal_tag_001', 'deal_acme_001', 'tag_acme_enterprise', NOW()),
('deal_tag_002', 'deal_acme_002', 'tag_acme_partner', NOW())
ON DUPLICATE KEY UPDATE `createdAt` = VALUES(`createdAt`);

-- ==================== SAMPLE NOTES ====================

INSERT INTO `notes` (`id`, `content`, `entityType`, `entityId`, `isPrivate`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('note_lead_001', 'Initial conversation went well. Lead is very interested in our enterprise solution. Budget approved for Q2 2024.', 'lead', 'lead_acme_001', FALSE, 'comp_sample_1', 'user_acme_manager', NOW(), NOW()),
('note_contact_001', 'Robert is the key decision maker. Very responsive to emails. Prefers phone calls for important discussions.', 'contact', 'contact_acme_001', FALSE, 'comp_sample_1', 'user_acme_manager', NOW(), NOW()),
('note_deal_001', 'Deal is progressing well. Waiting for final approval from their board. Expected decision by end of June.', 'deal', 'deal_acme_001', FALSE, 'comp_sample_1', 'user_acme_manager', NOW(), NOW())
ON DUPLICATE KEY UPDATE `content` = VALUES(`content`), `updatedAt` = NOW();

-- ==================== SAMPLE EMAIL TEMPLATES ====================

INSERT INTO `email_templates` (`id`, `name`, `subject`, `body`, `type`, `isActive`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('template_welcome', 'Welcome Email', 'Welcome to {{companyName}}!', 'Dear {{firstName}},\n\nThank you for your interest in our services. We are excited to work with you.\n\nBest regards,\n{{senderName}}', 'welcome', TRUE, 'comp_sample_1', 'user_acme_admin', NOW(), NOW()),
('template_followup', 'Follow-up Email', 'Following up on our conversation', 'Dear {{firstName}},\n\nI wanted to follow up on our recent conversation about {{topic}}.\n\nPlease let me know if you have any questions.\n\nBest regards,\n{{senderName}}', 'follow-up', TRUE, 'comp_sample_1', 'user_acme_admin', NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `subject` = VALUES(`subject`), `body` = VALUES(`body`), `updatedAt` = NOW();

-- ==================== SAMPLE PRODUCTS ====================

INSERT INTO `products` (`id`, `name`, `description`, `sku`, `price`, `currency`, `cost`, `category`, `isActive`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('prod_acme_001', 'Enterprise CRM License', 'Full-featured CRM solution for enterprise customers', 'CRM-ENT-001', 50000.00, 'AED', 30000.00, 'Software', TRUE, 'comp_sample_1', 'user_acme_admin', NOW(), NOW()),
('prod_acme_002', 'Annual Support Package', '12 months of premium support and maintenance', 'SUP-ANN-001', 15000.00, 'AED', 5000.00, 'Services', TRUE, 'comp_sample_1', 'user_acme_admin', NOW(), NOW()),
('prod_acme_003', 'Custom Integration', 'Custom integration services', 'INT-CUS-001', 25000.00, 'AED', 12000.00, 'Services', TRUE, 'comp_sample_1', 'user_acme_admin', NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `price` = VALUES(`price`), `updatedAt` = NOW();

-- ==================== SAMPLE DEAL PRODUCTS ====================

INSERT INTO `deal_products` (`id`, `dealId`, `productId`, `quantity`, `unitPrice`, `discount`, `totalPrice`, `description`, `createdAt`, `updatedAt`) VALUES
('deal_prod_001', 'deal_acme_001', 'prod_acme_001', 1, 50000.00, 0.00, 50000.00, 'Enterprise CRM License', NOW(), NOW()),
('deal_prod_002', 'deal_acme_001', 'prod_acme_002', 1, 15000.00, 10.00, 13500.00, 'Annual Support Package with 10% discount', NOW(), NOW()),
('deal_prod_003', 'deal_acme_002', 'prod_acme_002', 1, 15000.00, 0.00, 15000.00, 'Annual Support Package', NOW(), NOW())
ON DUPLICATE KEY UPDATE `totalPrice` = VALUES(`totalPrice`), `updatedAt` = NOW();

-- ==================== SAMPLE NOTIFICATIONS ====================
-- Sample notifications created by super admin

INSERT INTO `notifications` (`id`, `title`, `message`, `type`, `category`, `priority`, `isActive`, `isGlobal`, `startDate`, `endDate`, `targetCompanyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('notif_001', 'System Maintenance Scheduled', 'We will be performing scheduled maintenance on the backend systems on Saturday, June 15th from 2:00 AM to 4:00 AM UTC. The system will be unavailable during this time. We apologize for any inconvenience.', 'maintenance', 'backend_maintenance', 'high', TRUE, TRUE, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_ADD(NOW(), INTERVAL 7 DAY), NULL, 'super_admin_user', NOW(), NOW()),
('notif_002', 'Frontend Update Available', 'A new version of the frontend application is now available. Please refresh your browser to get the latest features and improvements.', 'info', 'frontend_maintenance', 'normal', TRUE, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), NULL, 'super_admin_user', NOW(), NOW()),
('notif_003', 'New Feature: Auto Payroll Scheduling', 'You can now schedule payrolls to be processed automatically at a specific date and time. Check out the payroll form to schedule your next payroll!', 'success', 'system_update', 'normal', TRUE, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), NULL, 'super_admin_user', NOW(), NOW()),
('notif_004', 'Company-Specific Announcement', 'This is a company-specific notification for Acme Corporation. Only users from this company will see this message.', 'info', 'general', 'normal', TRUE, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 'comp_sample_1', 'super_admin_user', NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `message` = VALUES(`message`), `updatedAt` = NOW();

-- ==================== SAMPLE DASHBOARD TEMPLATES ====================
-- Dashboard templates created by super admin (isTemplate = true, companyId = NULL)
-- Company admins can select these templates to create their dashboards

INSERT INTO `dashboards` (`id`, `name`, `description`, `companyId`, `isDefault`, `isTemplate`, `layout`, `createdAt`, `updatedAt`) VALUES
('dashboard_template_crm', 'CRM Executive Dashboard', 'Comprehensive CRM dashboard with leads, deals, contacts, and revenue metrics. Perfect for sales teams and managers.', NULL, FALSE, TRUE, 
 JSON_OBJECT(
   'gridColumns', 3,
   'gridRows', 4,
   'gap', 16
 ), NOW(), NOW()),
('dashboard_template_hrms', 'HRMS Overview Dashboard', 'Complete HRMS dashboard showing employees, attendance, leave requests, and payroll overview. Ideal for HR managers.', NULL, FALSE, TRUE,
 JSON_OBJECT(
   'gridColumns', 3,
   'gridRows', 4,
   'gap', 16
 ), NOW(), NOW()),
('dashboard_template_executive', 'Executive Summary Dashboard', 'High-level executive dashboard with key business metrics, revenue, and performance indicators.', NULL, FALSE, TRUE,
 JSON_OBJECT(
   'gridColumns', 4,
   'gridRows', 3,
   'gap', 16
 ), NOW(), NOW()),
('dashboard_template_sales', 'Sales Performance Dashboard', 'Sales-focused dashboard with pipeline metrics, conversion rates, and team performance tracking.', NULL, FALSE, TRUE,
 JSON_OBJECT(
   'gridColumns', 3,
   'gridRows', 4,
   'gap', 16
 ), NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`), `updatedAt` = NOW();

-- ==================== SAMPLE DASHBOARD WIDGETS FOR TEMPLATES ====================

-- CRM Executive Dashboard Template Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_template_crm_001', 'dashboard_template_crm', NULL, 'metric', 'Total Leads', 
 JSON_OBJECT('value', '0', 'description', 'Active leads in pipeline', 'color', '#3B82F6', 'dataSource', 'leads'), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_crm_002', 'dashboard_template_crm', NULL, 'metric', 'Active Deals', 
 JSON_OBJECT('value', '0', 'description', 'Deals in progress', 'color', '#10B981', 'dataSource', 'deals', 'filterActive', true), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_crm_003', 'dashboard_template_crm', NULL, 'metric', 'Total Revenue', 
 JSON_OBJECT('value', '0', 'description', 'Revenue from closed deals', 'color', '#F59E0B', 'dataSource', 'revenue'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_crm_004', 'dashboard_template_crm', NULL, 'kpi', 'Conversion Rate', 
 JSON_OBJECT('value', '0', 'change', 0, 'description', 'Lead to deal conversion', 'dataSource', 'leads'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_crm_005', 'dashboard_template_crm', NULL, 'chart', 'Deal Pipeline', 
 JSON_OBJECT('chartType', 'bar', 'dataSource', 'deals', 'description', 'Deals by stage'), 
 JSON_OBJECT('x', 1, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_template_crm_006', 'dashboard_template_crm', NULL, 'list', 'Recent Leads', 
 JSON_OBJECT('items', JSON_ARRAY('Follow up with lead', 'Schedule demo', 'Send proposal'), 'maxItems', 5, 'dataSource', 'leads'), 
 JSON_OBJECT('x', 0, 'y', 2, 'w', 1, 'h', 2), 
 JSON_OBJECT('width', 1, 'height', 2), NOW(), NOW()),
('widget_template_crm_007', 'dashboard_template_crm', NULL, 'activity', 'Activity Feed', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'New lead added', 'time', '2 hours ago'),
   JSON_OBJECT('title', 'Deal updated', 'time', '5 hours ago')
 ), 'dataSource', 'deals'), 
 JSON_OBJECT('x', 0, 'y', 3, 'w', 3, 'h', 1), 
 JSON_OBJECT('width', 3, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- HRMS Overview Dashboard Template Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_template_hrms_001', 'dashboard_template_hrms', NULL, 'metric', 'Total Employees', 
 JSON_OBJECT('value', '0', 'description', 'Active employees', 'color', '#8B5CF6', 'dataSource', 'employees'), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_hrms_002', 'dashboard_template_hrms', NULL, 'metric', 'Attendance Today', 
 JSON_OBJECT('value', '0', 'description', 'Employees present today', 'color', '#10B981', 'dataSource', 'attendances'), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_hrms_003', 'dashboard_template_hrms', NULL, 'metric', 'Pending Leave Requests', 
 JSON_OBJECT('value', '0', 'description', 'Leave requests awaiting approval', 'color', '#F59E0B', 'dataSource', 'leave_requests', 'filterStatus', 'pending'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_hrms_004', 'dashboard_template_hrms', NULL, 'kpi', 'Attendance Rate', 
 JSON_OBJECT('value', '0', 'change', 0, 'description', 'Monthly attendance percentage', 'dataSource', 'attendances'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_hrms_005', 'dashboard_template_hrms', NULL, 'chart', 'Department Distribution', 
 JSON_OBJECT('chartType', 'pie', 'dataSource', 'departments', 'description', 'Employees by department'), 
 JSON_OBJECT('x', 1, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_template_hrms_006', 'dashboard_template_hrms', NULL, 'table', 'Recent Payrolls', 
 JSON_OBJECT('columns', JSON_ARRAY('employee', 'month', 'year', 'amount', 'currency', 'status'), 'dataSource', 'payrolls', 'maxRows', 5), 
 JSON_OBJECT('x', 0, 'y', 2, 'w', 1, 'h', 2), 
 JSON_OBJECT('width', 1, 'height', 2), NOW(), NOW()),
('widget_template_hrms_007', 'dashboard_template_hrms', NULL, 'activity', 'HR Activity Feed', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'New employee onboarded', 'time', '1 day ago'),
   JSON_OBJECT('title', 'Leave request approved', 'time', '2 days ago')
 ), 'dataSource', 'hr_activities', 'maxItems', 10), 
 JSON_OBJECT('x', 0, 'y', 3, 'w', 3, 'h', 1), 
 JSON_OBJECT('width', 3, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- Executive Summary Dashboard Template Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_template_exec_001', 'dashboard_template_executive', NULL, 'kpi', 'Total Revenue', 
 JSON_OBJECT('value', '0', 'change', 0, 'description', 'Monthly revenue', 'dataSource', 'revenue'), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_exec_002', 'dashboard_template_executive', NULL, 'kpi', 'Active Customers', 
 JSON_OBJECT('value', '0', 'change', 0, 'description', 'Total active accounts', 'dataSource', 'accounts'), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_exec_003', 'dashboard_template_executive', NULL, 'kpi', 'Employee Count', 
 JSON_OBJECT('value', '0', 'change', 0, 'description', 'Total active employees', 'dataSource', 'employees'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_exec_004', 'dashboard_template_executive', NULL, 'kpi', 'Growth Rate', 
 JSON_OBJECT('value', '0', 'change', 0, 'description', 'Monthly growth percentage', 'dataSource', 'deals'), 
 JSON_OBJECT('x', 3, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_exec_005', 'dashboard_template_executive', NULL, 'chart', 'Revenue Trend', 
 JSON_OBJECT('chartType', 'line', 'dataSource', 'revenue', 'description', 'Revenue over time'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_template_exec_006', 'dashboard_template_executive', NULL, 'chart', 'Sales Pipeline', 
 JSON_OBJECT('chartType', 'bar', 'dataSource', 'deals', 'description', 'Deals by stage'), 
 JSON_OBJECT('x', 2, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_template_exec_007', 'dashboard_template_executive', NULL, 'activity', 'Recent Updates', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'New deal closed', 'time', '3 hours ago'),
   JSON_OBJECT('title', 'Major client signed', 'time', '1 day ago'),
   JSON_OBJECT('title', 'Team milestone achieved', 'time', '2 days ago')
 )), 
 JSON_OBJECT('x', 0, 'y', 2, 'w', 4, 'h', 1), 
 JSON_OBJECT('width', 4, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- Sales Performance Dashboard Template Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_template_sales_001', 'dashboard_template_sales', NULL, 'metric', 'Pipeline Value', 
 JSON_OBJECT('value', '0', 'description', 'Total value of active deals', 'color', '#3B82F6', 'dataSource', 'deals', 'filterActive', true), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_sales_002', 'dashboard_template_sales', NULL, 'metric', 'Won Deals', 
 JSON_OBJECT('value', '0', 'description', 'Deals closed this month', 'color', '#10B981', 'dataSource', 'deals', 'filterStage', 'closed-won'), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_sales_003', 'dashboard_template_sales', NULL, 'metric', 'Average Deal Size', 
 JSON_OBJECT('value', '0', 'description', 'Average value per deal', 'color', '#F59E0B', 'dataSource', 'deals'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_sales_004', 'dashboard_template_sales', NULL, 'kpi', 'Win Rate', 
 JSON_OBJECT('value', '0', 'change', 0, 'description', 'Deal conversion rate', 'dataSource', 'leads'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_template_sales_005', 'dashboard_template_sales', NULL, 'chart', 'Sales Funnel', 
 JSON_OBJECT('chartType', 'area', 'dataSource', 'leads', 'description', 'Lead to deal conversion'), 
 JSON_OBJECT('x', 1, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_template_sales_006', 'dashboard_template_sales', NULL, 'table', 'Top Deals', 
 JSON_OBJECT('columns', JSON_ARRAY('title', 'value', 'stage', 'expectedCloseDate'), 'dataSource', 'deals', 'maxRows', 5), 
 JSON_OBJECT('x', 0, 'y', 2, 'w', 1, 'h', 2), 
 JSON_OBJECT('width', 1, 'height', 2), NOW(), NOW()),
('widget_template_sales_007', 'dashboard_template_sales', NULL, 'activity', 'Sales Activity', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'New lead qualified', 'time', '1 hour ago'),
   JSON_OBJECT('title', 'Proposal sent', 'time', '4 hours ago'),
   JSON_OBJECT('title', 'Deal moved to negotiation', 'time', '1 day ago')
 ), 'dataSource', 'deals'), 
 JSON_OBJECT('x', 0, 'y', 3, 'w', 3, 'h', 1), 
 JSON_OBJECT('width', 3, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- ==================== SAMPLE COMPANY DASHBOARDS ====================
-- Company dashboards created by company admins (isTemplate = false, companyId set)
-- These can be created from templates or custom-built

-- Acme Corporation Dashboards
INSERT INTO `dashboards` (`id`, `name`, `description`, `companyId`, `isDefault`, `isTemplate`, `layout`, `createdAt`, `updatedAt`) VALUES
('dashboard_acme_crm', 'CRM Dashboard', 'Acme Corporation CRM dashboard with sales metrics and pipeline overview', 'comp_sample_1', TRUE, FALSE,
 JSON_OBJECT(
   'gridColumns', 3,
   'gridRows', 4,
   'gap', 16
 ), NOW(), NOW()),
('dashboard_acme_hrms', 'HRMS Dashboard', 'Acme Corporation HRMS dashboard for employee and attendance management', 'comp_sample_1', FALSE, FALSE,
 JSON_OBJECT(
   'gridColumns', 3,
   'gridRows', 4,
   'gap', 16
 ), NOW(), NOW()),
('dashboard_acme_executive', 'Executive Dashboard', 'Acme Corporation executive summary dashboard', 'comp_sample_1', FALSE, FALSE,
 JSON_OBJECT(
   'gridColumns', 4,
   'gridRows', 3,
   'gap', 16
 ), NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`), `updatedAt` = NOW();

-- TechStart Inc Dashboards
INSERT INTO `dashboards` (`id`, `name`, `description`, `companyId`, `isDefault`, `isTemplate`, `layout`, `createdAt`, `updatedAt`) VALUES
('dashboard_techstart_main', 'Main Dashboard', 'TechStart Inc main business dashboard', 'comp_sample_2', TRUE, FALSE,
 JSON_OBJECT(
   'gridColumns', 3,
   'gridRows', 4,
   'gap', 16
 ), NOW(), NOW())
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`), `updatedAt` = NOW();

-- ==================== SAMPLE DASHBOARD WIDGETS FOR COMPANY DASHBOARDS ====================

-- Acme Corporation CRM Dashboard Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_acme_crm_001', 'dashboard_acme_crm', NULL, 'metric', 'Total Leads', 
 JSON_OBJECT('value', '2', 'description', 'Active leads in pipeline', 'color', '#3B82F6'), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_crm_002', 'dashboard_acme_crm', NULL, 'metric', 'Active Deals', 
 JSON_OBJECT('value', '2', 'description', 'Deals in progress', 'color', '#10B981'), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_crm_003', 'dashboard_acme_crm', NULL, 'metric', 'Total Accounts', 
 JSON_OBJECT('value', '2', 'description', 'Total customer accounts', 'color', '#8B5CF6'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_crm_004', 'dashboard_acme_crm', NULL, 'kpi', 'Pipeline Value', 
 JSON_OBJECT('value', '150000', 'change', 15, 'description', 'Total pipeline value in AED'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_crm_005', 'dashboard_acme_crm', NULL, 'chart', 'Deal Stages', 
 JSON_OBJECT('chartType', 'bar', 'dataSource', 'deals', 'description', 'Deals by stage'), 
 JSON_OBJECT('x', 1, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_acme_crm_006', 'dashboard_acme_crm', NULL, 'list', 'Recent Leads', 
 JSON_OBJECT('items', JSON_ARRAY('Michael Smith - Prospect Corp', 'Sarah Davis - Client Inc'), 'maxItems', 5), 
 JSON_OBJECT('x', 0, 'y', 2, 'w', 1, 'h', 2), 
 JSON_OBJECT('width', 1, 'height', 2), NOW(), NOW()),
('widget_acme_crm_007', 'dashboard_acme_crm', NULL, 'activity', 'CRM Activity Feed', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'New lead added: Michael Smith', 'time', '2 days ago'),
   JSON_OBJECT('title', 'Deal updated: Enterprise Software License', 'time', '1 day ago'),
   JSON_OBJECT('title', 'Follow-up scheduled for Sarah Davis', 'time', '3 hours ago')
 )), 
 JSON_OBJECT('x', 0, 'y', 3, 'w', 3, 'h', 1), 
 JSON_OBJECT('width', 3, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- Acme Corporation HRMS Dashboard Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_acme_hrms_001', 'dashboard_acme_hrms', NULL, 'metric', 'Total Employees', 
 JSON_OBJECT('value', '2', 'description', 'Active employees', 'color', '#8B5CF6'), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_hrms_002', 'dashboard_acme_hrms', NULL, 'metric', 'Attendance Today', 
 JSON_OBJECT('value', '2', 'description', 'Employees present today', 'color', '#10B981'), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_hrms_003', 'dashboard_acme_hrms', NULL, 'metric', 'Pending Leaves', 
 JSON_OBJECT('value', '3', 'description', 'Leave requests pending approval', 'color', '#F59E0B'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_hrms_004', 'dashboard_acme_hrms', NULL, 'kpi', 'Attendance Rate', 
 JSON_OBJECT('value', '95', 'change', 2, 'description', 'Monthly attendance percentage'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_hrms_005', 'dashboard_acme_hrms', NULL, 'chart', 'Department Overview', 
 JSON_OBJECT('chartType', 'pie', 'dataSource', 'departments', 'description', 'Employees by department'), 
 JSON_OBJECT('x', 1, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_acme_hrms_006', 'dashboard_acme_hrms', NULL, 'table', 'Recent Leave Requests', 
 JSON_OBJECT('columns', JSON_ARRAY('Employee', 'Type', 'Days', 'Status'), 'dataSource', 'leave_requests', 'maxRows', 5), 
 JSON_OBJECT('x', 0, 'y', 2, 'w', 1, 'h', 2), 
 JSON_OBJECT('width', 1, 'height', 2), NOW(), NOW()),
('widget_acme_hrms_007', 'dashboard_acme_hrms', NULL, 'activity', 'HR Activity Feed', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'Leave request approved for Alice Johnson', 'time', '4 days ago'),
   JSON_OBJECT('title', 'New leave request submitted', 'time', '1 day ago'),
   JSON_OBJECT('title', 'Attendance marked for all employees', 'time', '2 hours ago')
 )), 
 JSON_OBJECT('x', 0, 'y', 3, 'w', 3, 'h', 1), 
 JSON_OBJECT('width', 3, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- Acme Corporation Executive Dashboard Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_acme_exec_001', 'dashboard_acme_executive', NULL, 'kpi', 'Total Revenue', 
 JSON_OBJECT('value', '150000', 'change', 12, 'description', 'Monthly revenue in AED'), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_exec_002', 'dashboard_acme_executive', NULL, 'kpi', 'Active Customers', 
 JSON_OBJECT('value', '2', 'change', 0, 'description', 'Total active accounts'), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_exec_003', 'dashboard_acme_executive', NULL, 'kpi', 'Employee Count', 
 JSON_OBJECT('value', '2', 'change', 0, 'description', 'Total active employees'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_exec_004', 'dashboard_acme_executive', NULL, 'kpi', 'Pipeline Value', 
 JSON_OBJECT('value', '150000', 'change', 15, 'description', 'Total pipeline value'), 
 JSON_OBJECT('x', 3, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_acme_exec_005', 'dashboard_acme_executive', NULL, 'chart', 'Revenue Trend', 
 JSON_OBJECT('chartType', 'line', 'dataSource', 'revenue', 'description', 'Revenue over last 6 months'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_acme_exec_006', 'dashboard_acme_executive', NULL, 'chart', 'Sales Pipeline', 
 JSON_OBJECT('chartType', 'bar', 'dataSource', 'deals', 'description', 'Deals by stage'), 
 JSON_OBJECT('x', 2, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_acme_exec_007', 'dashboard_acme_executive', NULL, 'activity', 'Business Updates', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'New deal in pipeline', 'time', '1 day ago'),
   JSON_OBJECT('title', 'Customer account created', 'time', '2 days ago'),
   JSON_OBJECT('title', 'Employee onboarded', 'time', '3 days ago')
 )), 
 JSON_OBJECT('x', 0, 'y', 2, 'w', 4, 'h', 1), 
 JSON_OBJECT('width', 4, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- TechStart Inc Main Dashboard Widgets
INSERT INTO `dashboard_widgets` (`id`, `dashboardId`, `userId`, `type`, `title`, `config`, `position`, `size`, `createdAt`, `updatedAt`) VALUES
('widget_techstart_001', 'dashboard_techstart_main', NULL, 'metric', 'Total Employees', 
 JSON_OBJECT('value', '1', 'description', 'Active employees', 'color', '#8B5CF6'), 
 JSON_OBJECT('x', 0, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_techstart_002', 'dashboard_techstart_main', NULL, 'metric', 'Pending Leaves', 
 JSON_OBJECT('value', '1', 'description', 'Leave requests pending', 'color', '#F59E0B'), 
 JSON_OBJECT('x', 1, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_techstart_003', 'dashboard_techstart_main', NULL, 'kpi', 'Team Performance', 
 JSON_OBJECT('value', '85', 'change', 5, 'description', 'Overall team performance score'), 
 JSON_OBJECT('x', 2, 'y', 0, 'w', 1, 'h', 1), 
 JSON_OBJECT('width', 1, 'height', 1), NOW(), NOW()),
('widget_techstart_004', 'dashboard_techstart_main', NULL, 'chart', 'Department Overview', 
 JSON_OBJECT('chartType', 'pie', 'dataSource', 'departments', 'description', 'Employees by department'), 
 JSON_OBJECT('x', 0, 'y', 1, 'w', 2, 'h', 2), 
 JSON_OBJECT('width', 2, 'height', 2), NOW(), NOW()),
('widget_techstart_005', 'dashboard_techstart_main', NULL, 'list', 'Upcoming Tasks', 
 JSON_OBJECT('items', JSON_ARRAY('Review leave requests', 'Process payroll', 'Update employee records'), 'maxItems', 5), 
 JSON_OBJECT('x', 2, 'y', 1, 'w', 1, 'h', 2), 
 JSON_OBJECT('width', 1, 'height', 2), NOW(), NOW()),
('widget_techstart_006', 'dashboard_techstart_main', NULL, 'activity', 'Recent Activity', 
 JSON_OBJECT('activities', JSON_ARRAY(
   JSON_OBJECT('title', 'Leave request submitted', 'time', '3 days ago'),
   JSON_OBJECT('title', 'Employee profile updated', 'time', '5 days ago')
 )), 
 JSON_OBJECT('x', 0, 'y', 3, 'w', 3, 'h', 1), 
 JSON_OBJECT('width', 3, 'height', 1), NOW(), NOW())
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `config` = VALUES(`config`), `updatedAt` = NOW();

-- =============================================================================
-- COMMIT TRANSACTION
-- =============================================================================

COMMIT;
