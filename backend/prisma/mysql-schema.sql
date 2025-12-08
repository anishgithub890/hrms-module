-- =============================================================================
-- MySQL Schema Generated from Prisma schema.prisma
-- =============================================================================
-- This script creates all tables, indexes, and foreign key constraints
-- It uses transactions and savepoints for safe execution
-- =============================================================================

-- ERROR RECOVERY INSTRUCTIONS
-- =============================================================================
-- If an error occurs during execution:
-- 1. Check the error message to identify the problematic statement
-- 2. Use: ROLLBACK TO SAVEPOINT <savepoint_name>; to rollback to a specific point
-- 3. Fix the issue and continue from that savepoint
-- 4. Or use: ROLLBACK; to rollback the entire transaction
-- =============================================================================

START TRANSACTION;

SET @dbname = DATABASE();

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS `hrms_module` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `hrms_module`;

SAVEPOINT sp_database_created;

-- =============================================================================
-- CREATE TABLES
-- =============================================================================

-- Company
CREATE TABLE IF NOT EXISTS `companies` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL UNIQUE,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191),
  `address` VARCHAR(191),
  `city` VARCHAR(191),
  `state` VARCHAR(191),
  `country` VARCHAR(191),
  `zipCode` VARCHAR(191),
  `logo` VARCHAR(191),
  `website` VARCHAR(191),
  `taxId` VARCHAR(191),
  `maxUsers` INT NOT NULL DEFAULT 10,
  `currentUserCount` INT NOT NULL DEFAULT 0,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `subscriptionPlan` VARCHAR(191) NOT NULL DEFAULT 'basic',
  `licenseExpiryDate` DATETIME(3),
  `editLogEnabled` BOOLEAN NOT NULL DEFAULT 0,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `employeeUserLinkingEnabled` BOOLEAN NOT NULL DEFAULT 1,
  `deletedAt` DATETIME(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `leaveConfiguration` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(191) PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password` VARCHAR(191),
  `firstName` VARCHAR(191) NOT NULL,
  `lastName` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191),
  `avatar` VARCHAR(191),
  `isEmailVerified` BOOLEAN NOT NULL DEFAULT 0,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `isCompanyAdmin` BOOLEAN NOT NULL DEFAULT 0,
  `isSuperAdmin` BOOLEAN NOT NULL DEFAULT 0,
  `lastLoginAt` DATETIME(3),
  `googleId` VARCHAR(191) UNIQUE,
  `twoFactorEnabled` BOOLEAN NOT NULL DEFAULT 0,
  `twoFactorSecret` VARCHAR(191),
  `twoFactorBackupCodes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `roleId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Session
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `userId` VARCHAR(191) NOT NULL,
  `token` VARCHAR(1000) NOT NULL UNIQUE,
  `refreshToken` VARCHAR(1000) UNIQUE,
  `deviceInfo` VARCHAR(500),
  `deviceType` VARCHAR(50),
  `browser` VARCHAR(100),
  `os` VARCHAR(100),
  `location` VARCHAR(200),
  `ipAddress` VARCHAR(45),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `lastActivityAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `expiresAt` DATETIME(3) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Role
CREATE TABLE IF NOT EXISTS `roles` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `isSystem` BOOLEAN NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Permission
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL UNIQUE,
  `slug` VARCHAR(191) NOT NULL UNIQUE,
  `module` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191),
  `createdBySuperAdmin` BOOLEAN NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- RolePermission
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `roleId` VARCHAR(191) NOT NULL,
  `permissionId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- UserPermission
CREATE TABLE IF NOT EXISTS `user_permissions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `userId` VARCHAR(191) NOT NULL,
  `permissionId` VARCHAR(191) NOT NULL,
  `assignedBy` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CompanyAdminPermission
