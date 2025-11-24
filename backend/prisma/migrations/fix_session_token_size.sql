-- Migration: Increase Session token column sizes
-- Run this migration to fix the "column is too long" error
-- Date: 2024-11-24

USE hrms_crm;

-- Modify token column to VARCHAR(1000) to accommodate JWT tokens
ALTER TABLE `sessions` 
MODIFY COLUMN `token` VARCHAR(1000) NOT NULL;

-- Modify refreshToken column to VARCHAR(1000)
ALTER TABLE `sessions` 
MODIFY COLUMN `refreshToken` VARCHAR(1000) NULL;

-- Modify deviceInfo column to VARCHAR(500) if needed
ALTER TABLE `sessions` 
MODIFY COLUMN `deviceInfo` VARCHAR(500) NULL;

-- Modify ipAddress column to VARCHAR(45) (IPv6 max length)
ALTER TABLE `sessions` 
MODIFY COLUMN `ipAddress` VARCHAR(45) NULL;

-- Note: The unique constraints will be preserved automatically

