-- Migration: Add currency column to companies table
-- Date: 2025-01-XX
-- Description: Adds currency field to companies table with default value 'AED'
-- Note: If the column already exists, this will fail. Check first or ignore the error.

-- Check if column exists before adding (MySQL doesn't support IF NOT EXISTS for ALTER TABLE)
-- If column doesn't exist, this will add it
SET @dbname = DATABASE();
SET @tablename = 'companies';
SET @columnname = 'currency';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (TABLE_SCHEMA = @dbname)
      AND (TABLE_NAME = @tablename)
      AND (COLUMN_NAME = @columnname)
  ) > 0,
  'SELECT 1', -- Column exists, do nothing
  CONCAT('ALTER TABLE `', @tablename, '` ADD COLUMN `', @columnname, '` VARCHAR(191) NOT NULL DEFAULT ''AED'' AFTER `editLogEnabled`;')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Update existing companies to have AED as default currency if they don't have one
UPDATE `companies` 
SET `currency` = 'AED' 
WHERE `currency` IS NULL OR `currency` = '';

