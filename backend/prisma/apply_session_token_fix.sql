-- Quick Fix: Increase Session token column sizes
-- Run this in MySQL Workbench to fix the "column is too long" error
-- This script is safe to run multiple times

USE hrms_crm;

-- Check current column sizes (for reference)
-- SELECT COLUMN_NAME, COLUMN_TYPE, CHARACTER_MAXIMUM_LENGTH 
-- FROM INFORMATION_SCHEMA.COLUMNS 
-- WHERE TABLE_SCHEMA = 'hrms_crm' AND TABLE_NAME = 'sessions' 
-- AND COLUMN_NAME IN ('token', 'refreshToken', 'deviceInfo', 'ipAddress');

-- Modify token column to VARCHAR(1000) to accommodate JWT tokens
ALTER TABLE `sessions` 
MODIFY COLUMN `token` VARCHAR(1000) NOT NULL;

-- Modify refreshToken column to VARCHAR(1000)
ALTER TABLE `sessions` 
MODIFY COLUMN `refreshToken` VARCHAR(1000) NULL;

-- Modify deviceInfo column to VARCHAR(500)
ALTER TABLE `sessions` 
MODIFY COLUMN `deviceInfo` VARCHAR(500) NULL;

-- Modify ipAddress column to VARCHAR(45) (IPv6 max length)
ALTER TABLE `sessions` 
MODIFY COLUMN `ipAddress` VARCHAR(45) NULL;

-- Verify the changes
SELECT 
    COLUMN_NAME, 
    COLUMN_TYPE, 
    CHARACTER_MAXIMUM_LENGTH,
    IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'hrms_crm' 
  AND TABLE_NAME = 'sessions' 
  AND COLUMN_NAME IN ('token', 'refreshToken', 'deviceInfo', 'ipAddress')
ORDER BY COLUMN_NAME;

-- Expected results:
-- token: VARCHAR(1000), NOT NULL
-- refreshToken: VARCHAR(1000), NULL
-- deviceInfo: VARCHAR(500), NULL
-- ipAddress: VARCHAR(45), NULL

