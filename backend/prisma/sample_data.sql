-- Sample Data for HRMS & CRM System
-- This file contains sample data for testing and development
-- Run this after initial migrations
-- NOTE: This script will DELETE existing sample data before inserting new data
--
-- ARCHITECTURE:
-- 1. Super Admin (System Owner) - Owns the platform, can create companies and set user limits
-- 2. Companies (License Holders) - Companies that purchased licenses, have user limits set by super admin
-- 3. Company Admins - Admins within each company who can create users up to their company's limit
-- 4. Regular Users - Created by company admins within the user limit
--
-- Hierarchy: Super Admin → Companies → Company Admins → Users

USE hrms_crm;

-- ==================== ADD MISSING COLUMNS IF NOT EXISTS ====================
-- Add isCompanyAdmin and isSuperAdmin columns if they don't exist

SET @dbname = DATABASE();

-- Add companyName column to leads table if it doesn't exist
SET @tablename = 'leads';
SET @columnname = 'companyName';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND COLUMN_NAME = @columnname) > 0,
  'SELECT 1;',
  CONCAT('ALTER TABLE `', @tablename, '` ADD COLUMN `', @columnname, '` VARCHAR(191) NULL AFTER `phone`;')
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add companyName column to contacts table if it doesn't exist
SET @tablename = 'contacts';
SET @columnname = 'companyName';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND COLUMN_NAME = @columnname) > 0,
  'SELECT 1;',
  CONCAT('ALTER TABLE `', @tablename, '` ADD COLUMN `', @columnname, '` VARCHAR(191) NULL AFTER `mobile`;')
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ==================== ADD ADMIN FLAGS COLUMNS IF NOT EXISTS ====================
-- Add isCompanyAdmin and isSuperAdmin columns if they don't exist

SET @tablename = 'users';
SET @columnname = 'isCompanyAdmin';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND COLUMN_NAME = @columnname) > 0,
  'SELECT 1;',
  CONCAT('ALTER TABLE `', @tablename, '` ADD COLUMN `', @columnname, '` BOOLEAN NOT NULL DEFAULT FALSE;')
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @columnname = 'isSuperAdmin';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND COLUMN_NAME = @columnname) > 0,
  'SELECT 1;',
  CONCAT('ALTER TABLE `', @tablename, '` ADD COLUMN `', @columnname, '` BOOLEAN NOT NULL DEFAULT FALSE;')
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Update existing users based on their role slugs (if columns were just added)
-- Note: Since we're inserting new sample data with correct flags, these updates are mainly for existing users
-- Using variables and LIMIT to satisfy MySQL safe update mode
SET @super_admin_role_id = (SELECT `id` FROM `roles` WHERE `slug` = 'super_admin' LIMIT 1);
SET @company_admin_role_id = (SELECT `id` FROM `roles` WHERE `slug` = 'company_admin' LIMIT 1);

-- Update super admin users
-- Using LIMIT with a large number to update all matching rows while satisfying safe update mode
UPDATE `users` u
SET u.`isSuperAdmin` = TRUE
WHERE u.`roleId` = @super_admin_role_id
  AND u.`isSuperAdmin` = FALSE
  AND u.`id` > ''
LIMIT 999999;

-- Update company admin users
UPDATE `users` u
SET u.`isCompanyAdmin` = TRUE
WHERE u.`roleId` = @company_admin_role_id
  AND u.`isCompanyAdmin` = FALSE
  AND u.`id` > ''
LIMIT 999999;

-- ==================== CLEANUP EXISTING SAMPLE DATA ====================
-- Delete in reverse order of dependencies to avoid foreign key constraints

