# Edit Log / Audit Trail Guide

## Overview

The Edit Log feature tracks all changes made to entities in the system. It provides a complete audit trail of who made what changes and when.

## Features

- **Automatic Tracking**: Automatically logs create, update, and delete operations
- **Company-Level Control**: Each company can enable/disable edit logging
- **Detailed Change Tracking**: Tracks field-level changes with old and new values
- **User Attribution**: Records which user made the change
- **IP Address & User Agent**: Captures request metadata for security
- **Filterable Logs**: Query logs by entity type, user, date range, etc.

## Enabling Edit Logging

### For Company Admin

```bash
POST /api/v1/company/edit-log/enable
```

### Check Status

```bash
GET /api/v1/company/edit-log/status
```

### Disable Edit Logging

```bash
POST /api/v1/company/edit-log/disable
```

## Viewing Edit Logs

### Get Logs for a Specific Entity

```bash
GET /api/v1/edit-logs/entities/{entityType}/{entityId}
```

Example:
```bash
GET /api/v1/edit-logs/entities/lead/abc123
```

### Get All Company Logs

```bash
GET /api/v1/edit-logs?entityType=lead&userId=xyz&startDate=2024-01-01&endDate=2024-12-31
```

Query Parameters:
- `entityType`: Filter by entity type (lead, contact, deal, etc.)
- `userId`: Filter by user ID
- `action`: Filter by action (create, update, delete)
- `startDate`: Start date for date range
- `endDate`: End date for date range
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

### Get Specific Log Entry

```bash
GET /api/v1/edit-logs/{logId}
```

## Integration in Controllers

### Example: Update Operation

```typescript
async updateLead(req: AuthRequest, res: Response, next: NextFunction) {
  // Get old data before update
  const oldLead = await crmService.getLeadById(req.params.id, req.user.companyId);

  // Perform update
  const lead = await crmService.updateLead(req.params.id, req.body, req.user.companyId);

  // Log changes (automatically checks if edit logging is enabled)
  await logEditChanges(req, res, next, 'lead', lead.id, oldLead, lead);

  sendSuccess(res, lead, 'Lead updated successfully');
}
```

### Example: Create Operation

```typescript
async createLead(req: AuthRequest, res: Response, next: NextFunction) {
  const lead = await crmService.createLead(req.body, req.user.companyId, req.user.id);

  // Log creation
  await logCreate(req, 'lead', lead.id, lead);

  sendSuccess(res, lead, 'Lead created successfully', 201);
}
```

### Example: Delete Operation

```typescript
async deleteLead(req: AuthRequest, res: Response, next: NextFunction) {
  // Get data before delete
  const oldLead = await crmService.getLeadById(req.params.id, req.user.companyId);

  await crmService.deleteLead(req.params.id, req.user.companyId);

  // Log deletion
  await logDelete(req, 'lead', req.params.id, oldLead);

  sendSuccess(res, null, 'Lead deleted successfully');
}
```

## Supported Entity Types

- `lead` - CRM Leads
- `contact` - CRM Contacts
- `deal` - CRM Deals
- `account` - CRM Accounts
- `activity` - CRM Activities
- `employee` - HRMS Employees
- `attendance` - HRMS Attendance
- `leaveRequest` - HRMS Leave Requests
- `payroll` - HRMS Payroll
- `invoice` - Invoices
- `payment` - Payments

## Log Data Structure

```json
{
  "id": "log_id",
  "entityType": "lead",
  "entityId": "lead_id",
  "action": "update",
  "fieldName": "status",
  "oldValue": "new",
  "newValue": "contacted",
  "changes": {
    "status": {
      "old": "new",
      "new": "contacted"
    }
  },
  "userId": "user_id",
  "companyId": "company_id",
  "ipAddress": "192.168.1.1",
  "userAgent": "Mozilla/5.0...",
  "createdAt": "2024-01-15T10:30:00Z",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  }
}
```

## Performance Considerations

- Edit logging only works when `editLogEnabled` is `true` for the company
- Logging is asynchronous and won't block the main operation
- Logs are stored in a separate table with proper indexing
- Consider archiving old logs periodically for performance

## Security

- Only company admins and super admins can enable/disable edit logging
- Users can only view logs for their own company
- Logs include IP address and user agent for security auditing
- All log queries require authentication and proper permissions

## Database Migration

After adding the EditLog model, run:

```bash
npm run prisma:migrate
```

This will create the `edit_logs` table with proper indexes for efficient querying.

