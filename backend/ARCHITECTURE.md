# HRMS & CRM System Architecture

## Multi-Tenant Architecture Overview

This system follows a **multi-tenant SaaS architecture** with the following hierarchy:

```
Super Admin (System Owner)
    ↓
Companies (License Holders)
    ↓
Company Admins
    ↓
Users (within user limit)
```

## User Roles & Permissions

### 1. Super Admin (System Owner)
- **Who**: The platform owner who built and manages the system
- **Company**: Owns the "Super Admin Company" (slug: `super-admin`)
- **Capabilities**:
  - Create new companies (license holders)
  - Set user limits (`maxUsers`) for each company
  - Manage subscription plans (basic, premium, enterprise)
  - Set license expiry dates
  - View all companies and their data
  - Activate/deactivate companies
  - Has all permissions automatically (bypasses permission checks)

**Super Admin Credentials (from sample_data.sql):**
- Email: `admin@hrmscrm.com`
- Password: `admin123`

### 2. Company Admin (Tenant Admin)
- **Who**: Administrators within each licensed company
- **Company**: Belongs to a specific company (tenant)
- **Capabilities**:
  - Create users within their company (up to `maxUsers` limit set by super admin)
  - Manage company settings (limited fields: phone, address, etc.)
  - Manage roles and permissions within their company
  - Access all modules (CRM, HRMS) for their company
  - Cannot exceed user limit set by super admin

### 3. Regular Users
- **Who**: Employees/users within a company
- **Company**: Belongs to a specific company
- **Capabilities**:
  - Access modules based on assigned role and permissions
  - Limited to their company's data only
  - Cannot create other users (unless they have `company_admin` role)

## Company Management Flow

### Super Admin Creates Company:
1. Super admin creates a new company via API:
   ```json
   POST /api/v1/company
   {
     "name": "Acme Corporation",
     "slug": "acme-corp",
     "email": "contact@acme.com",
     "maxUsers": 50,  // Super admin sets this limit
     "subscriptionPlan": "premium",
     "licenseExpiryDate": "2025-12-31"
   }
   ```

2. System creates the company with:
   - `maxUsers`: User limit set by super admin
   - `currentUserCount`: Starts at 0
   - `isActive`: true
   - `subscriptionPlan`: Based on license purchased

### Company Admin Creates Users:
1. Company admin (or super admin) creates users within the company
2. System checks: `currentUserCount < maxUsers`
3. If limit not reached, user is created and `currentUserCount` increments
4. If limit reached, returns error: "Company user limit reached"

## API Endpoints

### Super Admin Endpoints:
- `POST /api/v1/company` - Create new company
- `GET /api/v1/company` - List all companies
- `GET /api/v1/company/:id` - Get company details
- `PUT /api/v1/company/:id` - Update company (including `maxUsers`)
- `DELETE /api/v1/company/:id` - Delete company

### Company Admin Endpoints:
- `GET /api/v1/company/me/company` - Get own company details
- `PUT /api/v1/company/me/company` - Update own company (limited fields)

### User Management:
- `POST /api/v1/auth/register` - Register new user (checks user limit)
- Company admin can create users up to `maxUsers` limit

## Database Schema

### Company Model:
- `maxUsers`: Set by super admin when creating company
- `currentUserCount`: Automatically updated when users are created/deleted
- `subscriptionPlan`: basic, premium, enterprise
- `licenseExpiryDate`: License expiry date
- `isActive`: Company active status

### User Model:
- `companyId`: Links user to their company
- `roleId`: Links user to their role (super_admin, company_admin, etc.)

### Role Model:
- `slug`: 'super_admin', 'company_admin', 'manager', 'employee', etc.
- `companyId`: Role belongs to a company (except super_admin which belongs to super admin company)
- `isSystem`: true for system roles like super_admin, company_admin

## Sample Data Structure

From `sample_data.sql`:

1. **Super Admin Company** (`super-admin`)
   - Super Admin User
   - Role: `super_admin`

2. **Sample Companies** (License Holders)
   - Acme Corporation (maxUsers: 50)
   - TechStart Inc (maxUsers: 25)

3. **Company Admins** (within each company)
   - Company Admin role
   - Can create users up to their company's limit

## Key Features

1. **User Limit Enforcement**: 
   - Super admin sets `maxUsers` per company
   - System prevents creating users beyond limit
   - `currentUserCount` automatically tracked

2. **Multi-Tenancy**:
   - Each company is isolated
   - Users can only access their company's data
   - Super admin can access all companies

3. **Role-Based Access**:
   - Super admin bypasses all permission checks
   - Company admins have full access within their company
   - Regular users have permissions based on their role

4. **License Management**:
   - `subscriptionPlan`: basic, premium, enterprise
   - `licenseExpiryDate`: License expiry tracking
   - `isActive`: Company activation status

## Workflow Example

1. **Super Admin** creates "Acme Corporation" with `maxUsers: 50`
2. **Super Admin** creates first user for Acme with `company_admin` role
3. **Company Admin** logs in and can now:
   - Create up to 49 more users (50 total - 1 admin = 49 remaining)
   - Manage company settings
   - Access all CRM and HRMS modules
4. When `currentUserCount` reaches 50, no more users can be created
5. **Super Admin** can increase `maxUsers` if company purchases more licenses