DELETE FROM `deal_products` WHERE `id` LIKE 'deal_prod_%';
DELETE FROM `products` WHERE `id` LIKE 'prod_%';
DELETE FROM `email_templates` WHERE `id` LIKE 'template_%';
DELETE FROM `notifications` WHERE `id` LIKE 'notif_%';
DELETE FROM `notes` WHERE `id` LIKE 'note_%';
DELETE FROM `attachments` WHERE `id` LIKE 'attach_%';
DELETE FROM `deal_tags` WHERE `id` LIKE 'deal_tag_%';
DELETE FROM `account_tags` WHERE `id` LIKE 'account_tag_%';
DELETE FROM `contact_tags` WHERE `id` LIKE 'contact_tag_%';
DELETE FROM `lead_tags` WHERE `id` LIKE 'lead_tag_%';
DELETE FROM `tags` WHERE `id` LIKE 'tag_%';
DELETE FROM `leave_requests` WHERE `id` LIKE 'leave_%';
DELETE FROM `leave_types` WHERE `id` LIKE 'leave_type_%';
DELETE FROM `leave_configurations` WHERE `id` LIKE 'leave_config_%';
DELETE FROM `activities` WHERE `id` LIKE 'act_%';
DELETE FROM `deals` WHERE `id` LIKE 'deal_%';
DELETE FROM `accounts` WHERE `id` LIKE 'account_%';
DELETE FROM `contacts` WHERE `id` LIKE 'contact_%';
DELETE FROM `leads` WHERE `id` LIKE 'lead_%';
DELETE FROM `employees` WHERE `id` LIKE 'emp_%';
DELETE FROM `statuses` WHERE `id` LIKE 'status_%';
DELETE FROM `activity_sources` WHERE `id` LIKE 'source_%';
DELETE FROM `designations` WHERE `id` LIKE 'desig_%';
DELETE FROM `departments` WHERE `id` LIKE 'dept_%';
DELETE FROM `users` WHERE `id` LIKE 'user_%' OR `id` LIKE 'super_admin_%';
DELETE FROM `roles` WHERE `id` LIKE 'role_%' OR `id` LIKE 'super_admin_%';
DELETE FROM `companies` WHERE `id` LIKE 'comp_sample_%' OR `slug` = 'super-admin';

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
('user_techstart_admin', 'admin@techstart.com', '$2a$12$BPrzAeXNrXag.KOJ0gFCVO0u5Nkn4qWOjBPhZvv5xKgDQl0VHntdG', 'Bob', 'Admin', '+1-555-2001', TRUE, TRUE, TRUE, FALSE, 'comp_sample_2', 'role_techstart_admin', NOW(), NOW());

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

INSERT INTO `leads` (`id`, `firstName`, `lastName`, `email`, `phone`, `companyName`, `jobTitle`, `source`, `status`, `value`, `score`, `budget`, `authority`, `need`, `timeline`, `linkedinUrl`, `twitterUrl`, `facebookUrl`, `website`, `leadSource`, `campaignId`, `lastContactedAt`, `nextFollowUpDate`, `isDuplicate`, `duplicateOfId`, `convertedAt`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('lead_acme_001', 'Michael', 'Smith', 'michael.smith@prospect.com', '+1-555-3001', 'Prospect Corp', 'CEO', 'Website', 'new', 50000.00, 75, 100000.00, TRUE, 'Looking for enterprise CRM solution', 'Q2 2024', 'https://linkedin.com/in/michaelsmith', 'https://twitter.com/michaelsmith', 'https://facebook.com/michaelsmith', 'https://prospectcorp.com', 'Website Form', NULL, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 3 DAY), FALSE, NULL, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW()),
('lead_acme_002', 'Sarah', 'Davis', 'sarah.davis@client.com', '+1-555-3002', 'Client Inc', 'CTO', 'Referral', 'contacted', 75000.00, 85, 150000.00, TRUE, 'Need to replace legacy system', 'Within 30 days', 'https://linkedin.com/in/sarahdavis', NULL, NULL, 'https://clientinc.com', 'Customer Referral', NULL, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_ADD(NOW(), INTERVAL 2 DAY), FALSE, NULL, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW());

-- ==================== SAMPLE CONTACTS ====================