CREATE TABLE IF NOT EXISTS `company_admin_permissions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `companyId` VARCHAR(191) NOT NULL,
  `adminId` VARCHAR(191) NOT NULL,
  `permissionId` VARCHAR(191) NOT NULL,
  `assignedBy` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lead
CREATE TABLE IF NOT EXISTS `leads` (
  `id` VARCHAR(191) PRIMARY KEY,
  `firstName` VARCHAR(191) NOT NULL,
  `lastName` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191),
  `companyName` VARCHAR(191),
  `jobTitle` VARCHAR(191),
  `source` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'new',
  `value` DECIMAL(10, 2) DEFAULT 0,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `notes` TEXT,
  `score` INT DEFAULT 0,
  `budget` DECIMAL(15, 2),
  `authority` BOOLEAN,
  `need` TEXT,
  `timeline` VARCHAR(191),
  `linkedinUrl` VARCHAR(191),
  `twitterUrl` VARCHAR(191),
  `facebookUrl` VARCHAR(191),
  `website` VARCHAR(191),
  `leadSource` VARCHAR(191),
  `campaignId` VARCHAR(191),
  `lastContactedAt` DATETIME(3),
  `nextFollowUpDate` DATETIME(3),
  `isDuplicate` BOOLEAN NOT NULL DEFAULT 0,
  `duplicateOfId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `assignedToId` VARCHAR(191),
  `convertedToContactId` VARCHAR(191) UNIQUE,
  `convertedToDealId` VARCHAR(191) UNIQUE,
  `convertedAt` DATETIME(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeadDelegation
CREATE TABLE IF NOT EXISTS `lead_delegations` (
  `id` VARCHAR(191) PRIMARY KEY,
  `leadId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeadFollowup
CREATE TABLE IF NOT EXISTS `lead_followups` (
  `id` VARCHAR(191) PRIMARY KEY,
  `leadId` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL,
  `subject` VARCHAR(191),
  `description` TEXT,
  `scheduledAt` DATETIME(3),
  `completedAt` DATETIME(3),
  `outcome` VARCHAR(191),
  `nextAction` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact
CREATE TABLE IF NOT EXISTS `contacts` (
  `id` VARCHAR(191) PRIMARY KEY,
  `firstName` VARCHAR(191) NOT NULL,
  `lastName` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191),
  `mobile` VARCHAR(191),
  `companyName` VARCHAR(191),
  `jobTitle` VARCHAR(191),
  `address` VARCHAR(191),
  `city` VARCHAR(191),
  `state` VARCHAR(191),
  `country` VARCHAR(191),
  `zipCode` VARCHAR(191),
  `website` VARCHAR(191),
  `notes` TEXT,
  `linkedinUrl` VARCHAR(191),
  `twitterUrl` VARCHAR(191),
  `facebookUrl` VARCHAR(191),
  `birthday` DATETIME(3),
  `assistantName` VARCHAR(191),
  `assistantPhone` VARCHAR(191),
  `department` VARCHAR(191),
  `lastContactedAt` DATETIME(3),
  `nextFollowUpDate` DATETIME(3),
  `isDuplicate` BOOLEAN NOT NULL DEFAULT 0,
  `duplicateOfId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `accountId` VARCHAR(191),
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Account
CREATE TABLE IF NOT EXISTS `accounts` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191),
  `phone` VARCHAR(191),
  `website` VARCHAR(191),
  `industry` VARCHAR(191),
  `type` VARCHAR(191),
  `annualRevenue` DECIMAL(15, 2),
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `employees` INT,
  `address` VARCHAR(191),
  `city` VARCHAR(191),
  `state` VARCHAR(191),
  `country` VARCHAR(191),
  `zipCode` VARCHAR(191),
  `notes` TEXT,
  `parentAccountId` VARCHAR(191),
  `ownership` VARCHAR(191),
  `tickerSymbol` VARCHAR(191),
  `description` TEXT,
  `sicCode` VARCHAR(191),
  `naicsCode` VARCHAR(191),
  `billingAddress` VARCHAR(191),
  `billingCity` VARCHAR(191),
  `billingState` VARCHAR(191),
  `billingCountry` VARCHAR(191),
  `billingZipCode` VARCHAR(191),
  `shippingAddress` VARCHAR(191),
  `shippingCity` VARCHAR(191),
  `shippingState` VARCHAR(191),
  `shippingCountry` VARCHAR(191),
  `shippingZipCode` VARCHAR(191),
  `lastContactedAt` DATETIME(3),
  `nextFollowUpDate` DATETIME(3),
  `isDuplicate` BOOLEAN NOT NULL DEFAULT 0,
  `duplicateOfId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Deal
CREATE TABLE IF NOT EXISTS `deals` (
  `id` VARCHAR(191) PRIMARY KEY,
  `title` VARCHAR(191) NOT NULL,
  `value` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `stage` VARCHAR(191) NOT NULL DEFAULT 'prospecting',
  `probability` INT NOT NULL DEFAULT 0,
  `expectedCloseDate` DATETIME(3),
  `actualCloseDate` DATETIME(3),
  `source` VARCHAR(191),
  `notes` TEXT,
  `type` VARCHAR(191),
  `forecastCategory` VARCHAR(191),
  `nextStep` TEXT,
  `competitor` VARCHAR(191),
  `winReason` TEXT,
  `lossReason` TEXT,
  `lossCategory` VARCHAR(191),
  `contractStartDate` DATETIME(3),
  `contractEndDate` DATETIME(3),
  `renewalDate` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `accountId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `createdById` VARCHAR(191) NOT NULL,
  `assignedToId` VARCHAR(191),
  `kanbanCardId` VARCHAR(191) UNIQUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `partnerId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activity
CREATE TABLE IF NOT EXISTS `activities` (
  `id` VARCHAR(191) PRIMARY KEY,
  `type` VARCHAR(191) NOT NULL,
  `subject` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `dueDate` DATETIME(3),
  `completedAt` DATETIME(3),
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `priority` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `source` VARCHAR(191),
  `location` VARCHAR(191),
  `duration` INT,
  `callType` VARCHAR(191),
  `emailStatus` VARCHAR(191),
  `emailOpenedAt` DATETIME(3),
  `emailClickedAt` DATETIME(3),
  `emailRepliedAt` DATETIME(3),
  `reminderDate` DATETIME(3),
  `isAllDay` BOOLEAN NOT NULL DEFAULT 0,
  `startTime` DATETIME(3),
  `endTime` DATETIME(3),
  `attendees` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `leadId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `accountId` VARCHAR(191),
  `dealId` VARCHAR(191),
  `campaignId` VARCHAR(191),
  `opportunityId` VARCHAR(191),
  `caseId` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tag
CREATE TABLE IF NOT EXISTS `tags` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `color` VARCHAR(191) DEFAULT '#3B82F6',
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeadTag
CREATE TABLE IF NOT EXISTS `lead_tags` (
  `id` VARCHAR(191) PRIMARY KEY,
  `leadId` VARCHAR(191) NOT NULL,
  `tagId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContactTag
CREATE TABLE IF NOT EXISTS `contact_tags` (
  `id` VARCHAR(191) PRIMARY KEY,
  `contactId` VARCHAR(191) NOT NULL,
  `tagId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AccountTag
CREATE TABLE IF NOT EXISTS `account_tags` (
  `id` VARCHAR(191) PRIMARY KEY,
  `accountId` VARCHAR(191) NOT NULL,
  `tagId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DealTag
CREATE TABLE IF NOT EXISTS `deal_tags` (
  `id` VARCHAR(191) PRIMARY KEY,
  `dealId` VARCHAR(191) NOT NULL,
  `tagId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attachment
CREATE TABLE IF NOT EXISTS `attachments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `fileName` VARCHAR(191) NOT NULL,
  `filePath` VARCHAR(191) NOT NULL,
  `fileSize` INT,
  `mimeType` VARCHAR(191),
  `entityType` VARCHAR(191) NOT NULL,
  `entityId` VARCHAR(191) NOT NULL,
  `uploadedById` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `leadId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `accountId` VARCHAR(191),
  `dealId` VARCHAR(191),
  `activityId` VARCHAR(191),
  `opportunityId` VARCHAR(191),
  `salesOrderId` VARCHAR(191),
  `caseId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Note
CREATE TABLE IF NOT EXISTS `notes` (
  `id` VARCHAR(191) PRIMARY KEY,
  `content` TEXT NOT NULL,
  `entityType` VARCHAR(191) NOT NULL,
  `entityId` VARCHAR(191) NOT NULL,
  `isPrivate` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `leadId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `accountId` VARCHAR(191),
  `dealId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- EmailTemplate
CREATE TABLE IF NOT EXISTS `email_templates` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `subject` VARCHAR(191) NOT NULL,
  `body` TEXT NOT NULL,
  `type` VARCHAR(191),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Product
CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `sku` VARCHAR(191),
  `price` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `cost` DECIMAL(10, 2),
  `category` VARCHAR(191),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DealProduct
CREATE TABLE IF NOT EXISTS `deal_products` (
  `id` VARCHAR(191) PRIMARY KEY,
  `dealId` VARCHAR(191) NOT NULL,
  `productId` VARCHAR(191) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `unitPrice` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(5, 2) DEFAULT 0,
  `totalPrice` DECIMAL(10, 2) NOT NULL,
  `description` TEXT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Campaign
CREATE TABLE IF NOT EXISTS `campaigns` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'email',
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `budget` DECIMAL(10, 2),
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `actualCost` DECIMAL(10, 2) DEFAULT 0,
  `expectedRevenue` DECIMAL(10, 2),
  `actualRevenue` DECIMAL(10, 2) DEFAULT 0,
  `targetAudience` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `leadId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `accountId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CampaignMember
CREATE TABLE IF NOT EXISTS `campaign_members` (
  `id` VARCHAR(191) PRIMARY KEY,
  `campaignId` VARCHAR(191) NOT NULL,
  `entityType` VARCHAR(191) NOT NULL,
  `entityId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'subscribed',
  `respondedAt` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SalesForecast
CREATE TABLE IF NOT EXISTS `sales_forecasts` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `period` VARCHAR(191) NOT NULL,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `forecastType` VARCHAR(191) NOT NULL DEFAULT 'revenue',
  `target` DECIMAL(15, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `actual` DECIMAL(15, 2) DEFAULT 0,
  `variance` DECIMAL(15, 2),
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SalesForecastItem
CREATE TABLE IF NOT EXISTS `sales_forecast_items` (
  `id` VARCHAR(191) PRIMARY KEY,
  `forecastId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191),
  `territoryId` VARCHAR(191),
  `category` VARCHAR(191),
  `target` DECIMAL(15, 2) NOT NULL,
  `committed` DECIMAL(15, 2),
  `bestCase` DECIMAL(15, 2),
  `actual` DECIMAL(15, 2) DEFAULT 0,
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SalesForecastAdjustment
CREATE TABLE IF NOT EXISTS `sales_forecast_adjustments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `forecastId` VARCHAR(191) NOT NULL,
  `itemId` VARCHAR(191),
  `adjustmentType` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(15, 2) NOT NULL,
  `reason` TEXT,
  `adjustedBy` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Territory
CREATE TABLE IF NOT EXISTS `territories` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191),
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'geographic',
  `parentId` VARCHAR(191),
  `managerId` VARCHAR(191),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TerritoryAssignment
CREATE TABLE IF NOT EXISTS `territory_assignments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `territoryId` VARCHAR(191) NOT NULL,
  `entityType` VARCHAR(191) NOT NULL,
  `entityId` VARCHAR(191) NOT NULL,
  `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `assignedBy` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `accountId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Partner
CREATE TABLE IF NOT EXISTS `partners` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'reseller',
  `tier` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'active',
  `accountId` VARCHAR(191),
  `partnerProgramId` VARCHAR(191),
  `commissionRate` DECIMAL(5, 2),
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PartnerProgram
CREATE TABLE IF NOT EXISTS `partner_programs` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL,
  `commissionStructure` JSON,
  `requirements` JSON,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PartnerReferral
CREATE TABLE IF NOT EXISTS `partner_referrals` (
  `id` VARCHAR(191) PRIMARY KEY,
  `partnerId` VARCHAR(191) NOT NULL,
  `leadId` VARCHAR(191),
  `dealId` VARCHAR(191),
  `referralType` VARCHAR(191) NOT NULL DEFAULT 'lead',
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `commission` DECIMAL(10, 2),
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `paidAt` DATETIME(3),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contract
CREATE TABLE IF NOT EXISTS `contracts` (
  `id` VARCHAR(191) PRIMARY KEY,
  `contractNumber` VARCHAR(191) NOT NULL UNIQUE,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'customer',
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `renewalDate` DATETIME(3),
  `value` DECIMAL(15, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `terms` TEXT,
  `autoRenew` BOOLEAN NOT NULL DEFAULT 0,
  `renewalTerm` VARCHAR(191),
  `accountId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `dealId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContractLineItem
CREATE TABLE IF NOT EXISTS `contract_line_items` (
  `id` VARCHAR(191) PRIMARY KEY,
  `contractId` VARCHAR(191) NOT NULL,
  `productId` VARCHAR(191),
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `quantity` DECIMAL(10, 2) NOT NULL,
  `unitPrice` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(5, 2) DEFAULT 0,
  `totalPrice` DECIMAL(10, 2) NOT NULL,
  `startDate` DATETIME(3),
  `endDate` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContractRenewal
CREATE TABLE IF NOT EXISTS `contract_renewals` (
  `id` VARCHAR(191) PRIMARY KEY,
  `contractId` VARCHAR(191) NOT NULL,
  `originalContractId` VARCHAR(191) NOT NULL,
  `renewalDate` DATETIME(3) NOT NULL,
  `newEndDate` DATETIME(3) NOT NULL,
  `value` DECIMAL(15, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContractAmendment
CREATE TABLE IF NOT EXISTS `contract_amendments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `contractId` VARCHAR(191) NOT NULL,
  `amendmentType` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `effectiveDate` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `changes` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quote
CREATE TABLE IF NOT EXISTS `quotes` (
  `id` VARCHAR(191) PRIMARY KEY,
  `quoteNumber` VARCHAR(191) NOT NULL UNIQUE,
  `name` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `validUntil` DATETIME(3) NOT NULL,
  `totalAmount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `discount` DECIMAL(5, 2) DEFAULT 0,
  `tax` DECIMAL(10, 2) DEFAULT 0,
  `finalAmount` DECIMAL(10, 2) NOT NULL,
  `terms` TEXT,
  `notes` TEXT,
  `accountId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `dealId` VARCHAR(191),
  `opportunityId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `opportunity` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- QuoteLineItem
CREATE TABLE IF NOT EXISTS `quote_line_items` (
  `id` VARCHAR(191) PRIMARY KEY,
  `quoteId` VARCHAR(191) NOT NULL,
  `productId` VARCHAR(191),
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `quantity` DECIMAL(10, 2) NOT NULL,
  `unitPrice` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(5, 2) DEFAULT 0,
  `totalPrice` DECIMAL(10, 2) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- QuoteVersion
CREATE TABLE IF NOT EXISTS `quote_versions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `quoteId` VARCHAR(191) NOT NULL,
  `version` INT NOT NULL,
  `changes` JSON,
  `createdById` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Opportunity
CREATE TABLE IF NOT EXISTS `opportunities` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `stage` VARCHAR(191) NOT NULL DEFAULT 'prospecting',
  `probability` INT NOT NULL DEFAULT 0,
  `amount` DECIMAL(15, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `expectedCloseDate` DATETIME(3),
  `actualCloseDate` DATETIME(3),
  `type` VARCHAR(191),
  `source` VARCHAR(191),
  `nextStep` TEXT,
  `description` TEXT,
  `accountId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `leadId` VARCHAR(191),
  `dealId` VARCHAR(191),
  `quoteId` VARCHAR(191) UNIQUE,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `assignedToId` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OpportunityProduct
CREATE TABLE IF NOT EXISTS `opportunity_products` (
  `id` VARCHAR(191) PRIMARY KEY,
  `opportunityId` VARCHAR(191) NOT NULL,
  `productId` VARCHAR(191) NOT NULL,
  `quantity` DECIMAL(10, 2) NOT NULL,
  `unitPrice` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(5, 2) DEFAULT 0,
  `totalPrice` DECIMAL(10, 2) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OpportunityCompetitor
CREATE TABLE IF NOT EXISTS `opportunity_competitors` (
  `id` VARCHAR(191) PRIMARY KEY,
  `opportunityId` VARCHAR(191) NOT NULL,
  `competitorName` VARCHAR(191) NOT NULL,
  `strength` TEXT,
  `weakness` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SalesOrder
CREATE TABLE IF NOT EXISTS `sales_orders` (
  `id` VARCHAR(191) PRIMARY KEY,
  `orderNumber` VARCHAR(191) NOT NULL UNIQUE,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `orderDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `requiredDate` DATETIME(3),
  `shippedDate` DATETIME(3),
  `deliveredDate` DATETIME(3),
  `totalAmount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `discount` DECIMAL(5, 2) DEFAULT 0,
  `tax` DECIMAL(10, 2) DEFAULT 0,
  `shippingCost` DECIMAL(10, 2) DEFAULT 0,
  `finalAmount` DECIMAL(10, 2) NOT NULL,
  `shippingAddress` TEXT,
  `billingAddress` TEXT,
  `paymentTerms` VARCHAR(191),
  `notes` TEXT,
  `quoteId` VARCHAR(191),
  `dealId` VARCHAR(191),
  `opportunityId` VARCHAR(191),
  `accountId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SalesOrderLineItem
CREATE TABLE IF NOT EXISTS `sales_order_line_items` (
  `id` VARCHAR(191) PRIMARY KEY,
  `orderId` VARCHAR(191) NOT NULL,
  `productId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `quantity` DECIMAL(10, 2) NOT NULL,
  `unitPrice` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(5, 2) DEFAULT 0,
  `totalPrice` DECIMAL(10, 2) NOT NULL,
  `shippedQuantity` DECIMAL(10, 2) DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Shipment
CREATE TABLE IF NOT EXISTS `shipments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `orderId` VARCHAR(191) NOT NULL,
  `shipmentNumber` VARCHAR(191) NOT NULL UNIQUE,
  `carrier` VARCHAR(191),
  `trackingNumber` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `shippedDate` DATETIME(3),
  `deliveredDate` DATETIME(3),
  `shippingAddress` TEXT,
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ShipmentItem
CREATE TABLE IF NOT EXISTS `shipment_items` (
  `id` VARCHAR(191) PRIMARY KEY,
  `shipmentId` VARCHAR(191) NOT NULL,
  `orderLineItemId` VARCHAR(191) NOT NULL,
  `quantity` DECIMAL(10, 2) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Case
CREATE TABLE IF NOT EXISTS `cases` (
  `id` VARCHAR(191) PRIMARY KEY,
  `caseNumber` VARCHAR(191) NOT NULL UNIQUE,
  `subject` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191),
  `priority` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `status` VARCHAR(191) NOT NULL DEFAULT 'new',
  `origin` VARCHAR(191),
  `reason` VARCHAR(191),
  `resolution` TEXT,
  `resolvedAt` DATETIME(3),
  `closedAt` DATETIME(3),
  `accountId` VARCHAR(191),
  `contactId` VARCHAR(191),
  `productId` VARCHAR(191),
  `assignedToId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CaseComment
CREATE TABLE IF NOT EXISTS `case_comments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `caseId` VARCHAR(191) NOT NULL,
  `comment` TEXT NOT NULL,
  `isPublic` BOOLEAN NOT NULL DEFAULT 1,
  `isSolution` BOOLEAN NOT NULL DEFAULT 0,
  `userId` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeadScoringRule
CREATE TABLE IF NOT EXISTS `lead_scoring_rules` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `criteria` JSON NOT NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `priority` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeadRoutingRule
CREATE TABLE IF NOT EXISTS `lead_routing_rules` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `criteria` JSON NOT NULL,
  `routingType` VARCHAR(191) NOT NULL DEFAULT 'round_robin',
  `assignToId` VARCHAR(191),
  `territoryId` VARCHAR(191),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `priority` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AccountRelationship
CREATE TABLE IF NOT EXISTS `account_relationships` (
  `id` VARCHAR(191) PRIMARY KEY,
  `accountId` VARCHAR(191) NOT NULL,
  `relatedAccountId` VARCHAR(191) NOT NULL,
  `relationshipType` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContactRelationship
CREATE TABLE IF NOT EXISTS `contact_relationships` (
  `id` VARCHAR(191) PRIMARY KEY,
  `contactId` VARCHAR(191) NOT NULL,
  `relatedContactId` VARCHAR(191) NOT NULL,
  `relationshipType` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PriceBook
CREATE TABLE IF NOT EXISTS `price_books` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `isStandard` BOOLEAN NOT NULL DEFAULT 0,
  `validFrom` DATETIME(3),
  `validTo` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PriceBookEntry
CREATE TABLE IF NOT EXISTS `price_book_entries` (
  `id` VARCHAR(191) PRIMARY KEY,
  `priceBookId` VARCHAR(191) NOT NULL,
  `productId` VARCHAR(191) NOT NULL,
  `unitPrice` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PriceBookAssignment
CREATE TABLE IF NOT EXISTS `price_book_assignments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `priceBookId` VARCHAR(191) NOT NULL,
  `entityType` VARCHAR(191) NOT NULL,
  `entityId` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `accountId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SalesProcess
CREATE TABLE IF NOT EXISTS `sales_processes` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `entityType` VARCHAR(191) NOT NULL DEFAULT 'deal',
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SalesProcessStage
CREATE TABLE IF NOT EXISTS `sales_process_stages` (
  `id` VARCHAR(191) PRIMARY KEY,
  `processId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `order` INT NOT NULL,
  `probability` INT NOT NULL DEFAULT 0,
  `isRequired` BOOLEAN NOT NULL DEFAULT 0,
  `exitCriteria` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CrmReport
CREATE TABLE IF NOT EXISTS `crm_reports` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `filters` JSON,
  `metrics` JSON,
  `data` JSON,
  `chartConfig` JSON,
  `isPublic` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CrmDashboard
CREATE TABLE IF NOT EXISTS `crm_dashboards` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `layout` JSON,
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `isPublic` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CrmDashboardWidget
CREATE TABLE IF NOT EXISTS `crm_dashboard_widgets` (
  `id` VARCHAR(191) PRIMARY KEY,
  `dashboardId` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `config` JSON NOT NULL,
  `position` JSON,
  `size` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SocialProfile
CREATE TABLE IF NOT EXISTS `social_profiles` (
  `id` VARCHAR(191) PRIMARY KEY,
  `entityType` VARCHAR(191) NOT NULL,
  `entityId` VARCHAR(191) NOT NULL,
  `platform` VARCHAR(191) NOT NULL,
  `profileUrl` VARCHAR(191) NOT NULL,
  `profileId` VARCHAR(191),
  `username` VARCHAR(191),
  `followers` INT DEFAULT 0,
  `following` INT DEFAULT 0,
  `posts` INT DEFAULT 0,
  `isVerified` BOOLEAN NOT NULL DEFAULT 0,
  `lastSyncedAt` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `leadId` VARCHAR(191),
  `contactId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SocialInteraction
CREATE TABLE IF NOT EXISTS `social_interactions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `socialProfileId` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `content` TEXT,
  `url` VARCHAR(191),
  `postedAt` DATETIME(3) NOT NULL,
  `engagement` JSON,
  `sentiment` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Employee
CREATE TABLE IF NOT EXISTS `employees` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `firstName` VARCHAR(191) NOT NULL,
  `lastName` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `phone` VARCHAR(191),
  `mobile` VARCHAR(191),
  `dateOfBirth` DATETIME(3),
  `gender` VARCHAR(191),
  `address` VARCHAR(191),
  `city` VARCHAR(191),
  `state` VARCHAR(191),
  `country` VARCHAR(191),
  `zipCode` VARCHAR(191),
  `emergencyContactName` VARCHAR(191),
  `emergencyContactPhone` VARCHAR(191),
  `joiningDate` DATETIME(3) NOT NULL,
  `leavingDate` DATETIME(3),
  `status` VARCHAR(191) NOT NULL DEFAULT 'active',
  `salary` DECIMAL(10, 2),
  `annualLeaveBalance` DECIMAL(5, 2) NOT NULL DEFAULT 0,
  `lastAccrualDate` DATETIME(3),
  `userId` VARCHAR(191) UNIQUE,
  `companyId` VARCHAR(191) NOT NULL,
  `departmentId` VARCHAR(191),
  `designationId` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `position` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Department
CREATE TABLE IF NOT EXISTS `departments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191),
  `description` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Designation
CREATE TABLE IF NOT EXISTS `designations` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191),
  `description` VARCHAR(191),
  `departmentId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attendance
CREATE TABLE IF NOT EXISTS `attendances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `date` DATE NOT NULL,
  `checkIn` DATETIME(3),
  `checkOut` DATETIME(3),
  `breakDuration` INT NOT NULL DEFAULT 0,
  `totalHours` DECIMAL(5, 2),
  `status` VARCHAR(191) NOT NULL DEFAULT 'present',
  `notes` VARCHAR(191),
  `employeeId` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeaveRequest
CREATE TABLE IF NOT EXISTS `leave_requests` (
  `id` VARCHAR(191) PRIMARY KEY,
  `type` VARCHAR(191) NOT NULL,
  `startDate` DATE NOT NULL,
  `endDate` DATE NOT NULL,
  `days` INT NOT NULL,
  `reason` TEXT,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `approvedBy` VARCHAR(191),
  `approvedAt` DATETIME(3),
  `rejectionReason` TEXT,
  `employeeId` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeaveConfiguration
CREATE TABLE IF NOT EXISTS `leave_configurations` (
  `id` VARCHAR(191) PRIMARY KEY,
  `companyId` VARCHAR(191) NOT NULL UNIQUE,
  `annualLeaveAccrualRate` DECIMAL(4, 2) NOT NULL DEFAULT 2.5,
  `annualLeaveMaxBalance` DECIMAL(5, 2),
  `medicalCertLimit` INT NOT NULL DEFAULT 10,
  `medicalNonCertLimit` INT NOT NULL DEFAULT 5,
  `compOffEnabled` BOOLEAN NOT NULL DEFAULT 1,
  `compOffValidityDays` INT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeaveType
CREATE TABLE IF NOT EXISTS `leave_types` (
  `id` VARCHAR(191) PRIMARY KEY,
  `companyId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `limit` INT,
  `limitPeriod` VARCHAR(191) NOT NULL DEFAULT 'year',
  `requiresApproval` BOOLEAN NOT NULL DEFAULT 1,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `order` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payroll
CREATE TABLE IF NOT EXISTS `payrolls` (
  `id` VARCHAR(191) PRIMARY KEY,
  `month` INT NOT NULL,
  `year` INT NOT NULL,
  `basicSalary` DECIMAL(10, 2) NOT NULL,
  `allowances` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `deductions` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `netSalary` DECIMAL(10, 2) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `paidAt` DATETIME(3),
  `notes` TEXT,
  `employeeId` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `exchangeRate` DECIMAL(10, 6),
  `overtimeHours` DECIMAL(10, 2),
  `overtimePay` DECIMAL(10, 2),
  `bonus` DECIMAL(10, 2),
  `commission` DECIMAL(10, 2),
  `grossSalary` DECIMAL(10, 2),
  `taxAmount` DECIMAL(10, 2),
  `insuranceAmount` DECIMAL(10, 2),
  `otherDeductions` DECIMAL(10, 2),
  `housingAllowance` DECIMAL(10, 2),
  `transportAllowance` DECIMAL(10, 2),
  `medicalAllowance` DECIMAL(10, 2),
  `otherAllowances` DECIMAL(10, 2),
  `payrollTemplateId` VARCHAR(191),
  `countryCode` VARCHAR(191),
  `isScheduled` BOOLEAN NOT NULL DEFAULT 0,
  `scheduledAt` DATETIME(3),
  `isAutoProcessed` BOOLEAN NOT NULL DEFAULT 0,
  `autoProcessedAt` DATETIME(3),
  `isPaymentScheduled` BOOLEAN NOT NULL DEFAULT 0,
  `paymentScheduledAt` DATETIME(3),
  `isAutoPaid` BOOLEAN NOT NULL DEFAULT 0,
  `autoPaidAt` DATETIME(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PayrollTransaction
CREATE TABLE IF NOT EXISTS `payroll_transactions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `payrollId` VARCHAR(191) NOT NULL,
  `transactionType` VARCHAR(191) NOT NULL,
  `transactionId` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(10, 2),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CurrencyExchangeRate
CREATE TABLE IF NOT EXISTS `currency_exchange_rates` (
  `id` VARCHAR(191) PRIMARY KEY,
  `fromCurrency` VARCHAR(191) NOT NULL,
  `toCurrency` VARCHAR(191) NOT NULL,
  `rate` DECIMAL(10, 6) NOT NULL,
  `effectiveDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `source` VARCHAR(191),
  `companyId` VARCHAR(191),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Currency
CREATE TABLE IF NOT EXISTS `currencies` (
  `id` VARCHAR(191) PRIMARY KEY,
  `code` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `symbol` VARCHAR(191) NOT NULL,
  `country` VARCHAR(191),
  `countryCode` VARCHAR(191),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191),
  `isEnabled` BOOLEAN NOT NULL DEFAULT 1,
  `displayOrder` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PayrollConfiguration
CREATE TABLE IF NOT EXISTS `payroll_configurations` (
  `id` VARCHAR(191) PRIMARY KEY,
  `countryCode` VARCHAR(191) NOT NULL,
  `countryName` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191),
  `taxBrackets` JSON,
  `taxRate` DECIMAL(5, 2),
  `socialSecurityRate` DECIMAL(5, 2),
  `insuranceRate` DECIMAL(5, 2),
  `standardHousingAllowance` DECIMAL(10, 2),
  `standardTransportAllowance` DECIMAL(10, 2),
  `standardMedicalAllowance` DECIMAL(10, 2),
  `standardWorkingHours` INT DEFAULT 40,
  `overtimeMultiplier` DECIMAL(5, 2) DEFAULT 1.5,
  `settings` JSON,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PayrollTemplate
CREATE TABLE IF NOT EXISTS `payroll_templates` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `countryCode` VARCHAR(191),
  `companyId` VARCHAR(191),
  `structure` JSON NOT NULL,
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Invoice
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` VARCHAR(191) PRIMARY KEY,
  `invoiceNumber` VARCHAR(191) NOT NULL UNIQUE,
  `companyId` VARCHAR(191) NOT NULL,
  `customerCompanyId` VARCHAR(191),
  `orderId` VARCHAR(191),
  `amount` DECIMAL(10, 2) NOT NULL,
  `tax` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `totalAmount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `dueDate` DATETIME(3) NOT NULL,
  `paidDate` DATETIME(3),
  `description` TEXT,
  `items` JSON,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payment
CREATE TABLE IF NOT EXISTS `payments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `invoiceId` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `method` VARCHAR(191) NOT NULL,
  `transactionId` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `paidAt` DATETIME(3),
  `notes` TEXT,
  `userId` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KanbanBoard
CREATE TABLE IF NOT EXISTS `kanban_boards` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191),
  `type` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `isPublic` BOOLEAN NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KanbanColumn
CREATE TABLE IF NOT EXISTS `kanban_columns` (
  `id` VARCHAR(191) PRIMARY KEY,
  `boardId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `order` INT NOT NULL,
  `color` VARCHAR(191),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KanbanCard
CREATE TABLE IF NOT EXISTS `kanban_cards` (
  `id` VARCHAR(191) PRIMARY KEY,
  `boardId` VARCHAR(191) NOT NULL,
  `columnId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `order` INT NOT NULL,
  `dueDate` DATETIME(3),
  `assignedToId` VARCHAR(191),
  `createdById` VARCHAR(191) NOT NULL,
  `metadata` JSON,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `deal` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dashboard
CREATE TABLE IF NOT EXISTS `dashboards` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191),
  `companyId` VARCHAR(191),
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `isTemplate` BOOLEAN NOT NULL DEFAULT 0,
  `layout` JSON,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DashboardWidget
CREATE TABLE IF NOT EXISTS `dashboard_widgets` (
  `id` VARCHAR(191) PRIMARY KEY,
  `dashboardId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191),
  `type` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `config` JSON NOT NULL,
  `position` JSON,
  `size` JSON,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ActivitySource
CREATE TABLE IF NOT EXISTS `activity_sources` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Status
CREATE TABLE IF NOT EXISTS `statuses` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `color` VARCHAR(191),
  `order` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CustomField
CREATE TABLE IF NOT EXISTS `custom_fields` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `label` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `entityType` VARCHAR(191) NOT NULL,
  `options` JSON,
  `isRequired` BOOLEAN NOT NULL DEFAULT 0,
  `order` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LeadCustomField
CREATE TABLE IF NOT EXISTS `lead_custom_fields` (
  `id` VARCHAR(191) PRIMARY KEY,
  `leadId` VARCHAR(191) NOT NULL,
  `customFieldId` VARCHAR(191) NOT NULL,
  `value` TEXT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContactCustomField
CREATE TABLE IF NOT EXISTS `contact_custom_fields` (
  `id` VARCHAR(191) PRIMARY KEY,
  `contactId` VARCHAR(191) NOT NULL,
  `customFieldId` VARCHAR(191) NOT NULL,
  `value` TEXT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AccountCustomField
CREATE TABLE IF NOT EXISTS `account_custom_fields` (
  `id` VARCHAR(191) PRIMARY KEY,
  `accountId` VARCHAR(191) NOT NULL,
  `customFieldId` VARCHAR(191) NOT NULL,
  `value` TEXT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DealCustomField
CREATE TABLE IF NOT EXISTS `deal_custom_fields` (
  `id` VARCHAR(191) PRIMARY KEY,
  `dealId` VARCHAR(191) NOT NULL,
  `customFieldId` VARCHAR(191) NOT NULL,
  `value` TEXT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- EmployeeCustomField
CREATE TABLE IF NOT EXISTS `employee_custom_fields` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `customFieldId` VARCHAR(191) NOT NULL,
  `value` TEXT,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ImportLog
CREATE TABLE IF NOT EXISTS `import_logs` (
  `id` VARCHAR(191) PRIMARY KEY,
  `entityType` VARCHAR(191) NOT NULL,
  `fileName` VARCHAR(191) NOT NULL,
  `totalRows` INT NOT NULL,
  `successRows` INT NOT NULL,
  `failedRows` INT NOT NULL,
  `errors` JSON,
  `status` VARCHAR(191) NOT NULL DEFAULT 'processing',
  `companyId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ExportLog
CREATE TABLE IF NOT EXISTS `export_logs` (
  `id` VARCHAR(191) PRIMARY KEY,
  `entityType` VARCHAR(191) NOT NULL,
  `fileName` VARCHAR(191) NOT NULL,
  `filters` JSON,
  `format` VARCHAR(191) NOT NULL DEFAULT 'xlsx',
  `status` VARCHAR(191) NOT NULL DEFAULT 'processing',
  `filePath` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- EditLog
CREATE TABLE IF NOT EXISTS `edit_logs` (
  `id` VARCHAR(191) PRIMARY KEY,
  `entityType` VARCHAR(191) NOT NULL,
  `entityId` VARCHAR(191) NOT NULL,
  `action` VARCHAR(191) NOT NULL,
  `fieldName` VARCHAR(191),
  `oldValue` TEXT,
  `newValue` TEXT,
  `changes` JSON,
  `ipAddress` VARCHAR(191),
  `userAgent` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notification
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(191) PRIMARY KEY,
  `title` VARCHAR(191) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'info',
  `category` VARCHAR(191) NOT NULL DEFAULT 'general',
  `priority` VARCHAR(191) NOT NULL DEFAULT 'normal',
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `isGlobal` BOOLEAN NOT NULL DEFAULT 0,
  `startDate` DATETIME(3),
  `endDate` DATETIME(3),
  `targetCompanyId` VARCHAR(191),
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ApiKey
CREATE TABLE IF NOT EXISTS `api_keys` (
  `id` VARCHAR(191) PRIMARY KEY,
  `keyHash` VARCHAR(191) NOT NULL UNIQUE,
  `plainKeyEncrypted` VARCHAR(191),
  `sKey` VARCHAR(191),
  `name` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `requestedById` VARCHAR(191) NOT NULL,
  `generatedById` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `expiresAt` DATETIME(3),
  `lastUsedAt` DATETIME(3),
  `requestDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `approvedAt` DATETIME(3),
  `revokedAt` DATETIME(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- JobRequisition
CREATE TABLE IF NOT EXISTS `job_requisitions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `title` VARCHAR(191) NOT NULL,
  `departmentId` VARCHAR(191),
  `designationId` VARCHAR(191),
  `jobProfileId` VARCHAR(191),
  `positionId` VARCHAR(191),
  `description` TEXT,
  `requirements` TEXT,
  `responsibilities` TEXT,
  `location` VARCHAR(191),
  `employmentType` VARCHAR(191),
  `salaryRangeMin` DECIMAL(10, 2),
  `salaryRangeMax` DECIMAL(10, 2),
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `priority` VARCHAR(191) NOT NULL DEFAULT 'normal',
  `numberOfOpenings` INT NOT NULL DEFAULT 1,
  `filledPositions` INT NOT NULL DEFAULT 0,
  `hiringManagerId` VARCHAR(191),
  `recruiterId` VARCHAR(191),
  `postedDate` DATETIME(3),
  `closedDate` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- JobPosting
CREATE TABLE IF NOT EXISTS `job_postings` (
  `id` VARCHAR(191) PRIMARY KEY,
  `requisitionId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `location` VARCHAR(191),
  `employmentType` VARCHAR(191),
  `salaryRange` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `publishDate` DATETIME(3),
  `closeDate` DATETIME(3),
  `postingChannels` JSON,
  `externalUrl` VARCHAR(191),
  `views` INT NOT NULL DEFAULT 0,
  `applications` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Candidate
CREATE TABLE IF NOT EXISTS `candidates` (
  `id` VARCHAR(191) PRIMARY KEY,
  `firstName` VARCHAR(191) NOT NULL,
  `lastName` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191),
  `mobile` VARCHAR(191),
  `address` VARCHAR(191),
  `city` VARCHAR(191),
  `state` VARCHAR(191),
  `country` VARCHAR(191),
  `zipCode` VARCHAR(191),
  `linkedinUrl` VARCHAR(191),
  `portfolioUrl` VARCHAR(191),
  `resumeUrl` VARCHAR(191),
  `coverLetterUrl` VARCHAR(191),
  `source` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'new',
  `rating` INT,
  `notes` TEXT,
  `tags` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Application
CREATE TABLE IF NOT EXISTS `applications` (
  `id` VARCHAR(191) PRIMARY KEY,
  `requisitionId` VARCHAR(191) NOT NULL,
  `postingId` VARCHAR(191),
  `candidateId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'applied',
  `stage` VARCHAR(191),
  `source` VARCHAR(191),
  `resumeUrl` VARCHAR(191),
  `coverLetterUrl` VARCHAR(191),
  `notes` TEXT,
  `rating` INT,
  `appliedDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `offer` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Interview
CREATE TABLE IF NOT EXISTS `interviews` (
  `id` VARCHAR(191) PRIMARY KEY,
  `applicationId` VARCHAR(191) NOT NULL,
  `candidateId` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `stage` VARCHAR(191),
  `scheduledAt` DATETIME(3) NOT NULL,
  `duration` INT,
  `location` VARCHAR(191),
  `interviewers` JSON,
  `status` VARCHAR(191) NOT NULL DEFAULT 'scheduled',
  `feedback` TEXT,
  `rating` INT,
  `recommendation` VARCHAR(191),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- InterviewFeedback
CREATE TABLE IF NOT EXISTS `interview_feedbacks` (
  `id` VARCHAR(191) PRIMARY KEY,
  `interviewId` VARCHAR(191) NOT NULL,
  `interviewerId` VARCHAR(191) NOT NULL,
  `rating` INT NOT NULL,
  `feedback` TEXT,
  `strengths` TEXT,
  `weaknesses` TEXT,
  `recommendation` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Offer
CREATE TABLE IF NOT EXISTS `offers` (
  `id` VARCHAR(191) PRIMARY KEY,
  `applicationId` VARCHAR(191) NOT NULL UNIQUE,
  `candidateId` VARCHAR(191) NOT NULL,
  `position` VARCHAR(191) NOT NULL,
  `departmentId` VARCHAR(191),
  `designationId` VARCHAR(191),
  `startDate` DATETIME(3) NOT NULL,
  `salary` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `benefits` JSON,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `offerDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `expiryDate` DATETIME(3),
  `sentDate` DATETIME(3),
  `acceptedDate` DATETIME(3),
  `rejectedDate` DATETIME(3),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `employeeId` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OnboardingPlan
CREATE TABLE IF NOT EXISTS `onboarding_plans` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `departmentId` VARCHAR(191),
  `designationId` VARCHAR(191),
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OnboardingTask
CREATE TABLE IF NOT EXISTS `onboarding_tasks` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'task',
  `assigneeType` VARCHAR(191) NOT NULL DEFAULT 'employee',
  `assigneeId` VARCHAR(191),
  `dueDays` INT,
  `isRequired` BOOLEAN NOT NULL DEFAULT 1,
  `order` INT NOT NULL DEFAULT 0,
  `formId` VARCHAR(191),
  `documentTemplateId` VARCHAR(191),
  `trainingId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OnboardingInstance
CREATE TABLE IF NOT EXISTS `onboarding_instances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `planId` VARCHAR(191) NOT NULL,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3),
  `status` VARCHAR(191) NOT NULL DEFAULT 'in_progress',
  `progress` INT NOT NULL DEFAULT 0,
  `buddyId` VARCHAR(191),
  `managerId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OnboardingTaskInstance
CREATE TABLE IF NOT EXISTS `onboarding_task_instances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `instanceId` VARCHAR(191) NOT NULL,
  `taskId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `completedAt` DATETIME(3),
  `notes` TEXT,
  `assigneeId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OnboardingDocument
CREATE TABLE IF NOT EXISTS `onboarding_documents` (
  `id` VARCHAR(191) PRIMARY KEY,
  `instanceId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `fileUrl` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `submittedAt` DATETIME(3),
  `verifiedAt` DATETIME(3),
  `verifiedBy` VARCHAR(191),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OffboardingPlan
CREATE TABLE IF NOT EXISTS `offboarding_plans` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OffboardingTask
CREATE TABLE IF NOT EXISTS `offboarding_tasks` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'task',
  `assigneeType` VARCHAR(191) NOT NULL DEFAULT 'hr',
  `assigneeId` VARCHAR(191),
  `dueDays` INT,
  `isRequired` BOOLEAN NOT NULL DEFAULT 1,
  `order` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OffboardingInstance
CREATE TABLE IF NOT EXISTS `offboarding_instances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `planId` VARCHAR(191) NOT NULL,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `lastWorkingDate` DATETIME(3) NOT NULL,
  `reason` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'in_progress',
  `progress` INT NOT NULL DEFAULT 0,
  `exitInterviewCompleted` BOOLEAN NOT NULL DEFAULT 0,
  `exitInterviewNotes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OffboardingTaskInstance
CREATE TABLE IF NOT EXISTS `offboarding_task_instances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `instanceId` VARCHAR(191) NOT NULL,
  `taskId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `completedAt` DATETIME(3),
  `notes` TEXT,
  `assigneeId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PerformanceCycle
CREATE TABLE IF NOT EXISTS `performance_cycles` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `type` VARCHAR(191) NOT NULL DEFAULT 'annual',
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PerformanceReview
CREATE TABLE IF NOT EXISTS `performance_reviews` (
  `id` VARCHAR(191) PRIMARY KEY,
  `cycleId` VARCHAR(191) NOT NULL,
  `employeeId` VARCHAR(191) NOT NULL,
  `reviewerId` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `overallRating` DECIMAL(3, 2),
  `selfRating` DECIMAL(3, 2),
  `managerRating` DECIMAL(3, 2),
  `peerRatings` JSON,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3),
  `submittedAt` DATETIME(3),
  `completedAt` DATETIME(3),
  `feedback` TEXT,
  `strengths` TEXT,
  `weaknesses` TEXT,
  `developmentPlan` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Competency
CREATE TABLE IF NOT EXISTS `competencies` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `category` VARCHAR(191),
  `level` INT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PerformanceReviewCompetency
CREATE TABLE IF NOT EXISTS `performance_review_competencies` (
  `id` VARCHAR(191) PRIMARY KEY,
  `reviewId` VARCHAR(191) NOT NULL,
  `competencyId` VARCHAR(191) NOT NULL,
  `rating` DECIMAL(3, 2) NOT NULL,
  `comments` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Goal
CREATE TABLE IF NOT EXISTS `goals` (
  `id` VARCHAR(191) PRIMARY KEY,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'individual',
  `category` VARCHAR(191),
  `targetValue` DECIMAL(10, 2),
  `currentValue` DECIMAL(10, 2) DEFAULT 0,
  `unit` VARCHAR(191),
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'not_started',
  `progress` INT NOT NULL DEFAULT 0,
  `priority` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `isPublic` BOOLEAN NOT NULL DEFAULT 0,
  `employeeId` VARCHAR(191),
  `teamId` VARCHAR(191),
  `cycleId` VARCHAR(191),
  `reviewId` VARCHAR(191),
  `parentGoalId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- GoalUpdate
CREATE TABLE IF NOT EXISTS `goal_updates` (
  `id` VARCHAR(191) PRIMARY KEY,
  `goalId` VARCHAR(191) NOT NULL,
  `currentValue` DECIMAL(10, 2),
  `progress` INT,
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- GoalCheckIn
CREATE TABLE IF NOT EXISTS `goal_check_ins` (
  `id` VARCHAR(191) PRIMARY KEY,
  `goalId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'on_track',
  `progress` INT NOT NULL,
  `notes` TEXT,
  `nextSteps` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Course
CREATE TABLE IF NOT EXISTS `courses` (
  `id` VARCHAR(191) PRIMARY KEY,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `category` VARCHAR(191),
  `level` VARCHAR(191),
  `duration` INT,
  `language` VARCHAR(191) DEFAULT 'en',
  `thumbnailUrl` VARCHAR(191),
  `isPublished` BOOLEAN NOT NULL DEFAULT 0,
  `isMandatory` BOOLEAN NOT NULL DEFAULT 0,
  `passingScore` INT,
  `maxAttempts` INT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CourseModule
CREATE TABLE IF NOT EXISTS `course_modules` (
  `id` VARCHAR(191) PRIMARY KEY,
  `courseId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `order` INT NOT NULL DEFAULT 0,
  `duration` INT,
  `contentType` VARCHAR(191) NOT NULL DEFAULT 'video',
  `contentUrl` VARCHAR(191),
  `contentText` TEXT,
  `isRequired` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Enrollment
CREATE TABLE IF NOT EXISTS `enrollments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `courseId` VARCHAR(191) NOT NULL,
  `employeeId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'enrolled',
  `progress` INT NOT NULL DEFAULT 0,
  `enrolledAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `startedAt` DATETIME(3),
  `completedAt` DATETIME(3),
  `score` DECIMAL(5, 2),
  `attempts` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `certificate` VARCHAR(191)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ModuleProgress
CREATE TABLE IF NOT EXISTS `module_progresses` (
  `id` VARCHAR(191) PRIMARY KEY,
  `enrollmentId` VARCHAR(191) NOT NULL,
  `moduleId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'not_started',
  `progress` INT NOT NULL DEFAULT 0,
  `startedAt` DATETIME(3),
  `completedAt` DATETIME(3),
  `timeSpent` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quiz
CREATE TABLE IF NOT EXISTS `quizzes` (
  `id` VARCHAR(191) PRIMARY KEY,
  `moduleId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `passingScore` INT NOT NULL DEFAULT 70,
  `timeLimit` INT,
  `maxAttempts` INT NOT NULL DEFAULT 3,
  `order` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- QuizQuestion
CREATE TABLE IF NOT EXISTS `quiz_questions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `quizId` VARCHAR(191) NOT NULL,
  `question` TEXT NOT NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'multiple_choice',
  `options` JSON,
  `correctAnswer` TEXT,
  `points` INT NOT NULL DEFAULT 1,
  `order` INT NOT NULL DEFAULT 0,
  `explanation` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- QuizAttempt
CREATE TABLE IF NOT EXISTS `quiz_attempts` (
  `id` VARCHAR(191) PRIMARY KEY,
  `quizId` VARCHAR(191) NOT NULL,
  `enrollmentId` VARCHAR(191) NOT NULL,
  `score` DECIMAL(5, 2),
  `percentage` DECIMAL(5, 2),
  `passed` BOOLEAN,
  `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `completedAt` DATETIME(3),
  `timeSpent` INT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- QuizAnswer
CREATE TABLE IF NOT EXISTS `quiz_answers` (
  `id` VARCHAR(191) PRIMARY KEY,
  `attemptId` VARCHAR(191) NOT NULL,
  `questionId` VARCHAR(191) NOT NULL,
  `answer` TEXT NOT NULL,
  `isCorrect` BOOLEAN,
  `points` DECIMAL(5, 2),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Certificate
CREATE TABLE IF NOT EXISTS `certificates` (
  `id` VARCHAR(191) PRIMARY KEY,
  `enrollmentId` VARCHAR(191) NOT NULL UNIQUE,
  `courseId` VARCHAR(191) NOT NULL,
  `employeeId` VARCHAR(191) NOT NULL,
  `certificateNumber` VARCHAR(191) NOT NULL UNIQUE,
  `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `expiryDate` DATETIME(3),
  `pdfUrl` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SuccessionPlan
CREATE TABLE IF NOT EXISTS `succession_plans` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `positionId` VARCHAR(191),
  `employeeId` VARCHAR(191),
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `priority` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SuccessionCandidate
CREATE TABLE IF NOT EXISTS `succession_candidates` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `employeeId` VARCHAR(191) NOT NULL,
  `readiness` VARCHAR(191) NOT NULL DEFAULT 'low',
  `potential` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `risk` VARCHAR(191) NOT NULL DEFAULT 'low',
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DevelopmentPlan
CREATE TABLE IF NOT EXISTS `development_plans` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'career',
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `progress` INT NOT NULL DEFAULT 0,
  `successionPlanId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DevelopmentActivity
CREATE TABLE IF NOT EXISTS `development_activities` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'training',
  `status` VARCHAR(191) NOT NULL DEFAULT 'not_started',
  `startDate` DATETIME(3),
  `endDate` DATETIME(3),
  `completedAt` DATETIME(3),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DevelopmentMilestone
CREATE TABLE IF NOT EXISTS `development_milestones` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `targetDate` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `achievedAt` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mentorship
CREATE TABLE IF NOT EXISTS `mentorships` (
  `id` VARCHAR(191) PRIMARY KEY,
  `mentorId` VARCHAR(191) NOT NULL,
  `menteeId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'active',
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3),
  `goals` TEXT,
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- MentorshipSession
CREATE TABLE IF NOT EXISTS `mentorship_sessions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `mentorshipId` VARCHAR(191) NOT NULL,
  `scheduledAt` DATETIME(3) NOT NULL,
  `duration` INT,
  `status` VARCHAR(191) NOT NULL DEFAULT 'scheduled',
  `completedAt` DATETIME(3),
  `notes` TEXT,
  `feedback` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CompensationPlan
CREATE TABLE IF NOT EXISTS `compensation_plans` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'variable_pay',
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `eligibilityCriteria` JSON,
  `calculationMethod` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CompensationComponent
CREATE TABLE IF NOT EXISTS `compensation_components` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL,
  `calculationMethod` VARCHAR(191),
  `formula` TEXT,
  `order` INT NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CompensationAllocation
CREATE TABLE IF NOT EXISTS `compensation_allocations` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `componentId` VARCHAR(191),
  `employeeId` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `percentage` DECIMAL(5, 2),
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `approvedAt` DATETIME(3),
  `paidAt` DATETIME(3),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- StockOption
CREATE TABLE IF NOT EXISTS `stock_options` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `grantDate` DATETIME(3) NOT NULL,
  `vestingDate` DATETIME(3) NOT NULL,
  `exerciseDate` DATETIME(3),
  `numberOfShares` INT NOT NULL,
  `exercisePrice` DECIMAL(10, 2) NOT NULL,
  `currentPrice` DECIMAL(10, 2),
  `status` VARCHAR(191) NOT NULL DEFAULT 'granted',
  `expiryDate` DATETIME(3),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TotalRewardsStatement
CREATE TABLE IF NOT EXISTS `total_rewards_statements` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `year` INT NOT NULL,
  `period` VARCHAR(191),
  `baseSalary` DECIMAL(10, 2) NOT NULL,
  `variablePay` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `benefits` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `totalRewards` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `breakdown` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `generatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Shift
CREATE TABLE IF NOT EXISTS `shifts` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191),
  `startTime` DATETIME(3) NOT NULL,
  `endTime` DATETIME(3) NOT NULL,
  `breakDuration` INT NOT NULL DEFAULT 0,
  `isNightShift` BOOLEAN NOT NULL DEFAULT 0,
  `isFlexible` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Roster
CREATE TABLE IF NOT EXISTS `rosters` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `periodStart` DATETIME(3) NOT NULL,
  `periodEnd` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `departmentId` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- RosterShift
CREATE TABLE IF NOT EXISTS `roster_shifts` (
  `id` VARCHAR(191) PRIMARY KEY,
  `rosterId` VARCHAR(191) NOT NULL,
  `shiftId` VARCHAR(191) NOT NULL,
  `employeeId` VARCHAR(191) NOT NULL,
  `date` DATE NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'scheduled',
  `swappedWith` VARCHAR(191),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TimeTracking
CREATE TABLE IF NOT EXISTS `time_tracking` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `projectId` VARCHAR(191),
  `taskId` VARCHAR(191),
  `date` DATE NOT NULL,
  `startTime` DATETIME(3) NOT NULL,
  `endTime` DATETIME(3),
  `duration` INT,
  `breakDuration` INT NOT NULL DEFAULT 0,
  `description` TEXT,
  `billable` BOOLEAN NOT NULL DEFAULT 0,
  `approved` BOOLEAN NOT NULL DEFAULT 0,
  `approvedBy` VARCHAR(191),
  `approvedAt` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Position
CREATE TABLE IF NOT EXISTS `positions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `code` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `jobProfileId` VARCHAR(191),
  `departmentId` VARCHAR(191),
  `costCenterId` VARCHAR(191),
  `reportsToId` VARCHAR(191),
  `employeeId` VARCHAR(191) UNIQUE,
  `status` VARCHAR(191) NOT NULL DEFAULT 'vacant',
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `startDate` DATETIME(3),
  `endDate` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- JobProfile
CREATE TABLE IF NOT EXISTS `job_profiles` (
  `id` VARCHAR(191) PRIMARY KEY,
  `code` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `requirements` TEXT,
  `responsibilities` TEXT,
  `qualifications` TEXT,
  `experienceLevel` VARCHAR(191),
  `salaryRangeMin` DECIMAL(10, 2),
  `salaryRangeMax` DECIMAL(10, 2),
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CostCenter
CREATE TABLE IF NOT EXISTS `cost_centers` (
  `id` VARCHAR(191) PRIMARY KEY,
  `code` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `parentId` VARCHAR(191),
  `managerId` VARCHAR(191),
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OrganizationalUnit
CREATE TABLE IF NOT EXISTS `organizational_units` (
  `id` VARCHAR(191) PRIMARY KEY,
  `code` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'department',
  `parentId` VARCHAR(191),
  `managerId` VARCHAR(191),
  `description` TEXT,
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- WorkforcePlan
CREATE TABLE IF NOT EXISTS `workforce_plans` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'strategic',
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `scenario` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- WorkforcePlanPosition
CREATE TABLE IF NOT EXISTS `workforce_plan_positions` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `positionId` VARCHAR(191),
  `jobProfileId` VARCHAR(191),
  `departmentId` VARCHAR(191),
  `currentHeadcount` INT NOT NULL DEFAULT 0,
  `plannedHeadcount` INT NOT NULL,
  `gap` INT NOT NULL,
  `quarter` INT,
  `year` INT NOT NULL,
  `reason` TEXT,
  `priority` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- WorkforceBudget
CREATE TABLE IF NOT EXISTS `workforce_budgets` (
  `id` VARCHAR(191) PRIMARY KEY,
  `planId` VARCHAR(191) NOT NULL,
  `category` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(15, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `quarter` INT,
  `year` INT NOT NULL,
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PeopleAnalyticsReport
CREATE TABLE IF NOT EXISTS `people_analytics_reports` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `filters` JSON,
  `metrics` JSON,
  `data` JSON,
  `chartConfig` JSON,
  `isPublic` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PeopleAnalyticsDashboard
CREATE TABLE IF NOT EXISTS `people_analytics_dashboards` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `layout` JSON,
  `isDefault` BOOLEAN NOT NULL DEFAULT 0,
  `isPublic` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PeopleAnalyticsWidget
CREATE TABLE IF NOT EXISTS `people_analytics_widgets` (
  `id` VARCHAR(191) PRIMARY KEY,
  `dashboardId` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `config` JSON NOT NULL,
  `position` JSON,
  `size` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- EmployeeJourney
CREATE TABLE IF NOT EXISTS `employee_journeys` (
  `id` VARCHAR(191) PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `trigger` VARCHAR(191) NOT NULL DEFAULT 'manual',
  `isActive` BOOLEAN NOT NULL DEFAULT 1,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- EmployeeJourneyStep
CREATE TABLE IF NOT EXISTS `employee_journey_steps` (
  `id` VARCHAR(191) PRIMARY KEY,
  `journeyId` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `type` VARCHAR(191) NOT NULL DEFAULT 'task',
  `order` INT NOT NULL DEFAULT 0,
  `dueDays` INT,
  `isRequired` BOOLEAN NOT NULL DEFAULT 1,
  `assigneeType` VARCHAR(191),
  `action` VARCHAR(191),
  `config` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- EmployeeJourneyInstance
CREATE TABLE IF NOT EXISTS `employee_journey_instances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `journeyId` VARCHAR(191) NOT NULL,
  `employeeId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'in_progress',
  `progress` INT NOT NULL DEFAULT 0,
  `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `completedAt` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- EmployeeJourneyStepInstance
CREATE TABLE IF NOT EXISTS `employee_journey_step_instances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `instanceId` VARCHAR(191) NOT NULL,
  `stepId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `completedAt` DATETIME(3),
  `notes` TEXT,
  `data` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ServiceRequest
CREATE TABLE IF NOT EXISTS `service_requests` (
  `id` VARCHAR(191) PRIMARY KEY,
  `ticketNumber` VARCHAR(191) NOT NULL UNIQUE,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT,
  `category` VARCHAR(191) NOT NULL,
  `priority` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `status` VARCHAR(191) NOT NULL DEFAULT 'open',
  `employeeId` VARCHAR(191),
  `userId` VARCHAR(191),
  `assignedToId` VARCHAR(191),
  `resolvedAt` DATETIME(3),
  `closedAt` DATETIME(3),
  `resolution` TEXT,
  `rating` INT,
  `feedback` TEXT,
  `attachments` JSON,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ServiceRequestComment
CREATE TABLE IF NOT EXISTS `service_request_comments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `requestId` VARCHAR(191) NOT NULL,
  `comment` TEXT NOT NULL,
  `isInternal` BOOLEAN NOT NULL DEFAULT 0,
  `userId` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ServiceRequestHistory
CREATE TABLE IF NOT EXISTS `service_request_history` (
  `id` VARCHAR(191) PRIMARY KEY,
  `requestId` VARCHAR(191) NOT NULL,
  `action` VARCHAR(191) NOT NULL,
  `oldValue` VARCHAR(191),
  `newValue` VARCHAR(191),
  `userId` VARCHAR(191),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KnowledgeBase
CREATE TABLE IF NOT EXISTS `knowledge_base` (
  `id` VARCHAR(191) PRIMARY KEY,
  `title` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `category` VARCHAR(191) NOT NULL,
  `tags` JSON,
  `views` INT NOT NULL DEFAULT 0,
  `helpful` INT NOT NULL DEFAULT 0,
  `notHelpful` INT NOT NULL DEFAULT 0,
  `isPublished` BOOLEAN NOT NULL DEFAULT 0,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TravelRequest
CREATE TABLE IF NOT EXISTS `travel_requests` (
  `id` VARCHAR(191) PRIMARY KEY,
  `employeeId` VARCHAR(191) NOT NULL,
  `purpose` VARCHAR(191) NOT NULL,
  `destination` VARCHAR(191) NOT NULL,
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3) NOT NULL,
  `travelType` VARCHAR(191) NOT NULL DEFAULT 'domestic',
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `approvedBy` VARCHAR(191),
  `approvedAt` DATETIME(3),
  `rejectionReason` TEXT,
  `estimatedCost` DECIMAL(10, 2),
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TravelExpense
CREATE TABLE IF NOT EXISTS `travel_expenses` (
  `id` VARCHAR(191) PRIMARY KEY,
  `requestId` VARCHAR(191) NOT NULL,
  `category` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `receiptUrl` VARCHAR(191),
  `date` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `approvedBy` VARCHAR(191),
  `approvedAt` DATETIME(3),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TravelAdvance
CREATE TABLE IF NOT EXISTS `travel_advances` (
  `id` VARCHAR(191) PRIMARY KEY,
  `requestId` VARCHAR(191) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `approvedBy` VARCHAR(191),
  `approvedAt` DATETIME(3),
  `paidAt` DATETIME(3),
  `settledAt` DATETIME(3),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContingentWorker
CREATE TABLE IF NOT EXISTS `contingent_workers` (
  `id` VARCHAR(191) PRIMARY KEY,
  `firstName` VARCHAR(191) NOT NULL,
  `lastName` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191),
  `workerType` VARCHAR(191) NOT NULL DEFAULT 'contractor',
  `companyName` VARCHAR(191),
  `startDate` DATETIME(3) NOT NULL,
  `endDate` DATETIME(3),
  `status` VARCHAR(191) NOT NULL DEFAULT 'active',
  `hourlyRate` DECIMAL(10, 2),
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `departmentId` VARCHAR(191),
  `designationId` VARCHAR(191),
  `projectId` VARCHAR(191),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContingentTimesheet
CREATE TABLE IF NOT EXISTS `contingent_timesheets` (
  `id` VARCHAR(191) PRIMARY KEY,
  `workerId` VARCHAR(191) NOT NULL,
  `weekStartDate` DATE NOT NULL,
  `weekEndDate` DATE NOT NULL,
  `totalHours` DECIMAL(10, 2) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
  `submittedAt` DATETIME(3),
  `approvedBy` VARCHAR(191),
  `approvedAt` DATETIME(3),
  `rejectionReason` TEXT,
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContingentTimesheetEntry
CREATE TABLE IF NOT EXISTS `contingent_timesheet_entries` (
  `id` VARCHAR(191) PRIMARY KEY,
  `timesheetId` VARCHAR(191) NOT NULL,
  `date` DATE NOT NULL,
  `hours` DECIMAL(5, 2) NOT NULL,
  `projectId` VARCHAR(191),
  `task` VARCHAR(191),
  `companyId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ContingentPayment
CREATE TABLE IF NOT EXISTS `contingent_payments` (
  `id` VARCHAR(191) PRIMARY KEY,
  `workerId` VARCHAR(191) NOT NULL,
  `timesheetId` VARCHAR(191),
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(191) NOT NULL DEFAULT 'AED',
  `periodStart` DATETIME(3) NOT NULL,
  `periodEnd` DATETIME(3) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `processedAt` DATETIME(3),
  `paidAt` DATETIME(3),
  `paymentMethod` VARCHAR(191),
  `transactionId` VARCHAR(191),
  `notes` TEXT,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SAVEPOINT sp_all_tables_created;

-- =============================================================================
-- CREATE INDEXES
-- =============================================================================

CREATE INDEX IF NOT EXISTS `companies_slug_idx` ON `companies` (`slug`);
CREATE INDEX IF NOT EXISTS `companies_email_idx` ON `companies` (`email`);
CREATE INDEX IF NOT EXISTS `users_compId_idx` ON `users` (`companyId`);
CREATE INDEX IF NOT EXISTS `users_email_idx` ON `users` (`email`);
CREATE INDEX IF NOT EXISTS `users_googleId_idx` ON `users` (`googleId`);
CREATE INDEX IF NOT EXISTS `sessions_usrId_idx` ON `sessions` (`userId`);
CREATE INDEX IF NOT EXISTS `sessions_token_idx` ON `sessions` (`token`);
CREATE INDEX IF NOT EXISTS `sessions_isActive_idx` ON `sessions` (`isActive`);
CREATE INDEX IF NOT EXISTS `sessions_lastActi_idx` ON `sessions` (`lastActivityAt`);
CREATE INDEX IF NOT EXISTS `roles_compId_idx` ON `roles` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `roles_compId_slug_uniq` ON `roles` (`companyId`, `slug`);
CREATE INDEX IF NOT EXISTS `role_permissions_roleId_idx` ON `role_permissions` (`roleId`);
CREATE UNIQUE INDEX IF NOT EXISTS `role_permissions_roleId_permissi_uniq` ON `role_permissions` (`roleId`, `permissionId`);
CREATE INDEX IF NOT EXISTS `user_permissions_usrId_idx` ON `user_permissions` (`userId`);
CREATE UNIQUE INDEX IF NOT EXISTS `user_permissions_usrId_permissi_uniq` ON `user_permissions` (`userId`, `permissionId`);
CREATE INDEX IF NOT EXISTS `company_admin_permissions_compId_idx` ON `company_admin_permissions` (`companyId`);
CREATE INDEX IF NOT EXISTS `company_admin_permissions_adminId_idx` ON `company_admin_permissions` (`adminId`);
CREATE UNIQUE INDEX IF NOT EXISTS `company_admin_permissions_compId_adminId_permissi_uniq` ON `company_admin_permissions` (`companyId`, `adminId`, `permissionId`);
CREATE INDEX IF NOT EXISTS `leads_compId_idx` ON `leads` (`companyId`);
CREATE INDEX IF NOT EXISTS `leads_status_idx` ON `leads` (`status`);
CREATE INDEX IF NOT EXISTS `leads_crBy_idx` ON `leads` (`createdById`);
CREATE INDEX IF NOT EXISTS `leads_score_idx` ON `leads` (`score`);
CREATE INDEX IF NOT EXISTS `leads_email_idx` ON `leads` (`email`);
CREATE INDEX IF NOT EXISTS `leads_nextFoll_idx` ON `leads` (`nextFollowUpDate`);
CREATE INDEX IF NOT EXISTS `lead_delegations_leadId_idx` ON `lead_delegations` (`leadId`);
CREATE INDEX IF NOT EXISTS `lead_delegations_usrId_idx` ON `lead_delegations` (`userId`);
CREATE UNIQUE INDEX IF NOT EXISTS `lead_delegations_leadId_usrId_uniq` ON `lead_delegations` (`leadId`, `userId`);
CREATE INDEX IF NOT EXISTS `lead_followups_leadId_idx` ON `lead_followups` (`leadId`);
CREATE INDEX IF NOT EXISTS `lead_followups_compId_idx` ON `lead_followups` (`companyId`);
CREATE INDEX IF NOT EXISTS `lead_followups_status_idx` ON `lead_followups` (`status`);
CREATE INDEX IF NOT EXISTS `lead_followups_schedule_idx` ON `lead_followups` (`scheduledAt`);
CREATE INDEX IF NOT EXISTS `lead_followups_crBy_idx` ON `lead_followups` (`createdById`);
CREATE INDEX IF NOT EXISTS `contacts_compId_idx` ON `contacts` (`companyId`);
CREATE INDEX IF NOT EXISTS `contacts_email_idx` ON `contacts` (`email`);
CREATE INDEX IF NOT EXISTS `contacts_accId_idx` ON `contacts` (`accountId`);
CREATE INDEX IF NOT EXISTS `contacts_nextFoll_idx` ON `contacts` (`nextFollowUpDate`);
CREATE INDEX IF NOT EXISTS `accounts_compId_idx` ON `accounts` (`companyId`);
CREATE INDEX IF NOT EXISTS `accounts_name_idx` ON `accounts` (`name`);
CREATE INDEX IF NOT EXISTS `accounts_parentAc_idx` ON `accounts` (`parentAccountId`);
CREATE INDEX IF NOT EXISTS `accounts_nextFoll_idx` ON `accounts` (`nextFollowUpDate`);
CREATE INDEX IF NOT EXISTS `deals_compId_idx` ON `deals` (`companyId`);
CREATE INDEX IF NOT EXISTS `deals_stage_idx` ON `deals` (`stage`);
CREATE INDEX IF NOT EXISTS `deals_assigned_idx` ON `deals` (`assignedToId`);
CREATE INDEX IF NOT EXISTS `deals_expected_idx` ON `deals` (`expectedCloseDate`);
CREATE INDEX IF NOT EXISTS `deals_forecast_idx` ON `deals` (`forecastCategory`);
CREATE INDEX IF NOT EXISTS `activities_compId_idx` ON `activities` (`companyId`);
CREATE INDEX IF NOT EXISTS `activities_usrId_idx` ON `activities` (`userId`);
CREATE INDEX IF NOT EXISTS `activities_type_idx` ON `activities` (`type`);
CREATE INDEX IF NOT EXISTS `activities_status_idx` ON `activities` (`status`);
CREATE INDEX IF NOT EXISTS `activities_dueDate_idx` ON `activities` (`dueDate`);
CREATE INDEX IF NOT EXISTS `activities_reminder_idx` ON `activities` (`reminderDate`);
CREATE INDEX IF NOT EXISTS `tags_compId_idx` ON `tags` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `tags_compId_name_uniq` ON `tags` (`companyId`, `name`);
CREATE INDEX IF NOT EXISTS `lead_tags_leadId_idx` ON `lead_tags` (`leadId`);
CREATE INDEX IF NOT EXISTS `lead_tags_tagId_idx` ON `lead_tags` (`tagId`);
CREATE UNIQUE INDEX IF NOT EXISTS `lead_tags_leadId_tagId_uniq` ON `lead_tags` (`leadId`, `tagId`);
CREATE INDEX IF NOT EXISTS `contact_tags_contId_idx` ON `contact_tags` (`contactId`);
CREATE INDEX IF NOT EXISTS `contact_tags_tagId_idx` ON `contact_tags` (`tagId`);
CREATE UNIQUE INDEX IF NOT EXISTS `contact_tags_contId_tagId_uniq` ON `contact_tags` (`contactId`, `tagId`);
CREATE INDEX IF NOT EXISTS `account_tags_accId_idx` ON `account_tags` (`accountId`);
CREATE INDEX IF NOT EXISTS `account_tags_tagId_idx` ON `account_tags` (`tagId`);
CREATE UNIQUE INDEX IF NOT EXISTS `account_tags_accId_tagId_uniq` ON `account_tags` (`accountId`, `tagId`);
CREATE INDEX IF NOT EXISTS `deal_tags_dealId_idx` ON `deal_tags` (`dealId`);
CREATE INDEX IF NOT EXISTS `deal_tags_tagId_idx` ON `deal_tags` (`tagId`);
CREATE UNIQUE INDEX IF NOT EXISTS `deal_tags_dealId_tagId_uniq` ON `deal_tags` (`dealId`, `tagId`);
CREATE INDEX IF NOT EXISTS `attachments_compId_idx` ON `attachments` (`companyId`);
CREATE INDEX IF NOT EXISTS `attachments_entityTy_entityId_idx` ON `attachments` (`entityType`, `entityId`);
CREATE INDEX IF NOT EXISTS `attachments_uploaded_idx` ON `attachments` (`uploadedById`);
CREATE INDEX IF NOT EXISTS `attachments_leadId_idx` ON `attachments` (`leadId`);
CREATE INDEX IF NOT EXISTS `attachments_contId_idx` ON `attachments` (`contactId`);
CREATE INDEX IF NOT EXISTS `attachments_accId_idx` ON `attachments` (`accountId`);
CREATE INDEX IF NOT EXISTS `attachments_dealId_idx` ON `attachments` (`dealId`);
CREATE INDEX IF NOT EXISTS `attachments_activity_idx` ON `attachments` (`activityId`);
CREATE INDEX IF NOT EXISTS `attachments_opportun_idx` ON `attachments` (`opportunityId`);
CREATE INDEX IF NOT EXISTS `attachments_salesOrd_idx` ON `attachments` (`salesOrderId`);
CREATE INDEX IF NOT EXISTS `attachments_caseId_idx` ON `attachments` (`caseId`);
CREATE INDEX IF NOT EXISTS `notes_compId_idx` ON `notes` (`companyId`);
CREATE INDEX IF NOT EXISTS `notes_entityTy_entityId_idx` ON `notes` (`entityType`, `entityId`);
CREATE INDEX IF NOT EXISTS `notes_crBy_idx` ON `notes` (`createdById`);
CREATE INDEX IF NOT EXISTS `notes_leadId_idx` ON `notes` (`leadId`);
CREATE INDEX IF NOT EXISTS `notes_contId_idx` ON `notes` (`contactId`);
CREATE INDEX IF NOT EXISTS `notes_accId_idx` ON `notes` (`accountId`);
CREATE INDEX IF NOT EXISTS `notes_dealId_idx` ON `notes` (`dealId`);
CREATE INDEX IF NOT EXISTS `email_templates_compId_idx` ON `email_templates` (`companyId`);
CREATE INDEX IF NOT EXISTS `email_templates_type_idx` ON `email_templates` (`type`);
CREATE INDEX IF NOT EXISTS `products_compId_idx` ON `products` (`companyId`);
CREATE INDEX IF NOT EXISTS `products_sku_idx` ON `products` (`sku`);
CREATE INDEX IF NOT EXISTS `products_category_idx` ON `products` (`category`);
CREATE INDEX IF NOT EXISTS `deal_products_dealId_idx` ON `deal_products` (`dealId`);
CREATE INDEX IF NOT EXISTS `deal_products_productI_idx` ON `deal_products` (`productId`);
CREATE INDEX IF NOT EXISTS `campaigns_compId_idx` ON `campaigns` (`companyId`);
CREATE INDEX IF NOT EXISTS `campaigns_status_idx` ON `campaigns` (`status`);
CREATE INDEX IF NOT EXISTS `campaigns_startDat_idx` ON `campaigns` (`startDate`);
CREATE INDEX IF NOT EXISTS `campaigns_endDate_idx` ON `campaigns` (`endDate`);
CREATE INDEX IF NOT EXISTS `campaign_members_compId_idx` ON `campaign_members` (`companyId`);
CREATE INDEX IF NOT EXISTS `campaign_members_campaign_idx` ON `campaign_members` (`campaignId`);
CREATE UNIQUE INDEX IF NOT EXISTS `campaign_members_campaign_entityTy_entityId_uniq` ON `campaign_members` (`campaignId`, `entityType`, `entityId`);
CREATE INDEX IF NOT EXISTS `sales_forecasts_compId_idx` ON `sales_forecasts` (`companyId`);
CREATE INDEX IF NOT EXISTS `sales_forecasts_period_idx` ON `sales_forecasts` (`period`);
CREATE INDEX IF NOT EXISTS `sales_forecasts_status_idx` ON `sales_forecasts` (`status`);
CREATE INDEX IF NOT EXISTS `sales_forecast_items_compId_idx` ON `sales_forecast_items` (`companyId`);
CREATE INDEX IF NOT EXISTS `sales_forecast_items_forecast_idx` ON `sales_forecast_items` (`forecastId`);
CREATE INDEX IF NOT EXISTS `sales_forecast_adjustments_compId_idx` ON `sales_forecast_adjustments` (`companyId`);
CREATE INDEX IF NOT EXISTS `sales_forecast_adjustments_forecast_idx` ON `sales_forecast_adjustments` (`forecastId`);
CREATE INDEX IF NOT EXISTS `territories_compId_idx` ON `territories` (`companyId`);
CREATE INDEX IF NOT EXISTS `territories_parentId_idx` ON `territories` (`parentId`);
CREATE UNIQUE INDEX IF NOT EXISTS `territories_compId_code_uniq` ON `territories` (`companyId`, `code`);
CREATE INDEX IF NOT EXISTS `territory_assignments_compId_idx` ON `territory_assignments` (`companyId`);
CREATE INDEX IF NOT EXISTS `territory_assignments_territor_idx` ON `territory_assignments` (`territoryId`);
CREATE UNIQUE INDEX IF NOT EXISTS `territory_assignments_territor_entityTy_entityId_uniq` ON `territory_assignments` (`territoryId`, `entityType`, `entityId`);
CREATE INDEX IF NOT EXISTS `partners_compId_idx` ON `partners` (`companyId`);
CREATE INDEX IF NOT EXISTS `partners_type_idx` ON `partners` (`type`);
CREATE INDEX IF NOT EXISTS `partners_status_idx` ON `partners` (`status`);
CREATE INDEX IF NOT EXISTS `partner_programs_compId_idx` ON `partner_programs` (`companyId`);
CREATE INDEX IF NOT EXISTS `partner_referrals_compId_idx` ON `partner_referrals` (`companyId`);
CREATE INDEX IF NOT EXISTS `partner_referrals_partnerI_idx` ON `partner_referrals` (`partnerId`);
CREATE INDEX IF NOT EXISTS `partner_referrals_status_idx` ON `partner_referrals` (`status`);
CREATE INDEX IF NOT EXISTS `contracts_compId_idx` ON `contracts` (`companyId`);
CREATE INDEX IF NOT EXISTS `contracts_accId_idx` ON `contracts` (`accountId`);
CREATE INDEX IF NOT EXISTS `contracts_status_idx` ON `contracts` (`status`);
CREATE INDEX IF NOT EXISTS `contracts_endDate_idx` ON `contracts` (`endDate`);
CREATE INDEX IF NOT EXISTS `contracts_contract_idx` ON `contracts` (`contractNumber`);
CREATE INDEX IF NOT EXISTS `contract_line_items_compId_idx` ON `contract_line_items` (`companyId`);
CREATE INDEX IF NOT EXISTS `contract_line_items_contract_idx` ON `contract_line_items` (`contractId`);
CREATE INDEX IF NOT EXISTS `contract_renewals_compId_idx` ON `contract_renewals` (`companyId`);
CREATE INDEX IF NOT EXISTS `contract_renewals_contract_idx` ON `contract_renewals` (`contractId`);
CREATE INDEX IF NOT EXISTS `contract_amendments_compId_idx` ON `contract_amendments` (`companyId`);
CREATE INDEX IF NOT EXISTS `contract_amendments_contract_idx` ON `contract_amendments` (`contractId`);
CREATE INDEX IF NOT EXISTS `quotes_compId_idx` ON `quotes` (`companyId`);
CREATE INDEX IF NOT EXISTS `quotes_accId_idx` ON `quotes` (`accountId`);
CREATE INDEX IF NOT EXISTS `quotes_status_idx` ON `quotes` (`status`);
CREATE INDEX IF NOT EXISTS `quotes_validUnt_idx` ON `quotes` (`validUntil`);
CREATE INDEX IF NOT EXISTS `quotes_quoteNum_idx` ON `quotes` (`quoteNumber`);
CREATE INDEX IF NOT EXISTS `quote_line_items_compId_idx` ON `quote_line_items` (`companyId`);
CREATE INDEX IF NOT EXISTS `quote_line_items_quoteId_idx` ON `quote_line_items` (`quoteId`);
CREATE INDEX IF NOT EXISTS `quote_versions_compId_idx` ON `quote_versions` (`companyId`);
CREATE INDEX IF NOT EXISTS `quote_versions_quoteId_idx` ON `quote_versions` (`quoteId`);
CREATE UNIQUE INDEX IF NOT EXISTS `quote_versions_quoteId_version_uniq` ON `quote_versions` (`quoteId`, `version`);
CREATE INDEX IF NOT EXISTS `opportunities_compId_idx` ON `opportunities` (`companyId`);
CREATE INDEX IF NOT EXISTS `opportunities_stage_idx` ON `opportunities` (`stage`);
CREATE INDEX IF NOT EXISTS `opportunities_assigned_idx` ON `opportunities` (`assignedToId`);
CREATE INDEX IF NOT EXISTS `opportunities_expected_idx` ON `opportunities` (`expectedCloseDate`);
CREATE INDEX IF NOT EXISTS `opportunity_products_compId_idx` ON `opportunity_products` (`companyId`);
CREATE INDEX IF NOT EXISTS `opportunity_products_opportun_idx` ON `opportunity_products` (`opportunityId`);
CREATE UNIQUE INDEX IF NOT EXISTS `opportunity_products_opportun_productI_uniq` ON `opportunity_products` (`opportunityId`, `productId`);
CREATE INDEX IF NOT EXISTS `opportunity_competitors_compId_idx` ON `opportunity_competitors` (`companyId`);
CREATE INDEX IF NOT EXISTS `opportunity_competitors_opportun_idx` ON `opportunity_competitors` (`opportunityId`);
CREATE INDEX IF NOT EXISTS `sales_orders_compId_idx` ON `sales_orders` (`companyId`);
CREATE INDEX IF NOT EXISTS `sales_orders_accId_idx` ON `sales_orders` (`accountId`);
CREATE INDEX IF NOT EXISTS `sales_orders_status_idx` ON `sales_orders` (`status`);
CREATE INDEX IF NOT EXISTS `sales_orders_orderDat_idx` ON `sales_orders` (`orderDate`);
CREATE INDEX IF NOT EXISTS `sales_orders_orderNum_idx` ON `sales_orders` (`orderNumber`);
CREATE INDEX IF NOT EXISTS `sales_order_line_items_compId_idx` ON `sales_order_line_items` (`companyId`);
CREATE INDEX IF NOT EXISTS `sales_order_line_items_orderId_idx` ON `sales_order_line_items` (`orderId`);
CREATE INDEX IF NOT EXISTS `shipments_compId_idx` ON `shipments` (`companyId`);
CREATE INDEX IF NOT EXISTS `shipments_orderId_idx` ON `shipments` (`orderId`);
CREATE INDEX IF NOT EXISTS `shipments_status_idx` ON `shipments` (`status`);
CREATE INDEX IF NOT EXISTS `shipments_shipment_idx` ON `shipments` (`shipmentNumber`);
CREATE INDEX IF NOT EXISTS `shipment_items_compId_idx` ON `shipment_items` (`companyId`);
CREATE INDEX IF NOT EXISTS `shipment_items_shipment_idx` ON `shipment_items` (`shipmentId`);
CREATE INDEX IF NOT EXISTS `cases_compId_idx` ON `cases` (`companyId`);
CREATE INDEX IF NOT EXISTS `cases_accId_idx` ON `cases` (`accountId`);
CREATE INDEX IF NOT EXISTS `cases_contId_idx` ON `cases` (`contactId`);
CREATE INDEX IF NOT EXISTS `cases_assigned_idx` ON `cases` (`assignedToId`);
CREATE INDEX IF NOT EXISTS `cases_status_idx` ON `cases` (`status`);
CREATE INDEX IF NOT EXISTS `cases_priority_idx` ON `cases` (`priority`);
CREATE INDEX IF NOT EXISTS `cases_caseNumb_idx` ON `cases` (`caseNumber`);
CREATE INDEX IF NOT EXISTS `case_comments_compId_idx` ON `case_comments` (`companyId`);
CREATE INDEX IF NOT EXISTS `case_comments_caseId_idx` ON `case_comments` (`caseId`);
CREATE INDEX IF NOT EXISTS `lead_scoring_rules_compId_idx` ON `lead_scoring_rules` (`companyId`);
CREATE INDEX IF NOT EXISTS `lead_scoring_rules_isActive_idx` ON `lead_scoring_rules` (`isActive`);
CREATE INDEX IF NOT EXISTS `lead_routing_rules_compId_idx` ON `lead_routing_rules` (`companyId`);
CREATE INDEX IF NOT EXISTS `lead_routing_rules_isActive_idx` ON `lead_routing_rules` (`isActive`);
CREATE INDEX IF NOT EXISTS `account_relationships_compId_idx` ON `account_relationships` (`companyId`);
CREATE INDEX IF NOT EXISTS `account_relationships_accId_idx` ON `account_relationships` (`accountId`);
CREATE UNIQUE INDEX IF NOT EXISTS `account_relationships_accId_relAccId_relType_uniq` ON `account_relationships` (`accountId`, `relatedAccountId`, `relationshipType`);
CREATE INDEX IF NOT EXISTS `contact_relationships_compId_idx` ON `contact_relationships` (`companyId`);
CREATE INDEX IF NOT EXISTS `contact_relationships_contId_idx` ON `contact_relationships` (`contactId`);
CREATE UNIQUE INDEX IF NOT EXISTS `contact_relationships_contId_relContId_relType_uniq` ON `contact_relationships` (`contactId`, `relatedContactId`, `relationshipType`);
CREATE INDEX IF NOT EXISTS `price_books_compId_idx` ON `price_books` (`companyId`);
CREATE INDEX IF NOT EXISTS `price_books_isActive_idx` ON `price_books` (`isActive`);
CREATE INDEX IF NOT EXISTS `price_book_entries_compId_idx` ON `price_book_entries` (`companyId`);
CREATE INDEX IF NOT EXISTS `price_book_entries_priceBoo_idx` ON `price_book_entries` (`priceBookId`);
CREATE UNIQUE INDEX IF NOT EXISTS `price_book_entries_priceBoo_productI_uniq` ON `price_book_entries` (`priceBookId`, `productId`);
CREATE INDEX IF NOT EXISTS `price_book_assignments_compId_idx` ON `price_book_assignments` (`companyId`);
CREATE INDEX IF NOT EXISTS `price_book_assignments_priceBoo_idx` ON `price_book_assignments` (`priceBookId`);
CREATE UNIQUE INDEX IF NOT EXISTS `price_book_assignments_priceBoo_entityTy_entityId_uniq` ON `price_book_assignments` (`priceBookId`, `entityType`, `entityId`);
CREATE INDEX IF NOT EXISTS `sales_processes_compId_idx` ON `sales_processes` (`companyId`);
CREATE INDEX IF NOT EXISTS `sales_processes_entityTy_idx` ON `sales_processes` (`entityType`);
CREATE INDEX IF NOT EXISTS `sales_process_stages_compId_idx` ON `sales_process_stages` (`companyId`);
CREATE INDEX IF NOT EXISTS `sales_process_stages_processI_idx` ON `sales_process_stages` (`processId`);
CREATE UNIQUE INDEX IF NOT EXISTS `sales_process_stages_processI_order_uniq` ON `sales_process_stages` (`processId`, `order`);
CREATE INDEX IF NOT EXISTS `crm_reports_compId_idx` ON `crm_reports` (`companyId`);
CREATE INDEX IF NOT EXISTS `crm_reports_type_idx` ON `crm_reports` (`type`);
CREATE INDEX IF NOT EXISTS `crm_dashboards_compId_idx` ON `crm_dashboards` (`companyId`);
CREATE INDEX IF NOT EXISTS `crm_dashboard_widgets_compId_idx` ON `crm_dashboard_widgets` (`companyId`);
CREATE INDEX IF NOT EXISTS `crm_dashboard_widgets_dashboar_idx` ON `crm_dashboard_widgets` (`dashboardId`);
CREATE INDEX IF NOT EXISTS `social_profiles_compId_idx` ON `social_profiles` (`companyId`);
CREATE INDEX IF NOT EXISTS `social_profiles_entityTy_entityId_idx` ON `social_profiles` (`entityType`, `entityId`);
CREATE UNIQUE INDEX IF NOT EXISTS `social_profiles_entityTy_entityId_platform_uniq` ON `social_profiles` (`entityType`, `entityId`, `platform`);
CREATE INDEX IF NOT EXISTS `social_interactions_compId_idx` ON `social_interactions` (`companyId`);
CREATE INDEX IF NOT EXISTS `social_interactions_socialPr_idx` ON `social_interactions` (`socialProfileId`);
CREATE INDEX IF NOT EXISTS `social_interactions_postedAt_idx` ON `social_interactions` (`postedAt`);
CREATE INDEX IF NOT EXISTS `employees_compId_idx` ON `employees` (`companyId`);
CREATE INDEX IF NOT EXISTS `employees_empId_idx` ON `employees` (`employeeId`);
CREATE INDEX IF NOT EXISTS `employees_email_idx` ON `employees` (`email`);
CREATE INDEX IF NOT EXISTS `employees_departme_idx` ON `employees` (`departmentId`);
CREATE INDEX IF NOT EXISTS `departments_compId_idx` ON `departments` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `departments_compId_name_uniq` ON `departments` (`companyId`, `name`);
CREATE INDEX IF NOT EXISTS `designations_compId_idx` ON `designations` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `designations_compId_name_uniq` ON `designations` (`companyId`, `name`);
CREATE INDEX IF NOT EXISTS `attendances_compId_idx` ON `attendances` (`companyId`);
CREATE INDEX IF NOT EXISTS `attendances_empId_idx` ON `attendances` (`employeeId`);
CREATE INDEX IF NOT EXISTS `attendances_date_idx` ON `attendances` (`date`);
CREATE UNIQUE INDEX IF NOT EXISTS `attendances_empId_date_uniq` ON `attendances` (`employeeId`, `date`);
CREATE INDEX IF NOT EXISTS `leave_requests_compId_idx` ON `leave_requests` (`companyId`);
CREATE INDEX IF NOT EXISTS `leave_requests_empId_idx` ON `leave_requests` (`employeeId`);
CREATE INDEX IF NOT EXISTS `leave_requests_status_idx` ON `leave_requests` (`status`);
CREATE INDEX IF NOT EXISTS `leave_requests_type_idx` ON `leave_requests` (`type`);
CREATE INDEX IF NOT EXISTS `leave_configurations_compId_idx` ON `leave_configurations` (`companyId`);
CREATE INDEX IF NOT EXISTS `leave_types_compId_idx` ON `leave_types` (`companyId`);
CREATE INDEX IF NOT EXISTS `leave_types_code_idx` ON `leave_types` (`code`);
CREATE UNIQUE INDEX IF NOT EXISTS `leave_types_compId_code_uniq` ON `leave_types` (`companyId`, `code`);
CREATE INDEX IF NOT EXISTS `payrolls_compId_idx` ON `payrolls` (`companyId`);
CREATE INDEX IF NOT EXISTS `payrolls_empId_idx` ON `payrolls` (`employeeId`);
CREATE INDEX IF NOT EXISTS `payrolls_currency_idx` ON `payrolls` (`currency`);
CREATE UNIQUE INDEX IF NOT EXISTS `payrolls_empId_month_year_uniq` ON `payrolls` (`employeeId`, `month`, `year`);
CREATE INDEX IF NOT EXISTS `payroll_transactions_payrollI_idx` ON `payroll_transactions` (`payrollId`);
CREATE INDEX IF NOT EXISTS `payroll_transactions_transact_transact_idx` ON `payroll_transactions` (`transactionType`, `transactionId`);
CREATE INDEX IF NOT EXISTS `payroll_transactions_compId_idx` ON `payroll_transactions` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `payroll_transactions_payrollI_transact_transact_uniq` ON `payroll_transactions` (`payrollId`, `transactionType`, `transactionId`);
CREATE INDEX IF NOT EXISTS `currency_exchange_rates_fromCurr_toCurren_idx` ON `currency_exchange_rates` (`fromCurrency`, `toCurrency`);
CREATE INDEX IF NOT EXISTS `currency_exchange_rates_compId_idx` ON `currency_exchange_rates` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `currency_exchange_rates_fromCurr_toCurren_effectiv_compId_uniq` ON `currency_exchange_rates` (`fromCurrency`, `toCurrency`, `effectiveDate`, `companyId`);
CREATE INDEX IF NOT EXISTS `currencies_code_idx` ON `currencies` (`code`);
CREATE INDEX IF NOT EXISTS `currencies_compId_idx` ON `currencies` (`companyId`);
CREATE INDEX IF NOT EXISTS `currencies_isActive_idx` ON `currencies` (`isActive`);
CREATE UNIQUE INDEX IF NOT EXISTS `currencies_code_compId_uniq` ON `currencies` (`code`, `companyId`);
CREATE INDEX IF NOT EXISTS `payroll_configurations_countryC_idx` ON `payroll_configurations` (`countryCode`);
CREATE INDEX IF NOT EXISTS `payroll_configurations_compId_idx` ON `payroll_configurations` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `payroll_configurations_countryC_compId_uniq` ON `payroll_configurations` (`countryCode`, `companyId`);
CREATE INDEX IF NOT EXISTS `payroll_templates_compId_idx` ON `payroll_templates` (`companyId`);
CREATE INDEX IF NOT EXISTS `payroll_templates_countryC_idx` ON `payroll_templates` (`countryCode`);
CREATE INDEX IF NOT EXISTS `invoices_compId_idx` ON `invoices` (`companyId`);
CREATE INDEX IF NOT EXISTS `invoices_invoiceN_idx` ON `invoices` (`invoiceNumber`);
CREATE INDEX IF NOT EXISTS `invoices_orderId_idx` ON `invoices` (`orderId`);
CREATE INDEX IF NOT EXISTS `invoices_status_idx` ON `invoices` (`status`);
CREATE INDEX IF NOT EXISTS `payments_invoiceI_idx` ON `payments` (`invoiceId`);
CREATE INDEX IF NOT EXISTS `payments_compId_idx` ON `payments` (`companyId`);
CREATE INDEX IF NOT EXISTS `payments_status_idx` ON `payments` (`status`);
CREATE INDEX IF NOT EXISTS `kanban_boards_compId_idx` ON `kanban_boards` (`companyId`);
CREATE INDEX IF NOT EXISTS `kanban_boards_type_idx` ON `kanban_boards` (`type`);
CREATE INDEX IF NOT EXISTS `kanban_columns_boardId_idx` ON `kanban_columns` (`boardId`);
CREATE INDEX IF NOT EXISTS `kanban_cards_boardId_idx` ON `kanban_cards` (`boardId`);
CREATE INDEX IF NOT EXISTS `kanban_cards_columnId_idx` ON `kanban_cards` (`columnId`);
CREATE INDEX IF NOT EXISTS `dashboards_compId_idx` ON `dashboards` (`companyId`);
CREATE INDEX IF NOT EXISTS `dashboards_isTempla_idx` ON `dashboards` (`isTemplate`);
CREATE INDEX IF NOT EXISTS `dashboard_widgets_dashboar_idx` ON `dashboard_widgets` (`dashboardId`);
CREATE INDEX IF NOT EXISTS `dashboard_widgets_usrId_idx` ON `dashboard_widgets` (`userId`);
CREATE INDEX IF NOT EXISTS `activity_sources_compId_idx` ON `activity_sources` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `activity_sources_compId_name_uniq` ON `activity_sources` (`companyId`, `name`);
CREATE INDEX IF NOT EXISTS `statuses_compId_idx` ON `statuses` (`companyId`);
CREATE INDEX IF NOT EXISTS `statuses_type_idx` ON `statuses` (`type`);
CREATE UNIQUE INDEX IF NOT EXISTS `statuses_compId_type_name_uniq` ON `statuses` (`companyId`, `type`, `name`);
CREATE INDEX IF NOT EXISTS `custom_fields_compId_idx` ON `custom_fields` (`companyId`);
CREATE INDEX IF NOT EXISTS `custom_fields_entityTy_idx` ON `custom_fields` (`entityType`);
CREATE UNIQUE INDEX IF NOT EXISTS `custom_fields_compId_entityTy_name_uniq` ON `custom_fields` (`companyId`, `entityType`, `name`);
CREATE INDEX IF NOT EXISTS `lead_custom_fields_leadId_idx` ON `lead_custom_fields` (`leadId`);
CREATE UNIQUE INDEX IF NOT EXISTS `lead_custom_fields_leadId_customFi_uniq` ON `lead_custom_fields` (`leadId`, `customFieldId`);
CREATE INDEX IF NOT EXISTS `contact_custom_fields_contId_idx` ON `contact_custom_fields` (`contactId`);
CREATE UNIQUE INDEX IF NOT EXISTS `contact_custom_fields_contId_customFi_uniq` ON `contact_custom_fields` (`contactId`, `customFieldId`);
CREATE INDEX IF NOT EXISTS `account_custom_fields_accId_idx` ON `account_custom_fields` (`accountId`);
CREATE UNIQUE INDEX IF NOT EXISTS `account_custom_fields_accId_customFi_uniq` ON `account_custom_fields` (`accountId`, `customFieldId`);
CREATE INDEX IF NOT EXISTS `deal_custom_fields_dealId_idx` ON `deal_custom_fields` (`dealId`);
CREATE UNIQUE INDEX IF NOT EXISTS `deal_custom_fields_dealId_customFi_uniq` ON `deal_custom_fields` (`dealId`, `customFieldId`);
CREATE INDEX IF NOT EXISTS `employee_custom_fields_empId_idx` ON `employee_custom_fields` (`employeeId`);
CREATE UNIQUE INDEX IF NOT EXISTS `employee_custom_fields_empId_customFi_uniq` ON `employee_custom_fields` (`employeeId`, `customFieldId`);
CREATE INDEX IF NOT EXISTS `import_logs_compId_idx` ON `import_logs` (`companyId`);
CREATE INDEX IF NOT EXISTS `import_logs_usrId_idx` ON `import_logs` (`userId`);
CREATE INDEX IF NOT EXISTS `import_logs_entityTy_idx` ON `import_logs` (`entityType`);
CREATE INDEX IF NOT EXISTS `export_logs_compId_idx` ON `export_logs` (`companyId`);
CREATE INDEX IF NOT EXISTS `export_logs_usrId_idx` ON `export_logs` (`userId`);
CREATE INDEX IF NOT EXISTS `export_logs_entityTy_idx` ON `export_logs` (`entityType`);
CREATE INDEX IF NOT EXISTS `edit_logs_compId_idx` ON `edit_logs` (`companyId`);
CREATE INDEX IF NOT EXISTS `edit_logs_usrId_idx` ON `edit_logs` (`userId`);
CREATE INDEX IF NOT EXISTS `edit_logs_entityTy_idx` ON `edit_logs` (`entityType`);
CREATE INDEX IF NOT EXISTS `edit_logs_entityId_idx` ON `edit_logs` (`entityId`);
CREATE INDEX IF NOT EXISTS `edit_logs_entityTy_entityId_idx` ON `edit_logs` (`entityType`, `entityId`);
CREATE INDEX IF NOT EXISTS `edit_logs_crAt_idx` ON `edit_logs` (`createdAt`);
CREATE INDEX IF NOT EXISTS `notifications_isActive_idx` ON `notifications` (`isActive`);
CREATE INDEX IF NOT EXISTS `notifications_isGlobal_idx` ON `notifications` (`isGlobal`);
CREATE INDEX IF NOT EXISTS `notifications_targetCo_idx` ON `notifications` (`targetCompanyId`);
CREATE INDEX IF NOT EXISTS `notifications_category_idx` ON `notifications` (`category`);
CREATE INDEX IF NOT EXISTS `notifications_startDat_idx` ON `notifications` (`startDate`);
CREATE INDEX IF NOT EXISTS `notifications_endDate_idx` ON `notifications` (`endDate`);
CREATE INDEX IF NOT EXISTS `notifications_crBy_idx` ON `notifications` (`createdById`);
CREATE INDEX IF NOT EXISTS `api_keys_compId_idx` ON `api_keys` (`companyId`);
CREATE INDEX IF NOT EXISTS `api_keys_requeste_idx` ON `api_keys` (`requestedById`);
CREATE INDEX IF NOT EXISTS `api_keys_status_idx` ON `api_keys` (`status`);
CREATE INDEX IF NOT EXISTS `api_keys_expiresA_idx` ON `api_keys` (`expiresAt`);
CREATE INDEX IF NOT EXISTS `api_keys_keyHash_idx` ON `api_keys` (`keyHash`);
CREATE INDEX IF NOT EXISTS `job_requisitions_compId_idx` ON `job_requisitions` (`companyId`);
CREATE INDEX IF NOT EXISTS `job_requisitions_status_idx` ON `job_requisitions` (`status`);
CREATE INDEX IF NOT EXISTS `job_requisitions_hiringMa_idx` ON `job_requisitions` (`hiringManagerId`);
CREATE INDEX IF NOT EXISTS `job_requisitions_recruite_idx` ON `job_requisitions` (`recruiterId`);
CREATE INDEX IF NOT EXISTS `job_postings_compId_idx` ON `job_postings` (`companyId`);
CREATE INDEX IF NOT EXISTS `job_postings_requisit_idx` ON `job_postings` (`requisitionId`);
CREATE INDEX IF NOT EXISTS `job_postings_status_idx` ON `job_postings` (`status`);
CREATE INDEX IF NOT EXISTS `candidates_compId_idx` ON `candidates` (`companyId`);
CREATE INDEX IF NOT EXISTS `candidates_email_idx` ON `candidates` (`email`);
CREATE INDEX IF NOT EXISTS `candidates_status_idx` ON `candidates` (`status`);
CREATE INDEX IF NOT EXISTS `candidates_source_idx` ON `candidates` (`source`);
CREATE INDEX IF NOT EXISTS `applications_compId_idx` ON `applications` (`companyId`);
CREATE INDEX IF NOT EXISTS `applications_requisit_idx` ON `applications` (`requisitionId`);
CREATE INDEX IF NOT EXISTS `applications_candidat_idx` ON `applications` (`candidateId`);
CREATE INDEX IF NOT EXISTS `applications_status_idx` ON `applications` (`status`);
CREATE INDEX IF NOT EXISTS `applications_appliedD_idx` ON `applications` (`appliedDate`);
CREATE INDEX IF NOT EXISTS `interviews_compId_idx` ON `interviews` (`companyId`);
CREATE INDEX IF NOT EXISTS `interviews_applicat_idx` ON `interviews` (`applicationId`);
CREATE INDEX IF NOT EXISTS `interviews_candidat_idx` ON `interviews` (`candidateId`);
CREATE INDEX IF NOT EXISTS `interviews_schedule_idx` ON `interviews` (`scheduledAt`);
CREATE INDEX IF NOT EXISTS `interviews_status_idx` ON `interviews` (`status`);
CREATE INDEX IF NOT EXISTS `interview_feedbacks_compId_idx` ON `interview_feedbacks` (`companyId`);
CREATE INDEX IF NOT EXISTS `interview_feedbacks_intervie_idx` ON `interview_feedbacks` (`interviewId`);
CREATE UNIQUE INDEX IF NOT EXISTS `interview_feedbacks_intervie_intervie_uniq` ON `interview_feedbacks` (`interviewId`, `interviewerId`);
CREATE INDEX IF NOT EXISTS `offers_compId_idx` ON `offers` (`companyId`);
CREATE INDEX IF NOT EXISTS `offers_candidat_idx` ON `offers` (`candidateId`);
CREATE INDEX IF NOT EXISTS `offers_status_idx` ON `offers` (`status`);
CREATE INDEX IF NOT EXISTS `offers_offerDat_idx` ON `offers` (`offerDate`);
CREATE INDEX IF NOT EXISTS `onboarding_plans_compId_idx` ON `onboarding_plans` (`companyId`);
CREATE INDEX IF NOT EXISTS `onboarding_plans_isDefaul_idx` ON `onboarding_plans` (`isDefault`);
CREATE INDEX IF NOT EXISTS `onboarding_tasks_compId_idx` ON `onboarding_tasks` (`companyId`);
CREATE INDEX IF NOT EXISTS `onboarding_tasks_planId_idx` ON `onboarding_tasks` (`planId`);
CREATE INDEX IF NOT EXISTS `onboarding_instances_compId_idx` ON `onboarding_instances` (`companyId`);
CREATE INDEX IF NOT EXISTS `onboarding_instances_empId_idx` ON `onboarding_instances` (`employeeId`);
CREATE INDEX IF NOT EXISTS `onboarding_instances_status_idx` ON `onboarding_instances` (`status`);
CREATE INDEX IF NOT EXISTS `onboarding_task_instances_compId_idx` ON `onboarding_task_instances` (`companyId`);
CREATE INDEX IF NOT EXISTS `onboarding_task_instances_instance_idx` ON `onboarding_task_instances` (`instanceId`);
CREATE UNIQUE INDEX IF NOT EXISTS `onboarding_task_instances_instance_taskId_uniq` ON `onboarding_task_instances` (`instanceId`, `taskId`);
CREATE INDEX IF NOT EXISTS `onboarding_documents_compId_idx` ON `onboarding_documents` (`companyId`);
CREATE INDEX IF NOT EXISTS `onboarding_documents_instance_idx` ON `onboarding_documents` (`instanceId`);
CREATE INDEX IF NOT EXISTS `onboarding_documents_status_idx` ON `onboarding_documents` (`status`);
CREATE INDEX IF NOT EXISTS `offboarding_plans_compId_idx` ON `offboarding_plans` (`companyId`);
CREATE INDEX IF NOT EXISTS `offboarding_tasks_compId_idx` ON `offboarding_tasks` (`companyId`);
CREATE INDEX IF NOT EXISTS `offboarding_tasks_planId_idx` ON `offboarding_tasks` (`planId`);
CREATE INDEX IF NOT EXISTS `offboarding_instances_compId_idx` ON `offboarding_instances` (`companyId`);
CREATE INDEX IF NOT EXISTS `offboarding_instances_empId_idx` ON `offboarding_instances` (`employeeId`);
CREATE INDEX IF NOT EXISTS `offboarding_instances_status_idx` ON `offboarding_instances` (`status`);
CREATE INDEX IF NOT EXISTS `offboarding_task_instances_compId_idx` ON `offboarding_task_instances` (`companyId`);
CREATE INDEX IF NOT EXISTS `offboarding_task_instances_instance_idx` ON `offboarding_task_instances` (`instanceId`);
CREATE UNIQUE INDEX IF NOT EXISTS `offboarding_task_instances_instance_taskId_uniq` ON `offboarding_task_instances` (`instanceId`, `taskId`);
CREATE INDEX IF NOT EXISTS `performance_cycles_compId_idx` ON `performance_cycles` (`companyId`);
CREATE INDEX IF NOT EXISTS `performance_cycles_status_idx` ON `performance_cycles` (`status`);
CREATE INDEX IF NOT EXISTS `performance_reviews_compId_idx` ON `performance_reviews` (`companyId`);
CREATE INDEX IF NOT EXISTS `performance_reviews_cycleId_idx` ON `performance_reviews` (`cycleId`);
CREATE INDEX IF NOT EXISTS `performance_reviews_empId_idx` ON `performance_reviews` (`employeeId`);
CREATE INDEX IF NOT EXISTS `performance_reviews_status_idx` ON `performance_reviews` (`status`);
CREATE INDEX IF NOT EXISTS `competencies_compId_idx` ON `competencies` (`companyId`);
CREATE INDEX IF NOT EXISTS `competencies_category_idx` ON `competencies` (`category`);
CREATE INDEX IF NOT EXISTS `performance_review_competencies_compId_idx` ON `performance_review_competencies` (`companyId`);
CREATE INDEX IF NOT EXISTS `performance_review_competencies_reviewId_idx` ON `performance_review_competencies` (`reviewId`);
CREATE UNIQUE INDEX IF NOT EXISTS `performance_review_competencies_reviewId_competen_uniq` ON `performance_review_competencies` (`reviewId`, `competencyId`);
CREATE INDEX IF NOT EXISTS `goals_compId_idx` ON `goals` (`companyId`);
CREATE INDEX IF NOT EXISTS `goals_empId_idx` ON `goals` (`employeeId`);
CREATE INDEX IF NOT EXISTS `goals_status_idx` ON `goals` (`status`);
CREATE INDEX IF NOT EXISTS `goals_startDat_idx` ON `goals` (`startDate`);
CREATE INDEX IF NOT EXISTS `goals_endDate_idx` ON `goals` (`endDate`);
CREATE INDEX IF NOT EXISTS `goal_updates_compId_idx` ON `goal_updates` (`companyId`);
CREATE INDEX IF NOT EXISTS `goal_updates_goalId_idx` ON `goal_updates` (`goalId`);
CREATE INDEX IF NOT EXISTS `goal_check_ins_compId_idx` ON `goal_check_ins` (`companyId`);
CREATE INDEX IF NOT EXISTS `goal_check_ins_goalId_idx` ON `goal_check_ins` (`goalId`);
CREATE INDEX IF NOT EXISTS `courses_compId_idx` ON `courses` (`companyId`);
CREATE INDEX IF NOT EXISTS `courses_category_idx` ON `courses` (`category`);
CREATE INDEX IF NOT EXISTS `courses_isPublis_idx` ON `courses` (`isPublished`);
CREATE INDEX IF NOT EXISTS `course_modules_compId_idx` ON `course_modules` (`companyId`);
CREATE INDEX IF NOT EXISTS `course_modules_courseId_idx` ON `course_modules` (`courseId`);
CREATE INDEX IF NOT EXISTS `enrollments_compId_idx` ON `enrollments` (`companyId`);
CREATE INDEX IF NOT EXISTS `enrollments_empId_idx` ON `enrollments` (`employeeId`);
CREATE INDEX IF NOT EXISTS `enrollments_status_idx` ON `enrollments` (`status`);
CREATE UNIQUE INDEX IF NOT EXISTS `enrollments_courseId_empId_uniq` ON `enrollments` (`courseId`, `employeeId`);
CREATE INDEX IF NOT EXISTS `module_progresses_compId_idx` ON `module_progresses` (`companyId`);
CREATE INDEX IF NOT EXISTS `module_progresses_enrollme_idx` ON `module_progresses` (`enrollmentId`);
CREATE UNIQUE INDEX IF NOT EXISTS `module_progresses_enrollme_moduleId_uniq` ON `module_progresses` (`enrollmentId`, `moduleId`);
CREATE INDEX IF NOT EXISTS `quizzes_compId_idx` ON `quizzes` (`companyId`);
CREATE INDEX IF NOT EXISTS `quizzes_moduleId_idx` ON `quizzes` (`moduleId`);
CREATE INDEX IF NOT EXISTS `quiz_questions_compId_idx` ON `quiz_questions` (`companyId`);
CREATE INDEX IF NOT EXISTS `quiz_questions_quizId_idx` ON `quiz_questions` (`quizId`);
CREATE INDEX IF NOT EXISTS `quiz_attempts_compId_idx` ON `quiz_attempts` (`companyId`);
CREATE INDEX IF NOT EXISTS `quiz_attempts_quizId_idx` ON `quiz_attempts` (`quizId`);
CREATE INDEX IF NOT EXISTS `quiz_attempts_enrollme_idx` ON `quiz_attempts` (`enrollmentId`);
CREATE INDEX IF NOT EXISTS `quiz_answers_compId_idx` ON `quiz_answers` (`companyId`);
CREATE INDEX IF NOT EXISTS `quiz_answers_attemptI_idx` ON `quiz_answers` (`attemptId`);
CREATE UNIQUE INDEX IF NOT EXISTS `quiz_answers_attemptI_question_uniq` ON `quiz_answers` (`attemptId`, `questionId`);
CREATE INDEX IF NOT EXISTS `certificates_compId_idx` ON `certificates` (`companyId`);
CREATE INDEX IF NOT EXISTS `certificates_empId_idx` ON `certificates` (`employeeId`);
CREATE INDEX IF NOT EXISTS `certificates_certific_idx` ON `certificates` (`certificateNumber`);
CREATE INDEX IF NOT EXISTS `succession_plans_compId_idx` ON `succession_plans` (`companyId`);
CREATE INDEX IF NOT EXISTS `succession_plans_position_idx` ON `succession_plans` (`positionId`);
CREATE INDEX IF NOT EXISTS `succession_plans_empId_idx` ON `succession_plans` (`employeeId`);
CREATE INDEX IF NOT EXISTS `succession_candidates_compId_idx` ON `succession_candidates` (`companyId`);
CREATE INDEX IF NOT EXISTS `succession_candidates_planId_idx` ON `succession_candidates` (`planId`);
CREATE UNIQUE INDEX IF NOT EXISTS `succession_candidates_planId_empId_uniq` ON `succession_candidates` (`planId`, `employeeId`);
CREATE INDEX IF NOT EXISTS `development_plans_compId_idx` ON `development_plans` (`companyId`);
CREATE INDEX IF NOT EXISTS `development_plans_empId_idx` ON `development_plans` (`employeeId`);
CREATE INDEX IF NOT EXISTS `development_plans_status_idx` ON `development_plans` (`status`);
CREATE INDEX IF NOT EXISTS `development_activities_compId_idx` ON `development_activities` (`companyId`);
CREATE INDEX IF NOT EXISTS `development_activities_planId_idx` ON `development_activities` (`planId`);
CREATE INDEX IF NOT EXISTS `development_milestones_compId_idx` ON `development_milestones` (`companyId`);
CREATE INDEX IF NOT EXISTS `development_milestones_planId_idx` ON `development_milestones` (`planId`);
CREATE INDEX IF NOT EXISTS `mentorships_compId_idx` ON `mentorships` (`companyId`);
CREATE INDEX IF NOT EXISTS `mentorships_mentorId_idx` ON `mentorships` (`mentorId`);
CREATE INDEX IF NOT EXISTS `mentorships_menteeId_idx` ON `mentorships` (`menteeId`);
CREATE UNIQUE INDEX IF NOT EXISTS `mentorships_mentorId_menteeId_uniq` ON `mentorships` (`mentorId`, `menteeId`);
CREATE INDEX IF NOT EXISTS `mentorship_sessions_compId_idx` ON `mentorship_sessions` (`companyId`);
CREATE INDEX IF NOT EXISTS `mentorship_sessions_mentorsh_idx` ON `mentorship_sessions` (`mentorshipId`);
CREATE INDEX IF NOT EXISTS `compensation_plans_compId_idx` ON `compensation_plans` (`companyId`);
CREATE INDEX IF NOT EXISTS `compensation_plans_status_idx` ON `compensation_plans` (`status`);
CREATE INDEX IF NOT EXISTS `compensation_components_compId_idx` ON `compensation_components` (`companyId`);
CREATE INDEX IF NOT EXISTS `compensation_components_planId_idx` ON `compensation_components` (`planId`);
CREATE INDEX IF NOT EXISTS `compensation_allocations_compId_idx` ON `compensation_allocations` (`companyId`);
CREATE INDEX IF NOT EXISTS `compensation_allocations_empId_idx` ON `compensation_allocations` (`employeeId`);
CREATE INDEX IF NOT EXISTS `compensation_allocations_planId_idx` ON `compensation_allocations` (`planId`);
CREATE INDEX IF NOT EXISTS `compensation_allocations_status_idx` ON `compensation_allocations` (`status`);
CREATE INDEX IF NOT EXISTS `stock_options_compId_idx` ON `stock_options` (`companyId`);
CREATE INDEX IF NOT EXISTS `stock_options_empId_idx` ON `stock_options` (`employeeId`);
CREATE INDEX IF NOT EXISTS `stock_options_status_idx` ON `stock_options` (`status`);
CREATE INDEX IF NOT EXISTS `total_rewards_statements_compId_idx` ON `total_rewards_statements` (`companyId`);
CREATE INDEX IF NOT EXISTS `total_rewards_statements_empId_idx` ON `total_rewards_statements` (`employeeId`);
CREATE UNIQUE INDEX IF NOT EXISTS `total_rewards_statements_empId_year_period_uniq` ON `total_rewards_statements` (`employeeId`, `year`, `period`);
CREATE INDEX IF NOT EXISTS `shifts_compId_idx` ON `shifts` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `shifts_compId_code_uniq` ON `shifts` (`companyId`, `code`);
CREATE INDEX IF NOT EXISTS `rosters_compId_idx` ON `rosters` (`companyId`);
CREATE INDEX IF NOT EXISTS `rosters_departme_idx` ON `rosters` (`departmentId`);
CREATE INDEX IF NOT EXISTS `rosters_status_idx` ON `rosters` (`status`);
CREATE INDEX IF NOT EXISTS `roster_shifts_compId_idx` ON `roster_shifts` (`companyId`);
CREATE INDEX IF NOT EXISTS `roster_shifts_rosterId_idx` ON `roster_shifts` (`rosterId`);
CREATE INDEX IF NOT EXISTS `roster_shifts_empId_idx` ON `roster_shifts` (`employeeId`);
CREATE INDEX IF NOT EXISTS `roster_shifts_date_idx` ON `roster_shifts` (`date`);
CREATE UNIQUE INDEX IF NOT EXISTS `roster_shifts_rosterId_empId_date_uniq` ON `roster_shifts` (`rosterId`, `employeeId`, `date`);
CREATE INDEX IF NOT EXISTS `time_tracking_compId_idx` ON `time_tracking` (`companyId`);
CREATE INDEX IF NOT EXISTS `time_tracking_empId_idx` ON `time_tracking` (`employeeId`);
CREATE INDEX IF NOT EXISTS `time_tracking_date_idx` ON `time_tracking` (`date`);
CREATE INDEX IF NOT EXISTS `time_tracking_approved_idx` ON `time_tracking` (`approved`);
CREATE INDEX IF NOT EXISTS `positions_compId_idx` ON `positions` (`companyId`);
CREATE INDEX IF NOT EXISTS `positions_departme_idx` ON `positions` (`departmentId`);
CREATE INDEX IF NOT EXISTS `positions_costCent_idx` ON `positions` (`costCenterId`);
CREATE UNIQUE INDEX IF NOT EXISTS `positions_compId_code_uniq` ON `positions` (`companyId`, `code`);
CREATE INDEX IF NOT EXISTS `job_profiles_compId_idx` ON `job_profiles` (`companyId`);
CREATE UNIQUE INDEX IF NOT EXISTS `job_profiles_compId_code_uniq` ON `job_profiles` (`companyId`, `code`);
CREATE INDEX IF NOT EXISTS `cost_centers_compId_idx` ON `cost_centers` (`companyId`);
CREATE INDEX IF NOT EXISTS `cost_centers_parentId_idx` ON `cost_centers` (`parentId`);
CREATE UNIQUE INDEX IF NOT EXISTS `cost_centers_compId_code_uniq` ON `cost_centers` (`companyId`, `code`);
CREATE INDEX IF NOT EXISTS `organizational_units_compId_idx` ON `organizational_units` (`companyId`);
CREATE INDEX IF NOT EXISTS `organizational_units_parentId_idx` ON `organizational_units` (`parentId`);
CREATE UNIQUE INDEX IF NOT EXISTS `organizational_units_compId_code_uniq` ON `organizational_units` (`companyId`, `code`);
CREATE INDEX IF NOT EXISTS `workforce_plans_compId_idx` ON `workforce_plans` (`companyId`);
CREATE INDEX IF NOT EXISTS `workforce_plans_status_idx` ON `workforce_plans` (`status`);
CREATE INDEX IF NOT EXISTS `workforce_plan_positions_compId_idx` ON `workforce_plan_positions` (`companyId`);
CREATE INDEX IF NOT EXISTS `workforce_plan_positions_planId_idx` ON `workforce_plan_positions` (`planId`);
CREATE INDEX IF NOT EXISTS `workforce_budgets_compId_idx` ON `workforce_budgets` (`companyId`);
CREATE INDEX IF NOT EXISTS `workforce_budgets_planId_idx` ON `workforce_budgets` (`planId`);
CREATE INDEX IF NOT EXISTS `people_analytics_reports_compId_idx` ON `people_analytics_reports` (`companyId`);
CREATE INDEX IF NOT EXISTS `people_analytics_reports_type_idx` ON `people_analytics_reports` (`type`);
CREATE INDEX IF NOT EXISTS `people_analytics_dashboards_compId_idx` ON `people_analytics_dashboards` (`companyId`);
CREATE INDEX IF NOT EXISTS `people_analytics_widgets_compId_idx` ON `people_analytics_widgets` (`companyId`);
CREATE INDEX IF NOT EXISTS `people_analytics_widgets_dashboar_idx` ON `people_analytics_widgets` (`dashboardId`);
CREATE INDEX IF NOT EXISTS `employee_journeys_compId_idx` ON `employee_journeys` (`companyId`);
CREATE INDEX IF NOT EXISTS `employee_journey_steps_compId_idx` ON `employee_journey_steps` (`companyId`);
CREATE INDEX IF NOT EXISTS `employee_journey_steps_journeyI_idx` ON `employee_journey_steps` (`journeyId`);
CREATE INDEX IF NOT EXISTS `employee_journey_instances_compId_idx` ON `employee_journey_instances` (`companyId`);
CREATE INDEX IF NOT EXISTS `employee_journey_instances_empId_idx` ON `employee_journey_instances` (`employeeId`);
CREATE INDEX IF NOT EXISTS `employee_journey_instances_status_idx` ON `employee_journey_instances` (`status`);
CREATE INDEX IF NOT EXISTS `employee_journey_step_instances_compId_idx` ON `employee_journey_step_instances` (`companyId`);
CREATE INDEX IF NOT EXISTS `employee_journey_step_instances_instance_idx` ON `employee_journey_step_instances` (`instanceId`);
CREATE UNIQUE INDEX IF NOT EXISTS `employee_journey_step_instances_instance_stepId_uniq` ON `employee_journey_step_instances` (`instanceId`, `stepId`);
CREATE INDEX IF NOT EXISTS `service_requests_compId_idx` ON `service_requests` (`companyId`);
CREATE INDEX IF NOT EXISTS `service_requests_empId_idx` ON `service_requests` (`employeeId`);
CREATE INDEX IF NOT EXISTS `service_requests_usrId_idx` ON `service_requests` (`userId`);
CREATE INDEX IF NOT EXISTS `service_requests_assigned_idx` ON `service_requests` (`assignedToId`);
CREATE INDEX IF NOT EXISTS `service_requests_status_idx` ON `service_requests` (`status`);
CREATE INDEX IF NOT EXISTS `service_requests_category_idx` ON `service_requests` (`category`);
CREATE INDEX IF NOT EXISTS `service_request_comments_compId_idx` ON `service_request_comments` (`companyId`);
CREATE INDEX IF NOT EXISTS `service_request_comments_requestI_idx` ON `service_request_comments` (`requestId`);
CREATE INDEX IF NOT EXISTS `service_request_history_compId_idx` ON `service_request_history` (`companyId`);
CREATE INDEX IF NOT EXISTS `service_request_history_requestI_idx` ON `service_request_history` (`requestId`);
CREATE INDEX IF NOT EXISTS `knowledge_base_compId_idx` ON `knowledge_base` (`companyId`);
CREATE INDEX IF NOT EXISTS `knowledge_base_category_idx` ON `knowledge_base` (`category`);
CREATE INDEX IF NOT EXISTS `knowledge_base_isPublis_idx` ON `knowledge_base` (`isPublished`);
CREATE INDEX IF NOT EXISTS `travel_requests_compId_idx` ON `travel_requests` (`companyId`);
CREATE INDEX IF NOT EXISTS `travel_requests_empId_idx` ON `travel_requests` (`employeeId`);
CREATE INDEX IF NOT EXISTS `travel_requests_status_idx` ON `travel_requests` (`status`);
CREATE INDEX IF NOT EXISTS `travel_expenses_compId_idx` ON `travel_expenses` (`companyId`);
CREATE INDEX IF NOT EXISTS `travel_expenses_requestI_idx` ON `travel_expenses` (`requestId`);
CREATE INDEX IF NOT EXISTS `travel_expenses_status_idx` ON `travel_expenses` (`status`);
CREATE INDEX IF NOT EXISTS `travel_advances_compId_idx` ON `travel_advances` (`companyId`);
CREATE INDEX IF NOT EXISTS `travel_advances_requestI_idx` ON `travel_advances` (`requestId`);
CREATE INDEX IF NOT EXISTS `travel_advances_status_idx` ON `travel_advances` (`status`);
CREATE INDEX IF NOT EXISTS `contingent_workers_compId_idx` ON `contingent_workers` (`companyId`);
CREATE INDEX IF NOT EXISTS `contingent_workers_email_idx` ON `contingent_workers` (`email`);
CREATE INDEX IF NOT EXISTS `contingent_workers_status_idx` ON `contingent_workers` (`status`);
CREATE INDEX IF NOT EXISTS `contingent_workers_workerTy_idx` ON `contingent_workers` (`workerType`);
CREATE INDEX IF NOT EXISTS `contingent_timesheets_compId_idx` ON `contingent_timesheets` (`companyId`);
CREATE INDEX IF NOT EXISTS `contingent_timesheets_workerId_idx` ON `contingent_timesheets` (`workerId`);
CREATE INDEX IF NOT EXISTS `contingent_timesheets_status_idx` ON `contingent_timesheets` (`status`);
CREATE UNIQUE INDEX IF NOT EXISTS `contingent_timesheets_workerId_weekStar_uniq` ON `contingent_timesheets` (`workerId`, `weekStartDate`);
CREATE INDEX IF NOT EXISTS `contingent_timesheet_entries_compId_idx` ON `contingent_timesheet_entries` (`companyId`);
CREATE INDEX IF NOT EXISTS `contingent_timesheet_entries_timeshee_idx` ON `contingent_timesheet_entries` (`timesheetId`);
CREATE INDEX IF NOT EXISTS `contingent_timesheet_entries_date_idx` ON `contingent_timesheet_entries` (`date`);
CREATE INDEX IF NOT EXISTS `contingent_payments_compId_idx` ON `contingent_payments` (`companyId`);
CREATE INDEX IF NOT EXISTS `contingent_payments_workerId_idx` ON `contingent_payments` (`workerId`);
CREATE INDEX IF NOT EXISTS `contingent_payments_status_idx` ON `contingent_payments` (`status`);

SAVEPOINT sp_indexes_created;

-- =============================================================================
-- CREATE FOREIGN KEY CONSTRAINTS
-- =============================================================================

-- Foreign key: users.companyId -> companies.id
SET @tablename = 'users';
SET @constraintname = 'users_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `users` ADD CONSTRAINT `users_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: users.roleId -> roles.id
SET @tablename = 'users';
SET @constraintname = 'users_roleId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `users` ADD CONSTRAINT `users_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sessions.userId -> users.id
SET @tablename = 'sessions';
SET @constraintname = 'sessions_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sessions` ADD CONSTRAINT `sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: roles.companyId -> companies.id
SET @tablename = 'roles';
SET @constraintname = 'roles_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `roles` ADD CONSTRAINT `roles_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: role_permissions.roleId -> roles.id
SET @tablename = 'role_permissions';
SET @constraintname = 'role_permissions_roleId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: role_permissions.permissionId -> permissions.id
SET @tablename = 'role_permissions';
SET @constraintname = 'role_permissions_permissionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: user_permissions.userId -> users.id
SET @tablename = 'user_permissions';
SET @constraintname = 'user_permissions_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `user_permissions` ADD CONSTRAINT `user_permissions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: user_permissions.permissionId -> permissions.id
SET @tablename = 'user_permissions';
SET @constraintname = 'user_permissions_permissionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `user_permissions` ADD CONSTRAINT `user_permissions_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: company_admin_permissions.companyId -> companies.id
SET @tablename = 'company_admin_permissions';
SET @constraintname = 'company_admin_permissions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `company_admin_permissions` ADD CONSTRAINT `company_admin_permissions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: company_admin_permissions.adminId -> users.id
SET @tablename = 'company_admin_permissions';
SET @constraintname = 'company_admin_permissions_adminId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `company_admin_permissions` ADD CONSTRAINT `company_admin_permissions_adminId_fkey` FOREIGN KEY (`adminId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: company_admin_permissions.permissionId -> permissions.id
SET @tablename = 'company_admin_permissions';
SET @constraintname = 'company_admin_permissions_permissionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `company_admin_permissions` ADD CONSTRAINT `company_admin_permissions_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leads.companyId -> companies.id
SET @tablename = 'leads';
SET @constraintname = 'leads_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leads` ADD CONSTRAINT `leads_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leads.createdById -> users.id
SET @tablename = 'leads';
SET @constraintname = 'leads_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leads` ADD CONSTRAINT `leads_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leads.assignedToId -> users.id
SET @tablename = 'leads';
SET @constraintname = 'leads_assignedToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leads` ADD CONSTRAINT `leads_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leads.duplicateOfId -> leads.id
SET @tablename = 'leads';
SET @constraintname = 'leads_duplicateOfId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leads` ADD CONSTRAINT `leads_duplicateOfId_fkey` FOREIGN KEY (`duplicateOfId`) REFERENCES `leads`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: lead_delegations.leadId -> leads.id
SET @tablename = 'lead_delegations';
SET @constraintname = 'lead_delegations_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_delegations` ADD CONSTRAINT `lead_delegations_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_delegations.userId -> users.id
SET @tablename = 'lead_delegations';
SET @constraintname = 'lead_delegations_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_delegations` ADD CONSTRAINT `lead_delegations_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_followups.leadId -> leads.id
SET @tablename = 'lead_followups';
SET @constraintname = 'lead_followups_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_followups` ADD CONSTRAINT `lead_followups_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_followups.companyId -> companies.id
SET @tablename = 'lead_followups';
SET @constraintname = 'lead_followups_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_followups` ADD CONSTRAINT `lead_followups_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_followups.createdById -> users.id
SET @tablename = 'lead_followups';
SET @constraintname = 'lead_followups_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_followups` ADD CONSTRAINT `lead_followups_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contacts.companyId -> companies.id
SET @tablename = 'contacts';
SET @constraintname = 'contacts_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contacts` ADD CONSTRAINT `contacts_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contacts.accountId -> accounts.id
SET @tablename = 'contacts';
SET @constraintname = 'contacts_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contacts` ADD CONSTRAINT `contacts_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contacts.createdById -> users.id
SET @tablename = 'contacts';
SET @constraintname = 'contacts_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contacts` ADD CONSTRAINT `contacts_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contacts.duplicateOfId -> contacts.id
SET @tablename = 'contacts';
SET @constraintname = 'contacts_duplicateOfId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contacts` ADD CONSTRAINT `contacts_duplicateOfId_fkey` FOREIGN KEY (`duplicateOfId`) REFERENCES `contacts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: accounts.companyId -> companies.id
SET @tablename = 'accounts';
SET @constraintname = 'accounts_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `accounts` ADD CONSTRAINT `accounts_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: accounts.createdById -> users.id
SET @tablename = 'accounts';
SET @constraintname = 'accounts_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `accounts` ADD CONSTRAINT `accounts_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: accounts.parentAccountId -> accounts.id
SET @tablename = 'accounts';
SET @constraintname = 'accounts_parentAccountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `accounts` ADD CONSTRAINT `accounts_parentAccountId_fkey` FOREIGN KEY (`parentAccountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: accounts.duplicateOfId -> accounts.id
SET @tablename = 'accounts';
SET @constraintname = 'accounts_duplicateOfId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `accounts` ADD CONSTRAINT `accounts_duplicateOfId_fkey` FOREIGN KEY (`duplicateOfId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: deals.companyId -> companies.id
SET @tablename = 'deals';
SET @constraintname = 'deals_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deals` ADD CONSTRAINT `deals_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deals.accountId -> accounts.id
SET @tablename = 'deals';
SET @constraintname = 'deals_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deals` ADD CONSTRAINT `deals_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: deals.contactId -> contacts.id
SET @tablename = 'deals';
SET @constraintname = 'deals_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deals` ADD CONSTRAINT `deals_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: deals.createdById -> users.id
SET @tablename = 'deals';
SET @constraintname = 'deals_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deals` ADD CONSTRAINT `deals_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deals.assignedToId -> users.id
SET @tablename = 'deals';
SET @constraintname = 'deals_assignedToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deals` ADD CONSTRAINT `deals_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deals.kanbanCardId -> kanban_cards.id
SET @tablename = 'deals';
SET @constraintname = 'deals_kanbanCardId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deals` ADD CONSTRAINT `deals_kanbanCardId_fkey` FOREIGN KEY (`kanbanCardId`) REFERENCES `kanban_cards`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: deals.partnerId -> partners.id
SET @tablename = 'deals';
SET @constraintname = 'deals_partnerId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deals` ADD CONSTRAINT `deals_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partners`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activities.companyId -> companies.id
SET @tablename = 'activities';
SET @constraintname = 'activities_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activities.userId -> users.id
SET @tablename = 'activities';
SET @constraintname = 'activities_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activities.leadId -> leads.id
SET @tablename = 'activities';
SET @constraintname = 'activities_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activities.contactId -> contacts.id
SET @tablename = 'activities';
SET @constraintname = 'activities_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activities.accountId -> accounts.id
SET @tablename = 'activities';
SET @constraintname = 'activities_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activities.dealId -> deals.id
SET @tablename = 'activities';
SET @constraintname = 'activities_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activities.campaignId -> campaigns.id
SET @tablename = 'activities';
SET @constraintname = 'activities_campaignId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_campaignId_fkey` FOREIGN KEY (`campaignId`) REFERENCES `campaigns`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: activities.opportunityId -> opportunities.id
SET @tablename = 'activities';
SET @constraintname = 'activities_opportunityId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_opportunityId_fkey` FOREIGN KEY (`opportunityId`) REFERENCES `opportunities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: activities.caseId -> cases.id
SET @tablename = 'activities';
SET @constraintname = 'activities_caseId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activities` ADD CONSTRAINT `activities_caseId_fkey` FOREIGN KEY (`caseId`) REFERENCES `cases`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: tags.companyId -> companies.id
SET @tablename = 'tags';
SET @constraintname = 'tags_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `tags` ADD CONSTRAINT `tags_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_tags.leadId -> leads.id
SET @tablename = 'lead_tags';
SET @constraintname = 'lead_tags_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_tags` ADD CONSTRAINT `lead_tags_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_tags.tagId -> tags.id
SET @tablename = 'lead_tags';
SET @constraintname = 'lead_tags_tagId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_tags` ADD CONSTRAINT `lead_tags_tagId_fkey` FOREIGN KEY (`tagId`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_tags.contactId -> contacts.id
SET @tablename = 'contact_tags';
SET @constraintname = 'contact_tags_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_tags` ADD CONSTRAINT `contact_tags_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_tags.tagId -> tags.id
SET @tablename = 'contact_tags';
SET @constraintname = 'contact_tags_tagId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_tags` ADD CONSTRAINT `contact_tags_tagId_fkey` FOREIGN KEY (`tagId`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: account_tags.accountId -> accounts.id
SET @tablename = 'account_tags';
SET @constraintname = 'account_tags_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_tags` ADD CONSTRAINT `account_tags_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: account_tags.tagId -> tags.id
SET @tablename = 'account_tags';
SET @constraintname = 'account_tags_tagId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_tags` ADD CONSTRAINT `account_tags_tagId_fkey` FOREIGN KEY (`tagId`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deal_tags.dealId -> deals.id
SET @tablename = 'deal_tags';
SET @constraintname = 'deal_tags_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deal_tags` ADD CONSTRAINT `deal_tags_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deal_tags.tagId -> tags.id
SET @tablename = 'deal_tags';
SET @constraintname = 'deal_tags_tagId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deal_tags` ADD CONSTRAINT `deal_tags_tagId_fkey` FOREIGN KEY (`tagId`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.companyId -> companies.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.uploadedById -> users.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_uploadedById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_uploadedById_fkey` FOREIGN KEY (`uploadedById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.leadId -> leads.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.contactId -> contacts.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.accountId -> accounts.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.dealId -> deals.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.activityId -> activities.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_activityId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_activityId_fkey` FOREIGN KEY (`activityId`) REFERENCES `activities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.opportunityId -> opportunities.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_opportunityId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_opportunityId_fkey` FOREIGN KEY (`opportunityId`) REFERENCES `opportunities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.salesOrderId -> sales_orders.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_salesOrderId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_salesOrderId_fkey` FOREIGN KEY (`salesOrderId`) REFERENCES `sales_orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attachments.caseId -> cases.id
SET @tablename = 'attachments';
SET @constraintname = 'attachments_caseId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attachments` ADD CONSTRAINT `attachments_caseId_fkey` FOREIGN KEY (`caseId`) REFERENCES `cases`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notes.companyId -> companies.id
SET @tablename = 'notes';
SET @constraintname = 'notes_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notes` ADD CONSTRAINT `notes_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notes.createdById -> users.id
SET @tablename = 'notes';
SET @constraintname = 'notes_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notes` ADD CONSTRAINT `notes_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notes.leadId -> leads.id
SET @tablename = 'notes';
SET @constraintname = 'notes_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notes` ADD CONSTRAINT `notes_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notes.contactId -> contacts.id
SET @tablename = 'notes';
SET @constraintname = 'notes_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notes` ADD CONSTRAINT `notes_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notes.accountId -> accounts.id
SET @tablename = 'notes';
SET @constraintname = 'notes_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notes` ADD CONSTRAINT `notes_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notes.dealId -> deals.id
SET @tablename = 'notes';
SET @constraintname = 'notes_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notes` ADD CONSTRAINT `notes_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: email_templates.companyId -> companies.id
SET @tablename = 'email_templates';
SET @constraintname = 'email_templates_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `email_templates` ADD CONSTRAINT `email_templates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: email_templates.createdById -> users.id
SET @tablename = 'email_templates';
SET @constraintname = 'email_templates_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `email_templates` ADD CONSTRAINT `email_templates_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: products.companyId -> companies.id
SET @tablename = 'products';
SET @constraintname = 'products_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `products` ADD CONSTRAINT `products_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: products.createdById -> users.id
SET @tablename = 'products';
SET @constraintname = 'products_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `products` ADD CONSTRAINT `products_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deal_products.dealId -> deals.id
SET @tablename = 'deal_products';
SET @constraintname = 'deal_products_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deal_products` ADD CONSTRAINT `deal_products_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deal_products.productId -> products.id
SET @tablename = 'deal_products';
SET @constraintname = 'deal_products_productId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deal_products` ADD CONSTRAINT `deal_products_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: campaigns.companyId -> companies.id
SET @tablename = 'campaigns';
SET @constraintname = 'campaigns_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `campaigns` ADD CONSTRAINT `campaigns_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: campaigns.createdById -> users.id
SET @tablename = 'campaigns';
SET @constraintname = 'campaigns_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `campaigns` ADD CONSTRAINT `campaigns_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: campaigns.leadId -> leads.id
SET @tablename = 'campaigns';
SET @constraintname = 'campaigns_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `campaigns` ADD CONSTRAINT `campaigns_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: campaigns.contactId -> contacts.id
SET @tablename = 'campaigns';
SET @constraintname = 'campaigns_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `campaigns` ADD CONSTRAINT `campaigns_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: campaigns.accountId -> accounts.id
SET @tablename = 'campaigns';
SET @constraintname = 'campaigns_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `campaigns` ADD CONSTRAINT `campaigns_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: campaign_members.companyId -> companies.id
SET @tablename = 'campaign_members';
SET @constraintname = 'campaign_members_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `campaign_members` ADD CONSTRAINT `campaign_members_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: campaign_members.campaignId -> campaigns.id
SET @tablename = 'campaign_members';
SET @constraintname = 'campaign_members_campaignId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `campaign_members` ADD CONSTRAINT `campaign_members_campaignId_fkey` FOREIGN KEY (`campaignId`) REFERENCES `campaigns`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_forecasts.companyId -> companies.id
SET @tablename = 'sales_forecasts';
SET @constraintname = 'sales_forecasts_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecasts` ADD CONSTRAINT `sales_forecasts_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_forecasts.createdById -> users.id
SET @tablename = 'sales_forecasts';
SET @constraintname = 'sales_forecasts_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecasts` ADD CONSTRAINT `sales_forecasts_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_forecast_items.companyId -> companies.id
SET @tablename = 'sales_forecast_items';
SET @constraintname = 'sales_forecast_items_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_items` ADD CONSTRAINT `sales_forecast_items_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_forecast_items.forecastId -> sales_forecasts.id
SET @tablename = 'sales_forecast_items';
SET @constraintname = 'sales_forecast_items_forecastId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_items` ADD CONSTRAINT `sales_forecast_items_forecastId_fkey` FOREIGN KEY (`forecastId`) REFERENCES `sales_forecasts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_forecast_items.userId -> users.id
SET @tablename = 'sales_forecast_items';
SET @constraintname = 'sales_forecast_items_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_items` ADD CONSTRAINT `sales_forecast_items_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_forecast_items.territoryId -> territories.id
SET @tablename = 'sales_forecast_items';
SET @constraintname = 'sales_forecast_items_territoryId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_items` ADD CONSTRAINT `sales_forecast_items_territoryId_fkey` FOREIGN KEY (`territoryId`) REFERENCES `territories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_forecast_adjustments.companyId -> companies.id
SET @tablename = 'sales_forecast_adjustments';
SET @constraintname = 'sales_forecast_adjustments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_adjustments` ADD CONSTRAINT `sales_forecast_adjustments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_forecast_adjustments.forecastId -> sales_forecasts.id
SET @tablename = 'sales_forecast_adjustments';
SET @constraintname = 'sales_forecast_adjustments_forecastId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_adjustments` ADD CONSTRAINT `sales_forecast_adjustments_forecastId_fkey` FOREIGN KEY (`forecastId`) REFERENCES `sales_forecasts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_forecast_adjustments.itemId -> sales_forecast_items.id
SET @tablename = 'sales_forecast_adjustments';
SET @constraintname = 'sales_forecast_adjustments_itemId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_adjustments` ADD CONSTRAINT `sales_forecast_adjustments_itemId_fkey` FOREIGN KEY (`itemId`) REFERENCES `sales_forecast_items`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_forecast_adjustments.adjustedBy -> users.id
SET @tablename = 'sales_forecast_adjustments';
SET @constraintname = 'sales_forecast_adjustments_adjustedBy_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_forecast_adjustments` ADD CONSTRAINT `sales_forecast_adjustments_adjustedBy_fkey` FOREIGN KEY (`adjustedBy`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: territories.companyId -> companies.id
SET @tablename = 'territories';
SET @constraintname = 'territories_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `territories` ADD CONSTRAINT `territories_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: territories.parentId -> territories.id
SET @tablename = 'territories';
SET @constraintname = 'territories_parentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `territories` ADD CONSTRAINT `territories_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `territories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: territory_assignments.companyId -> companies.id
SET @tablename = 'territory_assignments';
SET @constraintname = 'territory_assignments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `territory_assignments` ADD CONSTRAINT `territory_assignments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: territory_assignments.territoryId -> territories.id
SET @tablename = 'territory_assignments';
SET @constraintname = 'territory_assignments_territoryId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `territory_assignments` ADD CONSTRAINT `territory_assignments_territoryId_fkey` FOREIGN KEY (`territoryId`) REFERENCES `territories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: territory_assignments.assignedBy -> users.id
SET @tablename = 'territory_assignments';
SET @constraintname = 'territory_assignments_assignedBy_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `territory_assignments` ADD CONSTRAINT `territory_assignments_assignedBy_fkey` FOREIGN KEY (`assignedBy`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: territory_assignments.accountId -> accounts.id
SET @tablename = 'territory_assignments';
SET @constraintname = 'territory_assignments_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `territory_assignments` ADD CONSTRAINT `territory_assignments_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: partners.companyId -> companies.id
SET @tablename = 'partners';
SET @constraintname = 'partners_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partners` ADD CONSTRAINT `partners_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: partners.createdById -> users.id
SET @tablename = 'partners';
SET @constraintname = 'partners_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partners` ADD CONSTRAINT `partners_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: partners.accountId -> accounts.id
SET @tablename = 'partners';
SET @constraintname = 'partners_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partners` ADD CONSTRAINT `partners_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: partners.partnerProgramId -> partner_programs.id
SET @tablename = 'partners';
SET @constraintname = 'partners_partnerProgramId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partners` ADD CONSTRAINT `partners_partnerProgramId_fkey` FOREIGN KEY (`partnerProgramId`) REFERENCES `partner_programs`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: partner_programs.companyId -> companies.id
SET @tablename = 'partner_programs';
SET @constraintname = 'partner_programs_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partner_programs` ADD CONSTRAINT `partner_programs_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: partner_programs.createdById -> users.id
SET @tablename = 'partner_programs';
SET @constraintname = 'partner_programs_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partner_programs` ADD CONSTRAINT `partner_programs_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: partner_referrals.companyId -> companies.id
SET @tablename = 'partner_referrals';
SET @constraintname = 'partner_referrals_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partner_referrals` ADD CONSTRAINT `partner_referrals_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: partner_referrals.partnerId -> partners.id
SET @tablename = 'partner_referrals';
SET @constraintname = 'partner_referrals_partnerId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partner_referrals` ADD CONSTRAINT `partner_referrals_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partners`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: partner_referrals.leadId -> leads.id
SET @tablename = 'partner_referrals';
SET @constraintname = 'partner_referrals_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partner_referrals` ADD CONSTRAINT `partner_referrals_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: partner_referrals.dealId -> deals.id
SET @tablename = 'partner_referrals';
SET @constraintname = 'partner_referrals_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `partner_referrals` ADD CONSTRAINT `partner_referrals_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contracts.companyId -> companies.id
SET @tablename = 'contracts';
SET @constraintname = 'contracts_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contracts` ADD CONSTRAINT `contracts_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contracts.createdById -> users.id
SET @tablename = 'contracts';
SET @constraintname = 'contracts_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contracts` ADD CONSTRAINT `contracts_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contracts.accountId -> accounts.id
SET @tablename = 'contracts';
SET @constraintname = 'contracts_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contracts` ADD CONSTRAINT `contracts_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contracts.contactId -> contacts.id
SET @tablename = 'contracts';
SET @constraintname = 'contracts_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contracts` ADD CONSTRAINT `contracts_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contracts.dealId -> deals.id
SET @tablename = 'contracts';
SET @constraintname = 'contracts_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contracts` ADD CONSTRAINT `contracts_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contract_line_items.companyId -> companies.id
SET @tablename = 'contract_line_items';
SET @constraintname = 'contract_line_items_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_line_items` ADD CONSTRAINT `contract_line_items_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contract_line_items.contractId -> contracts.id
SET @tablename = 'contract_line_items';
SET @constraintname = 'contract_line_items_contractId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_line_items` ADD CONSTRAINT `contract_line_items_contractId_fkey` FOREIGN KEY (`contractId`) REFERENCES `contracts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contract_line_items.productId -> products.id
SET @tablename = 'contract_line_items';
SET @constraintname = 'contract_line_items_productId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_line_items` ADD CONSTRAINT `contract_line_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contract_renewals.companyId -> companies.id
SET @tablename = 'contract_renewals';
SET @constraintname = 'contract_renewals_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_renewals` ADD CONSTRAINT `contract_renewals_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contract_renewals.createdById -> users.id
SET @tablename = 'contract_renewals';
SET @constraintname = 'contract_renewals_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_renewals` ADD CONSTRAINT `contract_renewals_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contract_renewals.contractId -> contracts.id
SET @tablename = 'contract_renewals';
SET @constraintname = 'contract_renewals_contractId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_renewals` ADD CONSTRAINT `contract_renewals_contractId_fkey` FOREIGN KEY (`contractId`) REFERENCES `contracts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contract_amendments.companyId -> companies.id
SET @tablename = 'contract_amendments';
SET @constraintname = 'contract_amendments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_amendments` ADD CONSTRAINT `contract_amendments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contract_amendments.createdById -> users.id
SET @tablename = 'contract_amendments';
SET @constraintname = 'contract_amendments_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_amendments` ADD CONSTRAINT `contract_amendments_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contract_amendments.contractId -> contracts.id
SET @tablename = 'contract_amendments';
SET @constraintname = 'contract_amendments_contractId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contract_amendments` ADD CONSTRAINT `contract_amendments_contractId_fkey` FOREIGN KEY (`contractId`) REFERENCES `contracts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quotes.companyId -> companies.id
SET @tablename = 'quotes';
SET @constraintname = 'quotes_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quotes` ADD CONSTRAINT `quotes_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quotes.createdById -> users.id
SET @tablename = 'quotes';
SET @constraintname = 'quotes_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quotes` ADD CONSTRAINT `quotes_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quotes.accountId -> accounts.id
SET @tablename = 'quotes';
SET @constraintname = 'quotes_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quotes` ADD CONSTRAINT `quotes_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: quotes.contactId -> contacts.id
SET @tablename = 'quotes';
SET @constraintname = 'quotes_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quotes` ADD CONSTRAINT `quotes_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: quotes.dealId -> deals.id
SET @tablename = 'quotes';
SET @constraintname = 'quotes_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quotes` ADD CONSTRAINT `quotes_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: quote_line_items.companyId -> companies.id
SET @tablename = 'quote_line_items';
SET @constraintname = 'quote_line_items_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quote_line_items` ADD CONSTRAINT `quote_line_items_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quote_line_items.quoteId -> quotes.id
SET @tablename = 'quote_line_items';
SET @constraintname = 'quote_line_items_quoteId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quote_line_items` ADD CONSTRAINT `quote_line_items_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `quotes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quote_line_items.productId -> products.id
SET @tablename = 'quote_line_items';
SET @constraintname = 'quote_line_items_productId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quote_line_items` ADD CONSTRAINT `quote_line_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: quote_versions.companyId -> companies.id
SET @tablename = 'quote_versions';
SET @constraintname = 'quote_versions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quote_versions` ADD CONSTRAINT `quote_versions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quote_versions.createdById -> users.id
SET @tablename = 'quote_versions';
SET @constraintname = 'quote_versions_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quote_versions` ADD CONSTRAINT `quote_versions_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quote_versions.quoteId -> quotes.id
SET @tablename = 'quote_versions';
SET @constraintname = 'quote_versions_quoteId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quote_versions` ADD CONSTRAINT `quote_versions_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `quotes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunities.companyId -> companies.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunities.createdById -> users.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunities.assignedToId -> users.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_assignedToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunities.accountId -> accounts.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: opportunities.contactId -> contacts.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: opportunities.leadId -> leads.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: opportunities.dealId -> deals.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: opportunities.quoteId -> quotes.id
SET @tablename = 'opportunities';
SET @constraintname = 'opportunities_quoteId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunities` ADD CONSTRAINT `opportunities_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `quotes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: opportunity_products.companyId -> companies.id
SET @tablename = 'opportunity_products';
SET @constraintname = 'opportunity_products_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunity_products` ADD CONSTRAINT `opportunity_products_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunity_products.opportunityId -> opportunities.id
SET @tablename = 'opportunity_products';
SET @constraintname = 'opportunity_products_opportunityId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunity_products` ADD CONSTRAINT `opportunity_products_opportunityId_fkey` FOREIGN KEY (`opportunityId`) REFERENCES `opportunities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunity_products.productId -> products.id
SET @tablename = 'opportunity_products';
SET @constraintname = 'opportunity_products_productId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunity_products` ADD CONSTRAINT `opportunity_products_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunity_competitors.companyId -> companies.id
SET @tablename = 'opportunity_competitors';
SET @constraintname = 'opportunity_competitors_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunity_competitors` ADD CONSTRAINT `opportunity_competitors_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: opportunity_competitors.opportunityId -> opportunities.id
SET @tablename = 'opportunity_competitors';
SET @constraintname = 'opportunity_competitors_opportunityId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `opportunity_competitors` ADD CONSTRAINT `opportunity_competitors_opportunityId_fkey` FOREIGN KEY (`opportunityId`) REFERENCES `opportunities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_orders.companyId -> companies.id
SET @tablename = 'sales_orders';
SET @constraintname = 'sales_orders_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_orders` ADD CONSTRAINT `sales_orders_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_orders.createdById -> users.id
SET @tablename = 'sales_orders';
SET @constraintname = 'sales_orders_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_orders` ADD CONSTRAINT `sales_orders_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_orders.quoteId -> quotes.id
SET @tablename = 'sales_orders';
SET @constraintname = 'sales_orders_quoteId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_orders` ADD CONSTRAINT `sales_orders_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `quotes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_orders.dealId -> deals.id
SET @tablename = 'sales_orders';
SET @constraintname = 'sales_orders_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_orders` ADD CONSTRAINT `sales_orders_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_orders.opportunityId -> opportunities.id
SET @tablename = 'sales_orders';
SET @constraintname = 'sales_orders_opportunityId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_orders` ADD CONSTRAINT `sales_orders_opportunityId_fkey` FOREIGN KEY (`opportunityId`) REFERENCES `opportunities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_orders.accountId -> accounts.id
SET @tablename = 'sales_orders';
SET @constraintname = 'sales_orders_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_orders` ADD CONSTRAINT `sales_orders_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_orders.contactId -> contacts.id
SET @tablename = 'sales_orders';
SET @constraintname = 'sales_orders_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_orders` ADD CONSTRAINT `sales_orders_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: sales_order_line_items.companyId -> companies.id
SET @tablename = 'sales_order_line_items';
SET @constraintname = 'sales_order_line_items_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_order_line_items` ADD CONSTRAINT `sales_order_line_items_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_order_line_items.orderId -> sales_orders.id
SET @tablename = 'sales_order_line_items';
SET @constraintname = 'sales_order_line_items_orderId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_order_line_items` ADD CONSTRAINT `sales_order_line_items_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `sales_orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_order_line_items.productId -> products.id
SET @tablename = 'sales_order_line_items';
SET @constraintname = 'sales_order_line_items_productId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_order_line_items` ADD CONSTRAINT `sales_order_line_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: shipments.companyId -> companies.id
SET @tablename = 'shipments';
SET @constraintname = 'shipments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `shipments` ADD CONSTRAINT `shipments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: shipments.createdById -> users.id
SET @tablename = 'shipments';
SET @constraintname = 'shipments_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `shipments` ADD CONSTRAINT `shipments_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: shipments.orderId -> sales_orders.id
SET @tablename = 'shipments';
SET @constraintname = 'shipments_orderId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `shipments` ADD CONSTRAINT `shipments_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `sales_orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: shipment_items.companyId -> companies.id
SET @tablename = 'shipment_items';
SET @constraintname = 'shipment_items_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `shipment_items` ADD CONSTRAINT `shipment_items_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: shipment_items.shipmentId -> shipments.id
SET @tablename = 'shipment_items';
SET @constraintname = 'shipment_items_shipmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `shipment_items` ADD CONSTRAINT `shipment_items_shipmentId_fkey` FOREIGN KEY (`shipmentId`) REFERENCES `shipments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: shipment_items.orderLineItemId -> sales_order_line_items.id
SET @tablename = 'shipment_items';
SET @constraintname = 'shipment_items_orderLineItemId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `shipment_items` ADD CONSTRAINT `shipment_items_orderLineItemId_fkey` FOREIGN KEY (`orderLineItemId`) REFERENCES `sales_order_line_items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: cases.companyId -> companies.id
SET @tablename = 'cases';
SET @constraintname = 'cases_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cases` ADD CONSTRAINT `cases_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: cases.createdById -> users.id
SET @tablename = 'cases';
SET @constraintname = 'cases_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cases` ADD CONSTRAINT `cases_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: cases.assignedToId -> users.id
SET @tablename = 'cases';
SET @constraintname = 'cases_assignedToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cases` ADD CONSTRAINT `cases_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: cases.accountId -> accounts.id
SET @tablename = 'cases';
SET @constraintname = 'cases_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cases` ADD CONSTRAINT `cases_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: cases.contactId -> contacts.id
SET @tablename = 'cases';
SET @constraintname = 'cases_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cases` ADD CONSTRAINT `cases_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: cases.productId -> products.id
SET @tablename = 'cases';
SET @constraintname = 'cases_productId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cases` ADD CONSTRAINT `cases_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: case_comments.companyId -> companies.id
SET @tablename = 'case_comments';
SET @constraintname = 'case_comments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `case_comments` ADD CONSTRAINT `case_comments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: case_comments.caseId -> cases.id
SET @tablename = 'case_comments';
SET @constraintname = 'case_comments_caseId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `case_comments` ADD CONSTRAINT `case_comments_caseId_fkey` FOREIGN KEY (`caseId`) REFERENCES `cases`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: case_comments.userId -> users.id
SET @tablename = 'case_comments';
SET @constraintname = 'case_comments_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `case_comments` ADD CONSTRAINT `case_comments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_scoring_rules.companyId -> companies.id
SET @tablename = 'lead_scoring_rules';
SET @constraintname = 'lead_scoring_rules_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_scoring_rules` ADD CONSTRAINT `lead_scoring_rules_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_scoring_rules.createdById -> users.id
SET @tablename = 'lead_scoring_rules';
SET @constraintname = 'lead_scoring_rules_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_scoring_rules` ADD CONSTRAINT `lead_scoring_rules_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_routing_rules.companyId -> companies.id
SET @tablename = 'lead_routing_rules';
SET @constraintname = 'lead_routing_rules_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_routing_rules` ADD CONSTRAINT `lead_routing_rules_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_routing_rules.createdById -> users.id
SET @tablename = 'lead_routing_rules';
SET @constraintname = 'lead_routing_rules_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_routing_rules` ADD CONSTRAINT `lead_routing_rules_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_routing_rules.assignToId -> users.id
SET @tablename = 'lead_routing_rules';
SET @constraintname = 'lead_routing_rules_assignToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_routing_rules` ADD CONSTRAINT `lead_routing_rules_assignToId_fkey` FOREIGN KEY (`assignToId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: lead_routing_rules.territoryId -> territories.id
SET @tablename = 'lead_routing_rules';
SET @constraintname = 'lead_routing_rules_territoryId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_routing_rules` ADD CONSTRAINT `lead_routing_rules_territoryId_fkey` FOREIGN KEY (`territoryId`) REFERENCES `territories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: account_relationships.companyId -> companies.id
SET @tablename = 'account_relationships';
SET @constraintname = 'account_relationships_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_relationships` ADD CONSTRAINT `account_relationships_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: account_relationships.createdById -> users.id
SET @tablename = 'account_relationships';
SET @constraintname = 'account_relationships_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_relationships` ADD CONSTRAINT `account_relationships_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: account_relationships.accountId -> accounts.id
SET @tablename = 'account_relationships';
SET @constraintname = 'account_relationships_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_relationships` ADD CONSTRAINT `account_relationships_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: account_relationships.relatedAccountId -> accounts.id
SET @tablename = 'account_relationships';
SET @constraintname = 'account_relationships_relatedAccountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_relationships` ADD CONSTRAINT `account_relationships_relatedAccountId_fkey` FOREIGN KEY (`relatedAccountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_relationships.companyId -> companies.id
SET @tablename = 'contact_relationships';
SET @constraintname = 'contact_relationships_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_relationships` ADD CONSTRAINT `contact_relationships_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_relationships.createdById -> users.id
SET @tablename = 'contact_relationships';
SET @constraintname = 'contact_relationships_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_relationships` ADD CONSTRAINT `contact_relationships_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_relationships.contactId -> contacts.id
SET @tablename = 'contact_relationships';
SET @constraintname = 'contact_relationships_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_relationships` ADD CONSTRAINT `contact_relationships_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_relationships.relatedContactId -> contacts.id
SET @tablename = 'contact_relationships';
SET @constraintname = 'contact_relationships_relatedContactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_relationships` ADD CONSTRAINT `contact_relationships_relatedContactId_fkey` FOREIGN KEY (`relatedContactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_books.companyId -> companies.id
SET @tablename = 'price_books';
SET @constraintname = 'price_books_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_books` ADD CONSTRAINT `price_books_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_books.createdById -> users.id
SET @tablename = 'price_books';
SET @constraintname = 'price_books_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_books` ADD CONSTRAINT `price_books_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_book_entries.companyId -> companies.id
SET @tablename = 'price_book_entries';
SET @constraintname = 'price_book_entries_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_book_entries` ADD CONSTRAINT `price_book_entries_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_book_entries.priceBookId -> price_books.id
SET @tablename = 'price_book_entries';
SET @constraintname = 'price_book_entries_priceBookId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_book_entries` ADD CONSTRAINT `price_book_entries_priceBookId_fkey` FOREIGN KEY (`priceBookId`) REFERENCES `price_books`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_book_entries.productId -> products.id
SET @tablename = 'price_book_entries';
SET @constraintname = 'price_book_entries_productId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_book_entries` ADD CONSTRAINT `price_book_entries_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_book_assignments.companyId -> companies.id
SET @tablename = 'price_book_assignments';
SET @constraintname = 'price_book_assignments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_book_assignments` ADD CONSTRAINT `price_book_assignments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_book_assignments.priceBookId -> price_books.id
SET @tablename = 'price_book_assignments';
SET @constraintname = 'price_book_assignments_priceBookId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_book_assignments` ADD CONSTRAINT `price_book_assignments_priceBookId_fkey` FOREIGN KEY (`priceBookId`) REFERENCES `price_books`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: price_book_assignments.accountId -> accounts.id
SET @tablename = 'price_book_assignments';
SET @constraintname = 'price_book_assignments_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `price_book_assignments` ADD CONSTRAINT `price_book_assignments_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_processes.companyId -> companies.id
SET @tablename = 'sales_processes';
SET @constraintname = 'sales_processes_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_processes` ADD CONSTRAINT `sales_processes_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_processes.createdById -> users.id
SET @tablename = 'sales_processes';
SET @constraintname = 'sales_processes_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_processes` ADD CONSTRAINT `sales_processes_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_process_stages.companyId -> companies.id
SET @tablename = 'sales_process_stages';
SET @constraintname = 'sales_process_stages_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_process_stages` ADD CONSTRAINT `sales_process_stages_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: sales_process_stages.processId -> sales_processes.id
SET @tablename = 'sales_process_stages';
SET @constraintname = 'sales_process_stages_processId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `sales_process_stages` ADD CONSTRAINT `sales_process_stages_processId_fkey` FOREIGN KEY (`processId`) REFERENCES `sales_processes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: crm_reports.companyId -> companies.id
SET @tablename = 'crm_reports';
SET @constraintname = 'crm_reports_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `crm_reports` ADD CONSTRAINT `crm_reports_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: crm_reports.createdById -> users.id
SET @tablename = 'crm_reports';
SET @constraintname = 'crm_reports_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `crm_reports` ADD CONSTRAINT `crm_reports_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: crm_dashboards.companyId -> companies.id
SET @tablename = 'crm_dashboards';
SET @constraintname = 'crm_dashboards_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `crm_dashboards` ADD CONSTRAINT `crm_dashboards_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: crm_dashboards.createdById -> users.id
SET @tablename = 'crm_dashboards';
SET @constraintname = 'crm_dashboards_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `crm_dashboards` ADD CONSTRAINT `crm_dashboards_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: crm_dashboard_widgets.companyId -> companies.id
SET @tablename = 'crm_dashboard_widgets';
SET @constraintname = 'crm_dashboard_widgets_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `crm_dashboard_widgets` ADD CONSTRAINT `crm_dashboard_widgets_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: crm_dashboard_widgets.dashboardId -> dashboards.id
SET @tablename = 'crm_dashboard_widgets';
SET @constraintname = 'crm_dashboard_widgets_dashboardId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `crm_dashboard_widgets` ADD CONSTRAINT `crm_dashboard_widgets_dashboardId_fkey` FOREIGN KEY (`dashboardId`) REFERENCES `dashboards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: social_profiles.companyId -> companies.id
SET @tablename = 'social_profiles';
SET @constraintname = 'social_profiles_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `social_profiles` ADD CONSTRAINT `social_profiles_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: social_profiles.leadId -> leads.id
SET @tablename = 'social_profiles';
SET @constraintname = 'social_profiles_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `social_profiles` ADD CONSTRAINT `social_profiles_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: social_profiles.contactId -> contacts.id
SET @tablename = 'social_profiles';
SET @constraintname = 'social_profiles_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `social_profiles` ADD CONSTRAINT `social_profiles_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: social_interactions.companyId -> companies.id
SET @tablename = 'social_interactions';
SET @constraintname = 'social_interactions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `social_interactions` ADD CONSTRAINT `social_interactions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: social_interactions.socialProfileId -> social_profiles.id
SET @tablename = 'social_interactions';
SET @constraintname = 'social_interactions_socialProfileId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `social_interactions` ADD CONSTRAINT `social_interactions_socialProfileId_fkey` FOREIGN KEY (`socialProfileId`) REFERENCES `social_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employees.companyId -> companies.id
SET @tablename = 'employees';
SET @constraintname = 'employees_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employees` ADD CONSTRAINT `employees_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employees.userId -> users.id
SET @tablename = 'employees';
SET @constraintname = 'employees_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employees` ADD CONSTRAINT `employees_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: employees.departmentId -> departments.id
SET @tablename = 'employees';
SET @constraintname = 'employees_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employees` ADD CONSTRAINT `employees_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: employees.designationId -> designations.id
SET @tablename = 'employees';
SET @constraintname = 'employees_designationId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employees` ADD CONSTRAINT `employees_designationId_fkey` FOREIGN KEY (`designationId`) REFERENCES `designations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: departments.companyId -> companies.id
SET @tablename = 'departments';
SET @constraintname = 'departments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `departments` ADD CONSTRAINT `departments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: designations.companyId -> companies.id
SET @tablename = 'designations';
SET @constraintname = 'designations_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `designations` ADD CONSTRAINT `designations_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: designations.departmentId -> departments.id
SET @tablename = 'designations';
SET @constraintname = 'designations_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `designations` ADD CONSTRAINT `designations_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: attendances.employeeId -> employees.id
SET @tablename = 'attendances';
SET @constraintname = 'attendances_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attendances` ADD CONSTRAINT `attendances_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: attendances.companyId -> companies.id
SET @tablename = 'attendances';
SET @constraintname = 'attendances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `attendances` ADD CONSTRAINT `attendances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leave_requests.employeeId -> employees.id
SET @tablename = 'leave_requests';
SET @constraintname = 'leave_requests_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leave_requests` ADD CONSTRAINT `leave_requests_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leave_requests.companyId -> companies.id
SET @tablename = 'leave_requests';
SET @constraintname = 'leave_requests_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leave_requests` ADD CONSTRAINT `leave_requests_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leave_configurations.companyId -> companies.id
SET @tablename = 'leave_configurations';
SET @constraintname = 'leave_configurations_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leave_configurations` ADD CONSTRAINT `leave_configurations_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: leave_types.companyId -> companies.id
SET @tablename = 'leave_types';
SET @constraintname = 'leave_types_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `leave_types` ADD CONSTRAINT `leave_types_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payrolls.employeeId -> employees.id
SET @tablename = 'payrolls';
SET @constraintname = 'payrolls_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payrolls` ADD CONSTRAINT `payrolls_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payrolls.companyId -> companies.id
SET @tablename = 'payrolls';
SET @constraintname = 'payrolls_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payrolls` ADD CONSTRAINT `payrolls_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payrolls.payrollTemplateId -> payroll_templates.id
SET @tablename = 'payrolls';
SET @constraintname = 'payrolls_payrollTemplateId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payrolls` ADD CONSTRAINT `payrolls_payrollTemplateId_fkey` FOREIGN KEY (`payrollTemplateId`) REFERENCES `payroll_templates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: payroll_transactions.payrollId -> payrolls.id
SET @tablename = 'payroll_transactions';
SET @constraintname = 'payroll_transactions_payrollId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payroll_transactions` ADD CONSTRAINT `payroll_transactions_payrollId_fkey` FOREIGN KEY (`payrollId`) REFERENCES `payrolls`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payroll_transactions.companyId -> companies.id
SET @tablename = 'payroll_transactions';
SET @constraintname = 'payroll_transactions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payroll_transactions` ADD CONSTRAINT `payroll_transactions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: currency_exchange_rates.companyId -> companies.id
SET @tablename = 'currency_exchange_rates';
SET @constraintname = 'currency_exchange_rates_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `currency_exchange_rates` ADD CONSTRAINT `currency_exchange_rates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: currencies.companyId -> companies.id
SET @tablename = 'currencies';
SET @constraintname = 'currencies_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `currencies` ADD CONSTRAINT `currencies_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payroll_configurations.companyId -> companies.id
SET @tablename = 'payroll_configurations';
SET @constraintname = 'payroll_configurations_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payroll_configurations` ADD CONSTRAINT `payroll_configurations_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payroll_templates.companyId -> companies.id
SET @tablename = 'payroll_templates';
SET @constraintname = 'payroll_templates_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payroll_templates` ADD CONSTRAINT `payroll_templates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: invoices.companyId -> companies.id
SET @tablename = 'invoices';
SET @constraintname = 'invoices_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `invoices` ADD CONSTRAINT `invoices_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: invoices.createdById -> users.id
SET @tablename = 'invoices';
SET @constraintname = 'invoices_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `invoices` ADD CONSTRAINT `invoices_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: invoices.orderId -> sales_orders.id
SET @tablename = 'invoices';
SET @constraintname = 'invoices_orderId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `invoices` ADD CONSTRAINT `invoices_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `sales_orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: payments.invoiceId -> invoices.id
SET @tablename = 'payments';
SET @constraintname = 'payments_invoiceId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payments` ADD CONSTRAINT `payments_invoiceId_fkey` FOREIGN KEY (`invoiceId`) REFERENCES `invoices`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payments.userId -> users.id
SET @tablename = 'payments';
SET @constraintname = 'payments_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payments` ADD CONSTRAINT `payments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: payments.companyId -> companies.id
SET @tablename = 'payments';
SET @constraintname = 'payments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `payments` ADD CONSTRAINT `payments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: kanban_boards.companyId -> companies.id
SET @tablename = 'kanban_boards';
SET @constraintname = 'kanban_boards_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `kanban_boards` ADD CONSTRAINT `kanban_boards_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: kanban_boards.createdById -> users.id
SET @tablename = 'kanban_boards';
SET @constraintname = 'kanban_boards_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `kanban_boards` ADD CONSTRAINT `kanban_boards_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: kanban_columns.boardId -> kanban_boards.id
SET @tablename = 'kanban_columns';
SET @constraintname = 'kanban_columns_boardId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `kanban_columns` ADD CONSTRAINT `kanban_columns_boardId_fkey` FOREIGN KEY (`boardId`) REFERENCES `kanban_boards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: kanban_cards.boardId -> kanban_boards.id
SET @tablename = 'kanban_cards';
SET @constraintname = 'kanban_cards_boardId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `kanban_cards` ADD CONSTRAINT `kanban_cards_boardId_fkey` FOREIGN KEY (`boardId`) REFERENCES `kanban_boards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: kanban_cards.columnId -> kanban_columns.id
SET @tablename = 'kanban_cards';
SET @constraintname = 'kanban_cards_columnId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `kanban_cards` ADD CONSTRAINT `kanban_cards_columnId_fkey` FOREIGN KEY (`columnId`) REFERENCES `kanban_columns`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: kanban_cards.assignedToId -> users.id
SET @tablename = 'kanban_cards';
SET @constraintname = 'kanban_cards_assignedToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `kanban_cards` ADD CONSTRAINT `kanban_cards_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: kanban_cards.createdById -> users.id
SET @tablename = 'kanban_cards';
SET @constraintname = 'kanban_cards_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `kanban_cards` ADD CONSTRAINT `kanban_cards_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: dashboards.companyId -> companies.id
SET @tablename = 'dashboards';
SET @constraintname = 'dashboards_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `dashboards` ADD CONSTRAINT `dashboards_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: dashboard_widgets.dashboardId -> dashboards.id
SET @tablename = 'dashboard_widgets';
SET @constraintname = 'dashboard_widgets_dashboardId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `dashboard_widgets` ADD CONSTRAINT `dashboard_widgets_dashboardId_fkey` FOREIGN KEY (`dashboardId`) REFERENCES `dashboards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: dashboard_widgets.userId -> users.id
SET @tablename = 'dashboard_widgets';
SET @constraintname = 'dashboard_widgets_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `dashboard_widgets` ADD CONSTRAINT `dashboard_widgets_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: activity_sources.companyId -> companies.id
SET @tablename = 'activity_sources';
SET @constraintname = 'activity_sources_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `activity_sources` ADD CONSTRAINT `activity_sources_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: statuses.companyId -> companies.id
SET @tablename = 'statuses';
SET @constraintname = 'statuses_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `statuses` ADD CONSTRAINT `statuses_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: custom_fields.companyId -> companies.id
SET @tablename = 'custom_fields';
SET @constraintname = 'custom_fields_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `custom_fields` ADD CONSTRAINT `custom_fields_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_custom_fields.leadId -> leads.id
SET @tablename = 'lead_custom_fields';
SET @constraintname = 'lead_custom_fields_leadId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_custom_fields` ADD CONSTRAINT `lead_custom_fields_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: lead_custom_fields.customFieldId -> custom_fields.id
SET @tablename = 'lead_custom_fields';
SET @constraintname = 'lead_custom_fields_customFieldId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `lead_custom_fields` ADD CONSTRAINT `lead_custom_fields_customFieldId_fkey` FOREIGN KEY (`customFieldId`) REFERENCES `custom_fields`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_custom_fields.contactId -> contacts.id
SET @tablename = 'contact_custom_fields';
SET @constraintname = 'contact_custom_fields_contactId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_custom_fields` ADD CONSTRAINT `contact_custom_fields_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `contacts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contact_custom_fields.customFieldId -> custom_fields.id
SET @tablename = 'contact_custom_fields';
SET @constraintname = 'contact_custom_fields_customFieldId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contact_custom_fields` ADD CONSTRAINT `contact_custom_fields_customFieldId_fkey` FOREIGN KEY (`customFieldId`) REFERENCES `custom_fields`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: account_custom_fields.accountId -> accounts.id
SET @tablename = 'account_custom_fields';
SET @constraintname = 'account_custom_fields_accountId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_custom_fields` ADD CONSTRAINT `account_custom_fields_accountId_fkey` FOREIGN KEY (`accountId`) REFERENCES `accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: account_custom_fields.customFieldId -> custom_fields.id
SET @tablename = 'account_custom_fields';
SET @constraintname = 'account_custom_fields_customFieldId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `account_custom_fields` ADD CONSTRAINT `account_custom_fields_customFieldId_fkey` FOREIGN KEY (`customFieldId`) REFERENCES `custom_fields`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deal_custom_fields.dealId -> deals.id
SET @tablename = 'deal_custom_fields';
SET @constraintname = 'deal_custom_fields_dealId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deal_custom_fields` ADD CONSTRAINT `deal_custom_fields_dealId_fkey` FOREIGN KEY (`dealId`) REFERENCES `deals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: deal_custom_fields.customFieldId -> custom_fields.id
SET @tablename = 'deal_custom_fields';
SET @constraintname = 'deal_custom_fields_customFieldId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `deal_custom_fields` ADD CONSTRAINT `deal_custom_fields_customFieldId_fkey` FOREIGN KEY (`customFieldId`) REFERENCES `custom_fields`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_custom_fields.employeeId -> employees.id
SET @tablename = 'employee_custom_fields';
SET @constraintname = 'employee_custom_fields_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_custom_fields` ADD CONSTRAINT `employee_custom_fields_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_custom_fields.customFieldId -> custom_fields.id
SET @tablename = 'employee_custom_fields';
SET @constraintname = 'employee_custom_fields_customFieldId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_custom_fields` ADD CONSTRAINT `employee_custom_fields_customFieldId_fkey` FOREIGN KEY (`customFieldId`) REFERENCES `custom_fields`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: import_logs.userId -> users.id
SET @tablename = 'import_logs';
SET @constraintname = 'import_logs_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `import_logs` ADD CONSTRAINT `import_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: export_logs.userId -> users.id
SET @tablename = 'export_logs';
SET @constraintname = 'export_logs_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `export_logs` ADD CONSTRAINT `export_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: edit_logs.userId -> users.id
SET @tablename = 'edit_logs';
SET @constraintname = 'edit_logs_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `edit_logs` ADD CONSTRAINT `edit_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: edit_logs.companyId -> companies.id
SET @tablename = 'edit_logs';
SET @constraintname = 'edit_logs_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `edit_logs` ADD CONSTRAINT `edit_logs_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notifications.createdById -> users.id
SET @tablename = 'notifications';
SET @constraintname = 'notifications_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notifications` ADD CONSTRAINT `notifications_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: notifications.targetCompanyId -> companies.id
SET @tablename = 'notifications';
SET @constraintname = 'notifications_targetCompanyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `notifications` ADD CONSTRAINT `notifications_targetCompanyId_fkey` FOREIGN KEY (`targetCompanyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: api_keys.companyId -> companies.id
SET @tablename = 'api_keys';
SET @constraintname = 'api_keys_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `api_keys` ADD CONSTRAINT `api_keys_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: api_keys.requestedById -> users.id
SET @tablename = 'api_keys';
SET @constraintname = 'api_keys_requestedById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `api_keys` ADD CONSTRAINT `api_keys_requestedById_fkey` FOREIGN KEY (`requestedById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: api_keys.generatedById -> users.id
SET @tablename = 'api_keys';
SET @constraintname = 'api_keys_generatedById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `api_keys` ADD CONSTRAINT `api_keys_generatedById_fkey` FOREIGN KEY (`generatedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: job_requisitions.companyId -> companies.id
SET @tablename = 'job_requisitions';
SET @constraintname = 'job_requisitions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: job_requisitions.createdById -> users.id
SET @tablename = 'job_requisitions';
SET @constraintname = 'job_requisitions_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: job_requisitions.departmentId -> departments.id
SET @tablename = 'job_requisitions';
SET @constraintname = 'job_requisitions_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: job_requisitions.designationId -> designations.id
SET @tablename = 'job_requisitions';
SET @constraintname = 'job_requisitions_designationId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_designationId_fkey` FOREIGN KEY (`designationId`) REFERENCES `designations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: job_requisitions.jobProfileId -> job_profiles.id
SET @tablename = 'job_requisitions';
SET @constraintname = 'job_requisitions_jobProfileId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_jobProfileId_fkey` FOREIGN KEY (`jobProfileId`) REFERENCES `job_profiles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: job_requisitions.positionId -> positions.id
SET @tablename = 'job_requisitions';
SET @constraintname = 'job_requisitions_positionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_requisitions` ADD CONSTRAINT `job_requisitions_positionId_fkey` FOREIGN KEY (`positionId`) REFERENCES `positions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: job_postings.companyId -> companies.id
SET @tablename = 'job_postings';
SET @constraintname = 'job_postings_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_postings` ADD CONSTRAINT `job_postings_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: job_postings.createdById -> users.id
SET @tablename = 'job_postings';
SET @constraintname = 'job_postings_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_postings` ADD CONSTRAINT `job_postings_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: job_postings.requisitionId -> job_requisitions.id
SET @tablename = 'job_postings';
SET @constraintname = 'job_postings_requisitionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_postings` ADD CONSTRAINT `job_postings_requisitionId_fkey` FOREIGN KEY (`requisitionId`) REFERENCES `job_requisitions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: candidates.companyId -> companies.id
SET @tablename = 'candidates';
SET @constraintname = 'candidates_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `candidates` ADD CONSTRAINT `candidates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: candidates.createdById -> users.id
SET @tablename = 'candidates';
SET @constraintname = 'candidates_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `candidates` ADD CONSTRAINT `candidates_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: applications.companyId -> companies.id
SET @tablename = 'applications';
SET @constraintname = 'applications_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `applications` ADD CONSTRAINT `applications_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: applications.requisitionId -> job_requisitions.id
SET @tablename = 'applications';
SET @constraintname = 'applications_requisitionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `applications` ADD CONSTRAINT `applications_requisitionId_fkey` FOREIGN KEY (`requisitionId`) REFERENCES `job_requisitions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: applications.postingId -> job_postings.id
SET @tablename = 'applications';
SET @constraintname = 'applications_postingId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `applications` ADD CONSTRAINT `applications_postingId_fkey` FOREIGN KEY (`postingId`) REFERENCES `job_postings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: applications.candidateId -> candidates.id
SET @tablename = 'applications';
SET @constraintname = 'applications_candidateId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `applications` ADD CONSTRAINT `applications_candidateId_fkey` FOREIGN KEY (`candidateId`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: interviews.companyId -> companies.id
SET @tablename = 'interviews';
SET @constraintname = 'interviews_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `interviews` ADD CONSTRAINT `interviews_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: interviews.createdById -> users.id
SET @tablename = 'interviews';
SET @constraintname = 'interviews_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `interviews` ADD CONSTRAINT `interviews_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: interviews.applicationId -> applications.id
SET @tablename = 'interviews';
SET @constraintname = 'interviews_applicationId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `interviews` ADD CONSTRAINT `interviews_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: interviews.candidateId -> candidates.id
SET @tablename = 'interviews';
SET @constraintname = 'interviews_candidateId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `interviews` ADD CONSTRAINT `interviews_candidateId_fkey` FOREIGN KEY (`candidateId`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: interview_feedbacks.companyId -> companies.id
SET @tablename = 'interview_feedbacks';
SET @constraintname = 'interview_feedbacks_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `interview_feedbacks` ADD CONSTRAINT `interview_feedbacks_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: interview_feedbacks.interviewId -> interviews.id
SET @tablename = 'interview_feedbacks';
SET @constraintname = 'interview_feedbacks_interviewId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `interview_feedbacks` ADD CONSTRAINT `interview_feedbacks_interviewId_fkey` FOREIGN KEY (`interviewId`) REFERENCES `interviews`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: interview_feedbacks.interviewerId -> interviews.id
SET @tablename = 'interview_feedbacks';
SET @constraintname = 'interview_feedbacks_interviewerId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `interview_feedbacks` ADD CONSTRAINT `interview_feedbacks_interviewerId_fkey` FOREIGN KEY (`interviewerId`) REFERENCES `interviews`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offers.companyId -> companies.id
SET @tablename = 'offers';
SET @constraintname = 'offers_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offers` ADD CONSTRAINT `offers_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offers.createdById -> users.id
SET @tablename = 'offers';
SET @constraintname = 'offers_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offers` ADD CONSTRAINT `offers_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offers.applicationId -> applications.id
SET @tablename = 'offers';
SET @constraintname = 'offers_applicationId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offers` ADD CONSTRAINT `offers_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offers.candidateId -> candidates.id
SET @tablename = 'offers';
SET @constraintname = 'offers_candidateId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offers` ADD CONSTRAINT `offers_candidateId_fkey` FOREIGN KEY (`candidateId`) REFERENCES `candidates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offers.departmentId -> departments.id
SET @tablename = 'offers';
SET @constraintname = 'offers_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offers` ADD CONSTRAINT `offers_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: offers.designationId -> designations.id
SET @tablename = 'offers';
SET @constraintname = 'offers_designationId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offers` ADD CONSTRAINT `offers_designationId_fkey` FOREIGN KEY (`designationId`) REFERENCES `designations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: offers.employeeId -> employees.id
SET @tablename = 'offers';
SET @constraintname = 'offers_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offers` ADD CONSTRAINT `offers_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_plans.companyId -> companies.id
SET @tablename = 'onboarding_plans';
SET @constraintname = 'onboarding_plans_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_plans` ADD CONSTRAINT `onboarding_plans_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_plans.createdById -> users.id
SET @tablename = 'onboarding_plans';
SET @constraintname = 'onboarding_plans_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_plans` ADD CONSTRAINT `onboarding_plans_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_plans.departmentId -> departments.id
SET @tablename = 'onboarding_plans';
SET @constraintname = 'onboarding_plans_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_plans` ADD CONSTRAINT `onboarding_plans_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: onboarding_plans.designationId -> designations.id
SET @tablename = 'onboarding_plans';
SET @constraintname = 'onboarding_plans_designationId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_plans` ADD CONSTRAINT `onboarding_plans_designationId_fkey` FOREIGN KEY (`designationId`) REFERENCES `designations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: onboarding_tasks.companyId -> companies.id
SET @tablename = 'onboarding_tasks';
SET @constraintname = 'onboarding_tasks_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_tasks` ADD CONSTRAINT `onboarding_tasks_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_tasks.planId -> onboarding_plans.id
SET @tablename = 'onboarding_tasks';
SET @constraintname = 'onboarding_tasks_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_tasks` ADD CONSTRAINT `onboarding_tasks_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `onboarding_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_instances.companyId -> companies.id
SET @tablename = 'onboarding_instances';
SET @constraintname = 'onboarding_instances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_instances` ADD CONSTRAINT `onboarding_instances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_instances.createdById -> users.id
SET @tablename = 'onboarding_instances';
SET @constraintname = 'onboarding_instances_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_instances` ADD CONSTRAINT `onboarding_instances_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_instances.employeeId -> employees.id
SET @tablename = 'onboarding_instances';
SET @constraintname = 'onboarding_instances_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_instances` ADD CONSTRAINT `onboarding_instances_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_instances.planId -> onboarding_plans.id
SET @tablename = 'onboarding_instances';
SET @constraintname = 'onboarding_instances_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_instances` ADD CONSTRAINT `onboarding_instances_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `onboarding_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_task_instances.companyId -> companies.id
SET @tablename = 'onboarding_task_instances';
SET @constraintname = 'onboarding_task_instances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_task_instances` ADD CONSTRAINT `onboarding_task_instances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_task_instances.instanceId -> onboarding_instances.id
SET @tablename = 'onboarding_task_instances';
SET @constraintname = 'onboarding_task_instances_instanceId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_task_instances` ADD CONSTRAINT `onboarding_task_instances_instanceId_fkey` FOREIGN KEY (`instanceId`) REFERENCES `onboarding_instances`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_task_instances.taskId -> onboarding_tasks.id
SET @tablename = 'onboarding_task_instances';
SET @constraintname = 'onboarding_task_instances_taskId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_task_instances` ADD CONSTRAINT `onboarding_task_instances_taskId_fkey` FOREIGN KEY (`taskId`) REFERENCES `onboarding_tasks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_documents.companyId -> companies.id
SET @tablename = 'onboarding_documents';
SET @constraintname = 'onboarding_documents_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_documents` ADD CONSTRAINT `onboarding_documents_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: onboarding_documents.instanceId -> onboarding_instances.id
SET @tablename = 'onboarding_documents';
SET @constraintname = 'onboarding_documents_instanceId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `onboarding_documents` ADD CONSTRAINT `onboarding_documents_instanceId_fkey` FOREIGN KEY (`instanceId`) REFERENCES `onboarding_instances`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_plans.companyId -> companies.id
SET @tablename = 'offboarding_plans';
SET @constraintname = 'offboarding_plans_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_plans` ADD CONSTRAINT `offboarding_plans_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_plans.createdById -> users.id
SET @tablename = 'offboarding_plans';
SET @constraintname = 'offboarding_plans_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_plans` ADD CONSTRAINT `offboarding_plans_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_tasks.companyId -> companies.id
SET @tablename = 'offboarding_tasks';
SET @constraintname = 'offboarding_tasks_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_tasks` ADD CONSTRAINT `offboarding_tasks_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_tasks.planId -> offboarding_plans.id
SET @tablename = 'offboarding_tasks';
SET @constraintname = 'offboarding_tasks_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_tasks` ADD CONSTRAINT `offboarding_tasks_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `offboarding_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_instances.companyId -> companies.id
SET @tablename = 'offboarding_instances';
SET @constraintname = 'offboarding_instances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_instances` ADD CONSTRAINT `offboarding_instances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_instances.createdById -> users.id
SET @tablename = 'offboarding_instances';
SET @constraintname = 'offboarding_instances_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_instances` ADD CONSTRAINT `offboarding_instances_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_instances.employeeId -> employees.id
SET @tablename = 'offboarding_instances';
SET @constraintname = 'offboarding_instances_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_instances` ADD CONSTRAINT `offboarding_instances_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_instances.planId -> offboarding_plans.id
SET @tablename = 'offboarding_instances';
SET @constraintname = 'offboarding_instances_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_instances` ADD CONSTRAINT `offboarding_instances_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `offboarding_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_task_instances.companyId -> companies.id
SET @tablename = 'offboarding_task_instances';
SET @constraintname = 'offboarding_task_instances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_task_instances` ADD CONSTRAINT `offboarding_task_instances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_task_instances.instanceId -> offboarding_instances.id
SET @tablename = 'offboarding_task_instances';
SET @constraintname = 'offboarding_task_instances_instanceId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_task_instances` ADD CONSTRAINT `offboarding_task_instances_instanceId_fkey` FOREIGN KEY (`instanceId`) REFERENCES `offboarding_instances`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: offboarding_task_instances.taskId -> offboarding_tasks.id
SET @tablename = 'offboarding_task_instances';
SET @constraintname = 'offboarding_task_instances_taskId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `offboarding_task_instances` ADD CONSTRAINT `offboarding_task_instances_taskId_fkey` FOREIGN KEY (`taskId`) REFERENCES `offboarding_tasks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_cycles.companyId -> companies.id
SET @tablename = 'performance_cycles';
SET @constraintname = 'performance_cycles_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_cycles` ADD CONSTRAINT `performance_cycles_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_cycles.createdById -> users.id
SET @tablename = 'performance_cycles';
SET @constraintname = 'performance_cycles_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_cycles` ADD CONSTRAINT `performance_cycles_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_reviews.companyId -> companies.id
SET @tablename = 'performance_reviews';
SET @constraintname = 'performance_reviews_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_reviews` ADD CONSTRAINT `performance_reviews_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_reviews.cycleId -> performance_cycles.id
SET @tablename = 'performance_reviews';
SET @constraintname = 'performance_reviews_cycleId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_reviews` ADD CONSTRAINT `performance_reviews_cycleId_fkey` FOREIGN KEY (`cycleId`) REFERENCES `performance_cycles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_reviews.employeeId -> employees.id
SET @tablename = 'performance_reviews';
SET @constraintname = 'performance_reviews_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_reviews` ADD CONSTRAINT `performance_reviews_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_reviews.reviewerId -> users.id
SET @tablename = 'performance_reviews';
SET @constraintname = 'performance_reviews_reviewerId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_reviews` ADD CONSTRAINT `performance_reviews_reviewerId_fkey` FOREIGN KEY (`reviewerId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: competencies.companyId -> companies.id
SET @tablename = 'competencies';
SET @constraintname = 'competencies_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `competencies` ADD CONSTRAINT `competencies_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_review_competencies.companyId -> companies.id
SET @tablename = 'performance_review_competencies';
SET @constraintname = 'performance_review_competencies_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_review_competencies` ADD CONSTRAINT `performance_review_competencies_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_review_competencies.reviewId -> performance_reviews.id
SET @tablename = 'performance_review_competencies';
SET @constraintname = 'performance_review_competencies_reviewId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_review_competencies` ADD CONSTRAINT `performance_review_competencies_reviewId_fkey` FOREIGN KEY (`reviewId`) REFERENCES `performance_reviews`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: performance_review_competencies.competencyId -> competencies.id
SET @tablename = 'performance_review_competencies';
SET @constraintname = 'performance_review_competencies_competencyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `performance_review_competencies` ADD CONSTRAINT `performance_review_competencies_competencyId_fkey` FOREIGN KEY (`competencyId`) REFERENCES `competencies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goals.companyId -> companies.id
SET @tablename = 'goals';
SET @constraintname = 'goals_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goals` ADD CONSTRAINT `goals_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goals.createdById -> users.id
SET @tablename = 'goals';
SET @constraintname = 'goals_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goals` ADD CONSTRAINT `goals_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goals.employeeId -> employees.id
SET @tablename = 'goals';
SET @constraintname = 'goals_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goals` ADD CONSTRAINT `goals_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: goals.cycleId -> performance_cycles.id
SET @tablename = 'goals';
SET @constraintname = 'goals_cycleId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goals` ADD CONSTRAINT `goals_cycleId_fkey` FOREIGN KEY (`cycleId`) REFERENCES `performance_cycles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: goals.reviewId -> performance_reviews.id
SET @tablename = 'goals';
SET @constraintname = 'goals_reviewId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goals` ADD CONSTRAINT `goals_reviewId_fkey` FOREIGN KEY (`reviewId`) REFERENCES `performance_reviews`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: goals.parentGoalId -> goals.id
SET @tablename = 'goals';
SET @constraintname = 'goals_parentGoalId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goals` ADD CONSTRAINT `goals_parentGoalId_fkey` FOREIGN KEY (`parentGoalId`) REFERENCES `goals`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: goal_updates.companyId -> companies.id
SET @tablename = 'goal_updates';
SET @constraintname = 'goal_updates_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goal_updates` ADD CONSTRAINT `goal_updates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goal_updates.createdById -> users.id
SET @tablename = 'goal_updates';
SET @constraintname = 'goal_updates_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goal_updates` ADD CONSTRAINT `goal_updates_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goal_updates.goalId -> goals.id
SET @tablename = 'goal_updates';
SET @constraintname = 'goal_updates_goalId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goal_updates` ADD CONSTRAINT `goal_updates_goalId_fkey` FOREIGN KEY (`goalId`) REFERENCES `goals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goal_check_ins.companyId -> companies.id
SET @tablename = 'goal_check_ins';
SET @constraintname = 'goal_check_ins_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goal_check_ins` ADD CONSTRAINT `goal_check_ins_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goal_check_ins.createdById -> users.id
SET @tablename = 'goal_check_ins';
SET @constraintname = 'goal_check_ins_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goal_check_ins` ADD CONSTRAINT `goal_check_ins_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: goal_check_ins.goalId -> goals.id
SET @tablename = 'goal_check_ins';
SET @constraintname = 'goal_check_ins_goalId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `goal_check_ins` ADD CONSTRAINT `goal_check_ins_goalId_fkey` FOREIGN KEY (`goalId`) REFERENCES `goals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: courses.companyId -> companies.id
SET @tablename = 'courses';
SET @constraintname = 'courses_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `courses` ADD CONSTRAINT `courses_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: courses.createdById -> users.id
SET @tablename = 'courses';
SET @constraintname = 'courses_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `courses` ADD CONSTRAINT `courses_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: course_modules.companyId -> companies.id
SET @tablename = 'course_modules';
SET @constraintname = 'course_modules_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `course_modules` ADD CONSTRAINT `course_modules_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: course_modules.courseId -> courses.id
SET @tablename = 'course_modules';
SET @constraintname = 'course_modules_courseId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `course_modules` ADD CONSTRAINT `course_modules_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: enrollments.companyId -> companies.id
SET @tablename = 'enrollments';
SET @constraintname = 'enrollments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: enrollments.courseId -> courses.id
SET @tablename = 'enrollments';
SET @constraintname = 'enrollments_courseId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: enrollments.employeeId -> employees.id
SET @tablename = 'enrollments';
SET @constraintname = 'enrollments_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `enrollments` ADD CONSTRAINT `enrollments_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: module_progresses.companyId -> companies.id
SET @tablename = 'module_progresses';
SET @constraintname = 'module_progresses_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `module_progresses` ADD CONSTRAINT `module_progresses_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: module_progresses.enrollmentId -> enrollments.id
SET @tablename = 'module_progresses';
SET @constraintname = 'module_progresses_enrollmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `module_progresses` ADD CONSTRAINT `module_progresses_enrollmentId_fkey` FOREIGN KEY (`enrollmentId`) REFERENCES `enrollments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: module_progresses.moduleId -> course_modules.id
SET @tablename = 'module_progresses';
SET @constraintname = 'module_progresses_moduleId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `module_progresses` ADD CONSTRAINT `module_progresses_moduleId_fkey` FOREIGN KEY (`moduleId`) REFERENCES `course_modules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quizzes.companyId -> companies.id
SET @tablename = 'quizzes';
SET @constraintname = 'quizzes_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quizzes` ADD CONSTRAINT `quizzes_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quizzes.moduleId -> course_modules.id
SET @tablename = 'quizzes';
SET @constraintname = 'quizzes_moduleId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quizzes` ADD CONSTRAINT `quizzes_moduleId_fkey` FOREIGN KEY (`moduleId`) REFERENCES `course_modules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_questions.companyId -> companies.id
SET @tablename = 'quiz_questions';
SET @constraintname = 'quiz_questions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_questions` ADD CONSTRAINT `quiz_questions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_questions.quizId -> quizzes.id
SET @tablename = 'quiz_questions';
SET @constraintname = 'quiz_questions_quizId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_questions` ADD CONSTRAINT `quiz_questions_quizId_fkey` FOREIGN KEY (`quizId`) REFERENCES `quizzes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_attempts.companyId -> companies.id
SET @tablename = 'quiz_attempts';
SET @constraintname = 'quiz_attempts_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_attempts` ADD CONSTRAINT `quiz_attempts_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_attempts.quizId -> quizzes.id
SET @tablename = 'quiz_attempts';
SET @constraintname = 'quiz_attempts_quizId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_attempts` ADD CONSTRAINT `quiz_attempts_quizId_fkey` FOREIGN KEY (`quizId`) REFERENCES `quizzes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_attempts.enrollmentId -> enrollments.id
SET @tablename = 'quiz_attempts';
SET @constraintname = 'quiz_attempts_enrollmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_attempts` ADD CONSTRAINT `quiz_attempts_enrollmentId_fkey` FOREIGN KEY (`enrollmentId`) REFERENCES `enrollments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_answers.companyId -> companies.id
SET @tablename = 'quiz_answers';
SET @constraintname = 'quiz_answers_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_answers` ADD CONSTRAINT `quiz_answers_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_answers.attemptId -> quiz_attempts.id
SET @tablename = 'quiz_answers';
SET @constraintname = 'quiz_answers_attemptId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_answers` ADD CONSTRAINT `quiz_answers_attemptId_fkey` FOREIGN KEY (`attemptId`) REFERENCES `quiz_attempts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: quiz_answers.questionId -> quiz_questions.id
SET @tablename = 'quiz_answers';
SET @constraintname = 'quiz_answers_questionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `quiz_answers` ADD CONSTRAINT `quiz_answers_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `quiz_questions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: certificates.companyId -> companies.id
SET @tablename = 'certificates';
SET @constraintname = 'certificates_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `certificates` ADD CONSTRAINT `certificates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: certificates.enrollmentId -> enrollments.id
SET @tablename = 'certificates';
SET @constraintname = 'certificates_enrollmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `certificates` ADD CONSTRAINT `certificates_enrollmentId_fkey` FOREIGN KEY (`enrollmentId`) REFERENCES `enrollments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: certificates.courseId -> courses.id
SET @tablename = 'certificates';
SET @constraintname = 'certificates_courseId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `certificates` ADD CONSTRAINT `certificates_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: certificates.employeeId -> employees.id
SET @tablename = 'certificates';
SET @constraintname = 'certificates_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `certificates` ADD CONSTRAINT `certificates_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: succession_plans.companyId -> companies.id
SET @tablename = 'succession_plans';
SET @constraintname = 'succession_plans_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: succession_plans.createdById -> users.id
SET @tablename = 'succession_plans';
SET @constraintname = 'succession_plans_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: succession_plans.positionId -> positions.id
SET @tablename = 'succession_plans';
SET @constraintname = 'succession_plans_positionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_positionId_fkey` FOREIGN KEY (`positionId`) REFERENCES `positions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: succession_plans.employeeId -> employees.id
SET @tablename = 'succession_plans';
SET @constraintname = 'succession_plans_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `succession_plans` ADD CONSTRAINT `succession_plans_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: succession_candidates.companyId -> companies.id
SET @tablename = 'succession_candidates';
SET @constraintname = 'succession_candidates_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `succession_candidates` ADD CONSTRAINT `succession_candidates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: succession_candidates.planId -> succession_plans.id
SET @tablename = 'succession_candidates';
SET @constraintname = 'succession_candidates_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `succession_candidates` ADD CONSTRAINT `succession_candidates_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `succession_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: succession_candidates.employeeId -> employees.id
SET @tablename = 'succession_candidates';
SET @constraintname = 'succession_candidates_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `succession_candidates` ADD CONSTRAINT `succession_candidates_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: development_plans.companyId -> companies.id
SET @tablename = 'development_plans';
SET @constraintname = 'development_plans_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_plans` ADD CONSTRAINT `development_plans_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: development_plans.createdById -> users.id
SET @tablename = 'development_plans';
SET @constraintname = 'development_plans_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_plans` ADD CONSTRAINT `development_plans_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: development_plans.employeeId -> employees.id
SET @tablename = 'development_plans';
SET @constraintname = 'development_plans_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_plans` ADD CONSTRAINT `development_plans_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: development_plans.successionPlanId -> succession_plans.id
SET @tablename = 'development_plans';
SET @constraintname = 'development_plans_successionPlanId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_plans` ADD CONSTRAINT `development_plans_successionPlanId_fkey` FOREIGN KEY (`successionPlanId`) REFERENCES `succession_plans`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: development_activities.companyId -> companies.id
SET @tablename = 'development_activities';
SET @constraintname = 'development_activities_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_activities` ADD CONSTRAINT `development_activities_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: development_activities.planId -> development_plans.id
SET @tablename = 'development_activities';
SET @constraintname = 'development_activities_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_activities` ADD CONSTRAINT `development_activities_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `development_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: development_milestones.companyId -> companies.id
SET @tablename = 'development_milestones';
SET @constraintname = 'development_milestones_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_milestones` ADD CONSTRAINT `development_milestones_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: development_milestones.planId -> development_plans.id
SET @tablename = 'development_milestones';
SET @constraintname = 'development_milestones_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `development_milestones` ADD CONSTRAINT `development_milestones_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `development_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: mentorships.companyId -> companies.id
SET @tablename = 'mentorships';
SET @constraintname = 'mentorships_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `mentorships` ADD CONSTRAINT `mentorships_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: mentorships.createdById -> users.id
SET @tablename = 'mentorships';
SET @constraintname = 'mentorships_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `mentorships` ADD CONSTRAINT `mentorships_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: mentorships.mentorId -> employees.id
SET @tablename = 'mentorships';
SET @constraintname = 'mentorships_mentorId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `mentorships` ADD CONSTRAINT `mentorships_mentorId_fkey` FOREIGN KEY (`mentorId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: mentorships.menteeId -> employees.id
SET @tablename = 'mentorships';
SET @constraintname = 'mentorships_menteeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `mentorships` ADD CONSTRAINT `mentorships_menteeId_fkey` FOREIGN KEY (`menteeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: mentorship_sessions.companyId -> companies.id
SET @tablename = 'mentorship_sessions';
SET @constraintname = 'mentorship_sessions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `mentorship_sessions` ADD CONSTRAINT `mentorship_sessions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: mentorship_sessions.mentorshipId -> mentorships.id
SET @tablename = 'mentorship_sessions';
SET @constraintname = 'mentorship_sessions_mentorshipId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `mentorship_sessions` ADD CONSTRAINT `mentorship_sessions_mentorshipId_fkey` FOREIGN KEY (`mentorshipId`) REFERENCES `mentorships`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_plans.companyId -> companies.id
SET @tablename = 'compensation_plans';
SET @constraintname = 'compensation_plans_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_plans` ADD CONSTRAINT `compensation_plans_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_plans.createdById -> users.id
SET @tablename = 'compensation_plans';
SET @constraintname = 'compensation_plans_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_plans` ADD CONSTRAINT `compensation_plans_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_components.companyId -> companies.id
SET @tablename = 'compensation_components';
SET @constraintname = 'compensation_components_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_components` ADD CONSTRAINT `compensation_components_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_components.planId -> compensation_plans.id
SET @tablename = 'compensation_components';
SET @constraintname = 'compensation_components_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_components` ADD CONSTRAINT `compensation_components_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `compensation_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_allocations.companyId -> companies.id
SET @tablename = 'compensation_allocations';
SET @constraintname = 'compensation_allocations_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_allocations` ADD CONSTRAINT `compensation_allocations_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_allocations.createdById -> users.id
SET @tablename = 'compensation_allocations';
SET @constraintname = 'compensation_allocations_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_allocations` ADD CONSTRAINT `compensation_allocations_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_allocations.planId -> compensation_plans.id
SET @tablename = 'compensation_allocations';
SET @constraintname = 'compensation_allocations_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_allocations` ADD CONSTRAINT `compensation_allocations_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `compensation_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: compensation_allocations.componentId -> compensation_components.id
SET @tablename = 'compensation_allocations';
SET @constraintname = 'compensation_allocations_componentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_allocations` ADD CONSTRAINT `compensation_allocations_componentId_fkey` FOREIGN KEY (`componentId`) REFERENCES `compensation_components`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: compensation_allocations.employeeId -> employees.id
SET @tablename = 'compensation_allocations';
SET @constraintname = 'compensation_allocations_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `compensation_allocations` ADD CONSTRAINT `compensation_allocations_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: stock_options.companyId -> companies.id
SET @tablename = 'stock_options';
SET @constraintname = 'stock_options_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `stock_options` ADD CONSTRAINT `stock_options_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: stock_options.createdById -> users.id
SET @tablename = 'stock_options';
SET @constraintname = 'stock_options_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `stock_options` ADD CONSTRAINT `stock_options_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: stock_options.employeeId -> employees.id
SET @tablename = 'stock_options';
SET @constraintname = 'stock_options_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `stock_options` ADD CONSTRAINT `stock_options_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: total_rewards_statements.companyId -> companies.id
SET @tablename = 'total_rewards_statements';
SET @constraintname = 'total_rewards_statements_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `total_rewards_statements` ADD CONSTRAINT `total_rewards_statements_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: total_rewards_statements.employeeId -> employees.id
SET @tablename = 'total_rewards_statements';
SET @constraintname = 'total_rewards_statements_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `total_rewards_statements` ADD CONSTRAINT `total_rewards_statements_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: shifts.companyId -> companies.id
SET @tablename = 'shifts';
SET @constraintname = 'shifts_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `shifts` ADD CONSTRAINT `shifts_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: rosters.companyId -> companies.id
SET @tablename = 'rosters';
SET @constraintname = 'rosters_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `rosters` ADD CONSTRAINT `rosters_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: rosters.createdById -> users.id
SET @tablename = 'rosters';
SET @constraintname = 'rosters_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `rosters` ADD CONSTRAINT `rosters_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: rosters.departmentId -> departments.id
SET @tablename = 'rosters';
SET @constraintname = 'rosters_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `rosters` ADD CONSTRAINT `rosters_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: roster_shifts.companyId -> companies.id
SET @tablename = 'roster_shifts';
SET @constraintname = 'roster_shifts_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `roster_shifts` ADD CONSTRAINT `roster_shifts_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: roster_shifts.rosterId -> rosters.id
SET @tablename = 'roster_shifts';
SET @constraintname = 'roster_shifts_rosterId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `roster_shifts` ADD CONSTRAINT `roster_shifts_rosterId_fkey` FOREIGN KEY (`rosterId`) REFERENCES `rosters`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: roster_shifts.shiftId -> shifts.id
SET @tablename = 'roster_shifts';
SET @constraintname = 'roster_shifts_shiftId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `roster_shifts` ADD CONSTRAINT `roster_shifts_shiftId_fkey` FOREIGN KEY (`shiftId`) REFERENCES `shifts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: roster_shifts.employeeId -> employees.id
SET @tablename = 'roster_shifts';
SET @constraintname = 'roster_shifts_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `roster_shifts` ADD CONSTRAINT `roster_shifts_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: time_tracking.companyId -> companies.id
SET @tablename = 'time_tracking';
SET @constraintname = 'time_tracking_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `time_tracking` ADD CONSTRAINT `time_tracking_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: time_tracking.employeeId -> employees.id
SET @tablename = 'time_tracking';
SET @constraintname = 'time_tracking_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `time_tracking` ADD CONSTRAINT `time_tracking_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: positions.companyId -> companies.id
SET @tablename = 'positions';
SET @constraintname = 'positions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `positions` ADD CONSTRAINT `positions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: positions.jobProfileId -> job_profiles.id
SET @tablename = 'positions';
SET @constraintname = 'positions_jobProfileId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `positions` ADD CONSTRAINT `positions_jobProfileId_fkey` FOREIGN KEY (`jobProfileId`) REFERENCES `job_profiles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: positions.departmentId -> departments.id
SET @tablename = 'positions';
SET @constraintname = 'positions_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `positions` ADD CONSTRAINT `positions_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: positions.costCenterId -> cost_centers.id
SET @tablename = 'positions';
SET @constraintname = 'positions_costCenterId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `positions` ADD CONSTRAINT `positions_costCenterId_fkey` FOREIGN KEY (`costCenterId`) REFERENCES `cost_centers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: positions.employeeId -> employees.id
SET @tablename = 'positions';
SET @constraintname = 'positions_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `positions` ADD CONSTRAINT `positions_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: positions.reportsToId -> positions.id
SET @tablename = 'positions';
SET @constraintname = 'positions_reportsToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `positions` ADD CONSTRAINT `positions_reportsToId_fkey` FOREIGN KEY (`reportsToId`) REFERENCES `positions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: job_profiles.companyId -> companies.id
SET @tablename = 'job_profiles';
SET @constraintname = 'job_profiles_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `job_profiles` ADD CONSTRAINT `job_profiles_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: cost_centers.companyId -> companies.id
SET @tablename = 'cost_centers';
SET @constraintname = 'cost_centers_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cost_centers` ADD CONSTRAINT `cost_centers_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: cost_centers.parentId -> cost_centers.id
SET @tablename = 'cost_centers';
SET @constraintname = 'cost_centers_parentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `cost_centers` ADD CONSTRAINT `cost_centers_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `cost_centers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: organizational_units.companyId -> companies.id
SET @tablename = 'organizational_units';
SET @constraintname = 'organizational_units_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `organizational_units` ADD CONSTRAINT `organizational_units_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: organizational_units.parentId -> organizational_units.id
SET @tablename = 'organizational_units';
SET @constraintname = 'organizational_units_parentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `organizational_units` ADD CONSTRAINT `organizational_units_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `organizational_units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: workforce_plans.companyId -> companies.id
SET @tablename = 'workforce_plans';
SET @constraintname = 'workforce_plans_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_plans` ADD CONSTRAINT `workforce_plans_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: workforce_plans.createdById -> users.id
SET @tablename = 'workforce_plans';
SET @constraintname = 'workforce_plans_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_plans` ADD CONSTRAINT `workforce_plans_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: workforce_plan_positions.companyId -> companies.id
SET @tablename = 'workforce_plan_positions';
SET @constraintname = 'workforce_plan_positions_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_plan_positions` ADD CONSTRAINT `workforce_plan_positions_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: workforce_plan_positions.planId -> workforce_plans.id
SET @tablename = 'workforce_plan_positions';
SET @constraintname = 'workforce_plan_positions_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_plan_positions` ADD CONSTRAINT `workforce_plan_positions_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `workforce_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: workforce_plan_positions.positionId -> positions.id
SET @tablename = 'workforce_plan_positions';
SET @constraintname = 'workforce_plan_positions_positionId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_plan_positions` ADD CONSTRAINT `workforce_plan_positions_positionId_fkey` FOREIGN KEY (`positionId`) REFERENCES `positions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: workforce_plan_positions.jobProfileId -> job_profiles.id
SET @tablename = 'workforce_plan_positions';
SET @constraintname = 'workforce_plan_positions_jobProfileId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_plan_positions` ADD CONSTRAINT `workforce_plan_positions_jobProfileId_fkey` FOREIGN KEY (`jobProfileId`) REFERENCES `job_profiles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: workforce_plan_positions.departmentId -> departments.id
SET @tablename = 'workforce_plan_positions';
SET @constraintname = 'workforce_plan_positions_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_plan_positions` ADD CONSTRAINT `workforce_plan_positions_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: workforce_budgets.companyId -> companies.id
SET @tablename = 'workforce_budgets';
SET @constraintname = 'workforce_budgets_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_budgets` ADD CONSTRAINT `workforce_budgets_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: workforce_budgets.planId -> workforce_plans.id
SET @tablename = 'workforce_budgets';
SET @constraintname = 'workforce_budgets_planId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `workforce_budgets` ADD CONSTRAINT `workforce_budgets_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `workforce_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: people_analytics_reports.companyId -> companies.id
SET @tablename = 'people_analytics_reports';
SET @constraintname = 'people_analytics_reports_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `people_analytics_reports` ADD CONSTRAINT `people_analytics_reports_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: people_analytics_reports.createdById -> users.id
SET @tablename = 'people_analytics_reports';
SET @constraintname = 'people_analytics_reports_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `people_analytics_reports` ADD CONSTRAINT `people_analytics_reports_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: people_analytics_dashboards.companyId -> companies.id
SET @tablename = 'people_analytics_dashboards';
SET @constraintname = 'people_analytics_dashboards_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `people_analytics_dashboards` ADD CONSTRAINT `people_analytics_dashboards_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: people_analytics_dashboards.createdById -> users.id
SET @tablename = 'people_analytics_dashboards';
SET @constraintname = 'people_analytics_dashboards_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `people_analytics_dashboards` ADD CONSTRAINT `people_analytics_dashboards_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: people_analytics_widgets.companyId -> companies.id
SET @tablename = 'people_analytics_widgets';
SET @constraintname = 'people_analytics_widgets_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `people_analytics_widgets` ADD CONSTRAINT `people_analytics_widgets_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: people_analytics_widgets.dashboardId -> dashboards.id
SET @tablename = 'people_analytics_widgets';
SET @constraintname = 'people_analytics_widgets_dashboardId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `people_analytics_widgets` ADD CONSTRAINT `people_analytics_widgets_dashboardId_fkey` FOREIGN KEY (`dashboardId`) REFERENCES `dashboards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journeys.companyId -> companies.id
SET @tablename = 'employee_journeys';
SET @constraintname = 'employee_journeys_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journeys` ADD CONSTRAINT `employee_journeys_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journeys.createdById -> users.id
SET @tablename = 'employee_journeys';
SET @constraintname = 'employee_journeys_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journeys` ADD CONSTRAINT `employee_journeys_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_steps.companyId -> companies.id
SET @tablename = 'employee_journey_steps';
SET @constraintname = 'employee_journey_steps_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_steps` ADD CONSTRAINT `employee_journey_steps_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_steps.journeyId -> employee_journeys.id
SET @tablename = 'employee_journey_steps';
SET @constraintname = 'employee_journey_steps_journeyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_steps` ADD CONSTRAINT `employee_journey_steps_journeyId_fkey` FOREIGN KEY (`journeyId`) REFERENCES `employee_journeys`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_instances.companyId -> companies.id
SET @tablename = 'employee_journey_instances';
SET @constraintname = 'employee_journey_instances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_instances` ADD CONSTRAINT `employee_journey_instances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_instances.journeyId -> employee_journeys.id
SET @tablename = 'employee_journey_instances';
SET @constraintname = 'employee_journey_instances_journeyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_instances` ADD CONSTRAINT `employee_journey_instances_journeyId_fkey` FOREIGN KEY (`journeyId`) REFERENCES `employee_journeys`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_instances.employeeId -> employees.id
SET @tablename = 'employee_journey_instances';
SET @constraintname = 'employee_journey_instances_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_instances` ADD CONSTRAINT `employee_journey_instances_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_step_instances.companyId -> companies.id
SET @tablename = 'employee_journey_step_instances';
SET @constraintname = 'employee_journey_step_instances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_step_instances` ADD CONSTRAINT `employee_journey_step_instances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_step_instances.instanceId -> employee_journey_instances.id
SET @tablename = 'employee_journey_step_instances';
SET @constraintname = 'employee_journey_step_instances_instanceId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_step_instances` ADD CONSTRAINT `employee_journey_step_instances_instanceId_fkey` FOREIGN KEY (`instanceId`) REFERENCES `employee_journey_instances`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: employee_journey_step_instances.stepId -> employee_journey_steps.id
SET @tablename = 'employee_journey_step_instances';
SET @constraintname = 'employee_journey_step_instances_stepId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `employee_journey_step_instances` ADD CONSTRAINT `employee_journey_step_instances_stepId_fkey` FOREIGN KEY (`stepId`) REFERENCES `employee_journey_steps`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: service_requests.companyId -> companies.id
SET @tablename = 'service_requests';
SET @constraintname = 'service_requests_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_requests` ADD CONSTRAINT `service_requests_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: service_requests.employeeId -> employees.id
SET @tablename = 'service_requests';
SET @constraintname = 'service_requests_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_requests` ADD CONSTRAINT `service_requests_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: service_requests.userId -> users.id
SET @tablename = 'service_requests';
SET @constraintname = 'service_requests_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_requests` ADD CONSTRAINT `service_requests_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: service_requests.assignedToId -> users.id
SET @tablename = 'service_requests';
SET @constraintname = 'service_requests_assignedToId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_requests` ADD CONSTRAINT `service_requests_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: service_request_comments.companyId -> companies.id
SET @tablename = 'service_request_comments';
SET @constraintname = 'service_request_comments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_request_comments` ADD CONSTRAINT `service_request_comments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: service_request_comments.requestId -> service_requests.id
SET @tablename = 'service_request_comments';
SET @constraintname = 'service_request_comments_requestId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_request_comments` ADD CONSTRAINT `service_request_comments_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `service_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: service_request_comments.userId -> users.id
SET @tablename = 'service_request_comments';
SET @constraintname = 'service_request_comments_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_request_comments` ADD CONSTRAINT `service_request_comments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: service_request_history.companyId -> companies.id
SET @tablename = 'service_request_history';
SET @constraintname = 'service_request_history_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_request_history` ADD CONSTRAINT `service_request_history_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: service_request_history.requestId -> service_requests.id
SET @tablename = 'service_request_history';
SET @constraintname = 'service_request_history_requestId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_request_history` ADD CONSTRAINT `service_request_history_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `service_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: service_request_history.userId -> users.id
SET @tablename = 'service_request_history';
SET @constraintname = 'service_request_history_userId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `service_request_history` ADD CONSTRAINT `service_request_history_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: knowledge_base.companyId -> companies.id
SET @tablename = 'knowledge_base';
SET @constraintname = 'knowledge_base_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `knowledge_base` ADD CONSTRAINT `knowledge_base_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: knowledge_base.createdById -> users.id
SET @tablename = 'knowledge_base';
SET @constraintname = 'knowledge_base_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `knowledge_base` ADD CONSTRAINT `knowledge_base_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: travel_requests.companyId -> companies.id
SET @tablename = 'travel_requests';
SET @constraintname = 'travel_requests_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `travel_requests` ADD CONSTRAINT `travel_requests_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: travel_requests.createdById -> users.id
SET @tablename = 'travel_requests';
SET @constraintname = 'travel_requests_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `travel_requests` ADD CONSTRAINT `travel_requests_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: travel_requests.employeeId -> employees.id
SET @tablename = 'travel_requests';
SET @constraintname = 'travel_requests_employeeId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `travel_requests` ADD CONSTRAINT `travel_requests_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: travel_expenses.companyId -> companies.id
SET @tablename = 'travel_expenses';
SET @constraintname = 'travel_expenses_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `travel_expenses` ADD CONSTRAINT `travel_expenses_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: travel_expenses.requestId -> travel_requests.id
SET @tablename = 'travel_expenses';
SET @constraintname = 'travel_expenses_requestId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `travel_expenses` ADD CONSTRAINT `travel_expenses_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `travel_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: travel_advances.companyId -> companies.id
SET @tablename = 'travel_advances';
SET @constraintname = 'travel_advances_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `travel_advances` ADD CONSTRAINT `travel_advances_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: travel_advances.requestId -> travel_requests.id
SET @tablename = 'travel_advances';
SET @constraintname = 'travel_advances_requestId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `travel_advances` ADD CONSTRAINT `travel_advances_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `travel_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_workers.companyId -> companies.id
SET @tablename = 'contingent_workers';
SET @constraintname = 'contingent_workers_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_workers` ADD CONSTRAINT `contingent_workers_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_workers.createdById -> users.id
SET @tablename = 'contingent_workers';
SET @constraintname = 'contingent_workers_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_workers` ADD CONSTRAINT `contingent_workers_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_workers.departmentId -> departments.id
SET @tablename = 'contingent_workers';
SET @constraintname = 'contingent_workers_departmentId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_workers` ADD CONSTRAINT `contingent_workers_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contingent_workers.designationId -> designations.id
SET @tablename = 'contingent_workers';
SET @constraintname = 'contingent_workers_designationId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_workers` ADD CONSTRAINT `contingent_workers_designationId_fkey` FOREIGN KEY (`designationId`) REFERENCES `designations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign key: contingent_timesheets.companyId -> companies.id
SET @tablename = 'contingent_timesheets';
SET @constraintname = 'contingent_timesheets_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_timesheets` ADD CONSTRAINT `contingent_timesheets_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_timesheets.workerId -> contingent_workers.id
SET @tablename = 'contingent_timesheets';
SET @constraintname = 'contingent_timesheets_workerId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_timesheets` ADD CONSTRAINT `contingent_timesheets_workerId_fkey` FOREIGN KEY (`workerId`) REFERENCES `contingent_workers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_timesheet_entries.companyId -> companies.id
SET @tablename = 'contingent_timesheet_entries';
SET @constraintname = 'contingent_timesheet_entries_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_timesheet_entries` ADD CONSTRAINT `contingent_timesheet_entries_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_timesheet_entries.timesheetId -> contingent_timesheets.id
SET @tablename = 'contingent_timesheet_entries';
SET @constraintname = 'contingent_timesheet_entries_timesheetId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_timesheet_entries` ADD CONSTRAINT `contingent_timesheet_entries_timesheetId_fkey` FOREIGN KEY (`timesheetId`) REFERENCES `contingent_timesheets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_payments.companyId -> companies.id
SET @tablename = 'contingent_payments';
SET @constraintname = 'contingent_payments_companyId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_payments` ADD CONSTRAINT `contingent_payments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_payments.createdById -> users.id
SET @tablename = 'contingent_payments';
SET @constraintname = 'contingent_payments_createdById_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_payments` ADD CONSTRAINT `contingent_payments_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_payments.workerId -> contingent_workers.id
SET @tablename = 'contingent_payments';
SET @constraintname = 'contingent_payments_workerId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_payments` ADD CONSTRAINT `contingent_payments_workerId_fkey` FOREIGN KEY (`workerId`) REFERENCES `contingent_workers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign key: contingent_payments.timesheetId -> contingent_timesheets.id
SET @tablename = 'contingent_payments';
SET @constraintname = 'contingent_payments_timesheetId_fkey';
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = @tablename
   AND CONSTRAINT_NAME = @constraintname) > 0,
  CONCAT('ALTER TABLE `', @tablename, '` DROP FOREIGN KEY `', @constraintname, '`;'),
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `contingent_payments` ADD CONSTRAINT `contingent_payments_timesheetId_fkey` FOREIGN KEY (`timesheetId`) REFERENCES `contingent_timesheets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

SAVEPOINT sp_foreign_keys_created;

-- =============================================================================
-- MIGRATIONS
-- =============================================================================

-- Add sKey field to api_keys table if it doesn't exist
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @dbname
   AND TABLE_NAME = 'api_keys'
   AND COLUMN_NAME = 'sKey') = 0,
  'ALTER TABLE `api_keys` ADD COLUMN `sKey` VARCHAR(500) NULL;',
  'SELECT 1;'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SAVEPOINT sp_migrations_complete;

-- =============================================================================
-- COMMIT TRANSACTION
-- =============================================================================
COMMIT;

-- Schema creation completed successfully!