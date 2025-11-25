# Advanced Payroll System Implementation

## Overview
This document outlines the enterprise-level payroll system implementation inspired by Microsoft Dynamics 365, HubSpot, and Odoo. The system includes currency conversion, country-specific configurations, and advanced payroll features.

## Features Implemented

### 1. Currency Management
- **Multi-currency support**: Default currency is AED, with support for 10+ currencies
- **Real-time exchange rates**: Currency exchange rate management with company-specific and global rates
- **Automatic conversion**: Payroll amounts automatically convert when currency changes
- **Exchange rate API**: Ready for integration with external exchange rate APIs (fixer.io, exchangerate-api.com)

### 2. Country-Specific Payroll Configuration
- **Tax brackets**: Support for progressive tax brackets per country
- **Tax calculations**: Automatic tax calculation based on country configuration
- **Standard allowances**: Country-specific default allowances (housing, transport, medical)
- **Working hours**: Configurable standard working hours per country
- **Overtime multipliers**: Country-specific overtime calculation rules

### 3. Advanced Payroll Components
- **Basic Salary**: Core salary component
- **Allowances**:
  - Housing Allowance
  - Transport Allowance
  - Medical Allowance
  - Other Allowances
- **Deductions**:
  - Tax Amount (auto-calculated based on country config)
  - Insurance Amount
  - Other Deductions
- **Additional Earnings**:
  - Overtime Hours & Pay
  - Bonuses
  - Commissions
- **Calculations**:
  - Gross Salary = Basic + All Allowances + Overtime + Bonus + Commission
  - Net Salary = Gross Salary - All Deductions

### 4. Payroll Templates
- **Template system**: Pre-configured payroll templates for different countries
- **Quick setup**: Apply templates to quickly set up payroll for employees
- **Customizable**: Company-specific templates

## Database Schema Changes

### New Models

1. **CurrencyExchangeRate**
   - Stores exchange rates between currencies
   - Supports company-specific and global rates
   - Tracks effective dates and sources

2. **PayrollConfiguration**
   - Country-specific payroll rules
   - Tax brackets and rates
   - Standard allowances and deductions
   - Working hours and overtime rules

3. **PayrollTemplate**
   - Pre-configured payroll structures
   - Country-specific templates
   - Company-specific templates

### Enhanced Payroll Model
Added fields:
- `currency`: Currency for payroll entry
- `exchangeRate`: Exchange rate used
- `overtimeHours`, `overtimePay`
- `bonus`, `commission`
- `grossSalary`
- `taxAmount`, `insuranceAmount`, `otherDeductions`
- `housingAllowance`, `transportAllowance`, `medicalAllowance`, `otherAllowances`
- `payrollTemplateId`
- `countryCode`

## API Endpoints

### Currency API (`/api/v1/currency`)
- `GET /rate` - Get exchange rate between currencies
- `POST /convert` - Convert amount between currencies
- `GET /rates` - Get all exchange rates
- `POST /rate` - Create/update exchange rate (admin)
- `POST /fetch-latest` - Fetch latest rates from external API (admin)

### Payroll Configuration API (`/api/v1/payroll-config`)
- `GET /:countryCode` - Get configuration for a country
- `GET /` - Get all configurations
- `POST /` - Create/update configuration (admin)
- `PUT /:countryCode` - Update configuration (admin)
- `POST /calculate-tax` - Calculate tax for a salary

## Frontend Implementation

### Currency Context
- Global currency management
- Automatic currency conversion
- Exchange rate fetching
- Currency formatting

### API Clients
- `currencyApi`: Currency conversion and exchange rate management
- `payrollConfigApi`: Payroll configuration management

### Updated Types
- Enhanced `Payroll` interface with all new fields
- `CurrencyExchangeRate` interface
- `PayrollConfiguration` interface
- `PayrollTemplate` interface

## Next Steps

### To Complete Implementation:

1. **Frontend Payroll Form Enhancement**
   - Add all advanced fields to payroll form
   - Currency selector with conversion
   - Auto-calculation of tax based on country
   - Overtime calculator
   - Allowance breakdown UI

2. **Payroll Templates UI**
   - Template selection dropdown
   - Template management page
   - Apply template to payroll

3. **Currency Management UI**
   - Exchange rate management page
   - Currency conversion calculator
   - Exchange rate history

4. **Payroll Configuration UI**
   - Country configuration management
   - Tax bracket editor
   - Standard allowances configuration

5. **External API Integration**
   - Integrate with exchange rate API (fixer.io or similar)
   - Scheduled job to update exchange rates
   - Fallback mechanisms

6. **Payroll Reports**
   - Payroll summary reports
   - Tax reports
   - Currency conversion reports
   - Country-wise payroll reports

## Migration Required

Run the following migration to add the new database tables:

