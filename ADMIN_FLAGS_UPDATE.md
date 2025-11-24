# Admin Flags Update

## Overview

Added `isCompanyAdmin` and `isSuperAdmin` boolean fields to the User model to simplify permission checks. Instead of checking role slugs, we now use these direct boolean fields.

## Changes Made

### Backend

1. **Prisma Schema** (`prisma/schema.prisma`)
   - Added `isCompanyAdmin Boolean @default(false)`
   - Added `isSuperAdmin Boolean @default(false)`

2. **MySQL Schema** (`prisma/mysql-schema.sql`)
   - Added columns to users table

3. **Auth Service** (`src/services/auth.service.ts`)
   - Updated `register()` to set admin flags based on role slug
   - Updated all auth responses to include `isCompanyAdmin` and `isSuperAdmin`

4. **Controllers**
   - Updated `company.controller.ts` to use `isSuperAdmin` and `isCompanyAdmin` instead of role slugs
   - Updated `auth.controller.ts` to include admin flags in responses

5. **Middleware**
   - Updated `rbac.ts` to use `isSuperAdmin` instead of role slug check

6. **Types** (`src/types/index.ts`)
   - Updated `UserWithRelations` to include admin flags

7. **Seed & Sample Data**
   - Updated seed file to set admin flags
   - Updated sample_data.sql to include admin flags

### Frontend

1. **Types** (`lib/types.ts`)
   - Added `isCompanyAdmin` and `isSuperAdmin` to User interface

2. **Auth Store** (`lib/store/auth-store.ts`)
   - Updated `isSuperAdmin()` to use `user.isSuperAdmin`
   - Updated `isCompanyAdmin()` to use `user.isCompanyAdmin`

## Migration

For existing databases, run the migration SQL:

```sql
-- Run: prisma/migrations/add_admin_flags.sql
```

This will:
1. Add the new columns
2. Update existing users based on their role slugs

## Benefits

1. **Simpler Checks**: Direct boolean checks instead of string comparisons
2. **Better Performance**: No need to join roles table for permission checks
3. **Clearer Code**: `user.isSuperAdmin` is more readable than `user.role.slug === 'super_admin'`
4. **Type Safety**: Boolean fields are type-safe

## Usage

### Backend
```typescript
// Old way (removed)
if (req.user.role.slug === 'super_admin') { ... }

// New way
if (req.user.isSuperAdmin) { ... }
```

### Frontend
```typescript
// Old way (removed)
const isAdmin = user?.role.slug === 'super_admin';

// New way
const isAdmin = user?.isSuperAdmin;
```

## Notes

- Admin flags are automatically set when users are created based on their role
- Flags are included in all auth responses (login, register, refresh, me)
- Frontend automatically uses these flags for permission checks

