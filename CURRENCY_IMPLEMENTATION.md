# Currency System Implementation

## Overview
This document describes the comprehensive currency system implementation where all amounts are saved in the company's default currency, and displayed amounts are converted using exchange rates when viewing in different currencies.

## Architecture

### Backend Changes

#### 1. Database Schema
- **Lead Model**: Added `currency` field (default: "AED")
  - Migration: `backend/prisma/migrations/add_currency_to_lead.sql`
  - All existing leads are updated to use their company's default currency

- **Account Model**: Added `currency` field (default: "AED")
  - Migration: `backend/prisma/migrations/add_currency_to_account.sql`
  - All existing accounts are updated to use their company's default currency

- **Deal Model**: Already has `currency` field (default: "AED")
- **Payroll Model**: Already has `currency` field (default: "AED")
- **Product Model**: Already has `currency` field (default: "AED")
- **Invoice Model**: Already has `currency` field (default: "AED")
- **Payment Model**: Already has `currency` field (default: "AED")

#### 2. Service Layer Updates

**CRM Service (`backend/src/services/crm.service.ts`)**:
- `createLead()`: Automatically sets currency from company's default currency if not provided
- `updateLead()`: Uses company's default currency if currency is not explicitly provided
- `createDeal()`: Automatically sets currency from company's default currency if not provided
- `updateDeal()`: Uses company's default currency if currency is not explicitly provided
- `createAccount()`: Automatically sets currency from company's default currency if not provided
- `updateAccount()`: Uses company's default currency if currency is not explicitly provided

**Payment Service (`backend/src/services/payment.service.ts`)**:
- `createInvoice()`: Automatically sets currency from company's default currency if not provided
- `updateInvoice()`: Uses company's default currency if currency is not explicitly provided
- `createPayment()`: Automatically sets currency from invoice currency or company's default currency if not provided

**HRMS Service (`backend/src/services/hrms.service.ts`)**:
- `createPayroll()`: Already handles currency correctly - uses company's default currency

### Frontend Changes

#### 1. Lead Form (`frontend/components/crm/lead-form.tsx`)
- Always uses company's default currency from `useCurrency()` context
- When creating/updating leads, currency is automatically set to company's default
- Currency field is still visible in the form but defaults to company currency

#### 2. Leads Page (`frontend/app/crm/leads/page.tsx`)
- Displays amounts converted to the company's display currency (from Settings)
- Shows original amount and exchange rate when conversion is applied
- Total Value card calculates sum using converted amounts
- All amounts are converted using exchange rates from the backend

#### 3. Currency Context (`frontend/lib/contexts/currency-context.tsx`)
- Manages company's default currency
- Provides `formatCurrency()`, `convertCurrency()`, and `getExchangeRate()` functions
- Automatically reloads currency when changed in Settings
- Dispatches events for cross-tab synchronization

## How It Works

### 1. Saving Records
When creating/updating records with amounts:
1. Frontend sends the amount with currency (defaults to company's currency)
2. Backend receives the request
3. If currency is not provided or is empty, backend automatically sets it to company's default currency
4. Record is saved with the amount in the company's default currency

### 2. Displaying Records
When displaying amounts:
1. Frontend gets the company's display currency from Settings (via `useCurrency()`)
2. For each record, checks if the record's currency differs from display currency
3. If different, fetches exchange rate and converts the amount
4. Displays converted amount with original amount as subtitle
5. Shows exchange rate used for conversion

### 3. Currency Change Flow
When company changes default currency in Settings:
1. Settings page updates company currency via API
2. `CurrencyContext` reloads the currency
3. Dispatches `currencyUpdated` event and `storage` event
4. All pages listening to these events reload currency
5. Conversion effects re-run to convert all displayed amounts
6. UI updates with new converted amounts

## Key Features

1. **Automatic Currency Assignment**: All new records automatically use company's default currency
2. **Exchange Rate Conversion**: Amounts are converted using real-time exchange rates
3. **Consistent Display**: All amounts displayed in the currency selected in Settings
4. **Original Amount Preservation**: Original amounts are preserved in the database
5. **Real-time Updates**: Currency changes trigger immediate conversion across all pages
6. **Fallback Handling**: If exchange rates are not configured, system uses rate 1 (no conversion)

## Database Migrations

To apply the migrations for adding currency fields:

### Lead Model Migration
```sql
-- Run this SQL in your database
ALTER TABLE `leads` ADD COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'AED' AFTER `value`;

-- Update existing leads to use company's default currency
UPDATE `leads` l
INNER JOIN `companies` c ON l.companyId = c.id
SET l.currency = COALESCE(c.currency, 'AED')
WHERE l.currency IS NULL OR l.currency = '';
```

### Account Model Migration
```sql
-- Run this SQL in your database
ALTER TABLE `accounts` ADD COLUMN `currency` VARCHAR(191) NOT NULL DEFAULT 'AED' AFTER `annualRevenue`;

-- Update existing accounts to use company's default currency
UPDATE `accounts` a
INNER JOIN `companies` c ON a.companyId = c.id
SET a.currency = COALESCE(c.currency, 'AED')
WHERE a.currency IS NULL OR a.currency = '';
```

Or use Prisma migrate:
```bash
cd backend
npx prisma migrate dev --name add_currency_to_lead
npx prisma migrate dev --name add_currency_to_account
```

## Exchange Rates

Exchange rates must be configured in the system for currency conversion to work:
- Rates are stored in `CurrencyExchangeRate` table
- Can be company-specific or global
- If rate is not found (404), system uses rate 1 (no conversion)
- Users will see error messages if rates are not configured

## Testing Checklist

- [ ] Create a new lead - verify currency is set to company default
- [ ] Update a lead - verify currency remains as company default
- [ ] Change company currency in Settings - verify amounts convert on leads page
- [ ] Check Total Value card - verify it uses converted amounts
- [ ] Verify exchange rates are configured for currency pairs
- [ ] Test with missing exchange rates - verify fallback to rate 1
- [ ] Test cross-tab synchronization - change currency in one tab, verify other tabs update

## Notes

- All amounts are saved in the company's default currency
- Display currency can be different from saved currency (converted using exchange rates)
- Exchange rates must be configured for conversion to work properly
- If exchange rates are missing, amounts will not be converted (rate = 1)