INSERT INTO `contacts` (`id`, `firstName`, `lastName`, `email`, `phone`, `companyName`, `jobTitle`, `linkedinUrl`, `twitterUrl`, `facebookUrl`, `birthday`, `assistantName`, `assistantPhone`, `department`, `lastContactedAt`, `nextFollowUpDate`, `isDuplicate`, `duplicateOfId`, `companyId`, `accountId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('contact_acme_001', 'Robert', 'Taylor', 'robert.taylor@customer.com', '+1-555-4001', 'Customer Co', 'VP Sales', 'https://linkedin.com/in/roberttaylor', 'https://twitter.com/roberttaylor', NULL, '1980-05-15', 'Sarah Johnson', '+1-555-4001-ext', 'Sales', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 7 DAY), FALSE, NULL, 'comp_sample_1', 'account_acme_001', 'user_acme_manager', NOW(), NOW()),
('contact_acme_002', 'Emily', 'Anderson', 'emily.anderson@partner.com', '+1-555-4002', 'Partner LLC', 'Director', 'https://linkedin.com/in/emilyanderson', NULL, 'https://facebook.com/emilyanderson', '1975-08-22', NULL, NULL, 'Business Development', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY), FALSE, NULL, 'comp_sample_1', 'account_acme_002', 'user_acme_manager', NOW(), NOW());

-- ==================== SAMPLE ACCOUNTS ====================

INSERT INTO `accounts` (`id`, `name`, `email`, `phone`, `website`, `industry`, `type`, `annualRevenue`, `employees`, `parentAccountId`, `ownership`, `tickerSymbol`, `description`, `sicCode`, `naicsCode`, `billingAddress`, `billingCity`, `billingState`, `billingCountry`, `billingZipCode`, `shippingAddress`, `shippingCity`, `shippingState`, `shippingCountry`, `shippingZipCode`, `lastContactedAt`, `nextFollowUpDate`, `isDuplicate`, `duplicateOfId`, `companyId`, `createdById`, `createdAt`, `updatedAt`) VALUES
('account_acme_001', 'Customer Co', 'info@customer.com', '+1-555-5001', 'https://customer.com', 'Technology', 'Customer', 5000000.00, 150, NULL, 'Private', 'CUST', 'Leading technology company specializing in enterprise software solutions', '7372', '541511', '123 Tech Street', 'San Francisco', 'CA', 'USA', '94102', '123 Tech Street', 'San Francisco', 'CA', 'USA', '94102', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 7 DAY), FALSE, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW()),
('account_acme_002', 'Partner LLC', 'contact@partner.com', '+1-555-5002', 'https://partner.com', 'Services', 'Partner', 2000000.00, 50, NULL, 'Private', NULL, 'Strategic partner providing consulting and integration services', '8742', '541611', '456 Business Ave', 'New York', 'NY', 'USA', '10001', '456 Business Ave', 'New York', 'NY', 'USA', '10001', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY), FALSE, NULL, 'comp_sample_1', 'user_acme_manager', NOW(), NOW());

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
-- Sample exchange rates (AED as base currency)
-- Note: These are example rates. In production, fetch from external API

INSERT INTO `currency_exchange_rates` (`id`, `fromCurrency`, `toCurrency`, `rate`, `effectiveDate`, `source`, `companyId`, `isActive`, `createdAt`, `updatedAt`) VALUES
('rate_aed_usd', 'AED', 'USD', 0.2723, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_eur', 'AED', 'EUR', 0.2512, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_gbp', 'AED', 'GBP', 0.2145, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_inr', 'AED', 'INR', 22.65, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_npr', 'AED', 'NPR', 36.25, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_aed_sar', 'AED', 'SAR', 1.02, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_usd_aed', 'USD', 'AED', 3.673, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_eur_aed', 'EUR', 'AED', 3.981, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_gbp_aed', 'GBP', 'AED', 4.662, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_inr_aed', 'INR', 'AED', 0.0441, NOW(), 'manual', NULL, TRUE, NOW(), NOW()),
('rate_npr_aed', 'NPR', 'AED', 0.0276, NOW(), 'manual', NULL, TRUE, NOW(), NOW())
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