```sql
-- Add currency column to companies table (if not already done)
ALTER TABLE `companies` 
ADD COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'AED' 
AFTER `editLogEnabled`;

-- Create currency_exchange_rates table
CREATE TABLE IF NOT EXISTS `currency_exchange_rates` (
  `id` VARCHAR(191) NOT NULL,
  `fromCurrency` VARCHAR(191) NOT NULL,
  `toCurrency` VARCHAR(191) NOT NULL,
  `rate` DECIMAL(10,6) NOT NULL,
  `effectiveDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `source` VARCHAR(191) NULL,
  `companyId` VARCHAR(191) NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT TRUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `currency_exchange_rates_fromCurrency_toCurrency_effectiveDate_companyId_key` (`fromCurrency`, `toCurrency`, `effectiveDate`, `companyId`),
  KEY `currency_exchange_rates_fromCurrency_toCurrency_idx` (`fromCurrency`, `toCurrency`),
  KEY `currency_exchange_rates_companyId_idx` (`companyId`),
  CONSTRAINT `currency_exchange_rates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create payroll_configurations table
CREATE TABLE IF NOT EXISTS `payroll_configurations` (
  `id` VARCHAR(191) NOT NULL,
  `countryCode` VARCHAR(191) NOT NULL,
  `countryName` VARCHAR(191) NOT NULL,
  `companyId` VARCHAR(191) NULL,
  `taxBrackets` JSON NULL,
  `taxRate` DECIMAL(5,2) NULL,
  `socialSecurityRate` DECIMAL(5,2) NULL,
  `insuranceRate` DECIMAL(5,2) NULL,
  `standardHousingAllowance` DECIMAL(10,2) NULL,
  `standardTransportAllowance` DECIMAL(10,2) NULL,
  `standardMedicalAllowance` DECIMAL(10,2) NULL,
  `standardWorkingHours` INT NULL DEFAULT 40,
  `overtimeMultiplier` DECIMAL(5,2) NULL DEFAULT 1.5,
  `settings` JSON NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT TRUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `payroll_configurations_countryCode_companyId_key` (`countryCode`, `companyId`),
  KEY `payroll_configurations_countryCode_idx` (`countryCode`),
  KEY `payroll_configurations_companyId_idx` (`companyId`),
  CONSTRAINT `payroll_configurations_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create payroll_templates table
CREATE TABLE IF NOT EXISTS `payroll_templates` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `countryCode` VARCHAR(191) NULL,
  `companyId` VARCHAR(191) NULL,
  `structure` JSON NOT NULL,
  `isDefault` BOOLEAN NOT NULL DEFAULT FALSE,
  `isActive` BOOLEAN NOT NULL DEFAULT TRUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `payroll_templates_companyId_idx` (`companyId`),
  KEY `payroll_templates_countryCode_idx` (`countryCode`),
  CONSTRAINT `payroll_templates_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add new columns to payrolls table
ALTER TABLE `payrolls` 
ADD COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'AED' AFTER `companyId`,
ADD COLUMN `exchangeRate` DECIMAL(10,6) NULL AFTER `currency`,
ADD COLUMN `overtimeHours` DECIMAL(10,2) NULL AFTER `notes`,
ADD COLUMN `overtimePay` DECIMAL(10,2) NULL AFTER `overtimeHours`,
ADD COLUMN `bonus` DECIMAL(10,2) NULL AFTER `overtimePay`,
ADD COLUMN `commission` DECIMAL(10,2) NULL AFTER `bonus`,
ADD COLUMN `grossSalary` DECIMAL(10,2) NULL AFTER `commission`,
ADD COLUMN `taxAmount` DECIMAL(10,2) NULL AFTER `grossSalary`,
ADD COLUMN `insuranceAmount` DECIMAL(10,2) NULL AFTER `taxAmount`,
ADD COLUMN `otherDeductions` DECIMAL(10,2) NULL AFTER `insuranceAmount`,
ADD COLUMN `housingAllowance` DECIMAL(10,2) NULL AFTER `otherDeductions`,
ADD COLUMN `transportAllowance` DECIMAL(10,2) NULL AFTER `housingAllowance`,
ADD COLUMN `medicalAllowance` DECIMAL(10,2) NULL AFTER `transportAllowance`,
ADD COLUMN `otherAllowances` DECIMAL(10,2) NULL AFTER `medicalAllowance`,
ADD COLUMN `payrollTemplateId` VARCHAR(191) NULL AFTER `otherAllowances`,
ADD COLUMN `countryCode` VARCHAR(191) NULL AFTER `payrollTemplateId`,
ADD KEY `payrolls_currency_idx` (`currency`),
ADD CONSTRAINT `payrolls_payrollTemplateId_fkey` FOREIGN KEY (`payrollTemplateId`) REFERENCES `payroll_templates`(`id`) ON DELETE SET NULL;
```

## Usage Examples

### Currency Conversion
```typescript
const { convertCurrency } = useCurrency();
const convertedAmount = await convertCurrency(1000, 'AED', 'USD');
```

### Tax Calculation
```typescript
const response = await payrollConfigApi.calculateTax(5000, 'AE');
// Returns: { grossSalary: 5000, countryCode: 'AE', taxAmount: 0 }
```

### Creating Payroll with Advanced Fields
```typescript
const payrollData = {
  employeeId: 'emp_001',
  month: 12,
  year: 2024,
  basicSalary: 5000,
  housingAllowance: 1000,
  transportAllowance: 500,
  overtimeHours: 10,
  overtimePay: 150,
  bonus: 500,
  currency: 'AED',
  // Tax will be auto-calculated based on country config
};
```

## Notes

- All currency amounts are stored in the payroll's currency
- Exchange rates are stored for reference and reporting
- Tax calculations use country-specific configurations
- The system supports both company-specific and global configurations
- Payroll templates can be applied for quick setup

