# Lead Follow-up System Implementation

## Overview
This document describes the implementation of a comprehensive lead follow-up system where each lead can have multiple follow-ups, and the latest follow-up status is displayed against the lead.

## Database Schema

### LeadFollowup Model
Added to `backend/prisma/schema.prisma`:

```prisma
model LeadFollowup {
  id          String   @id @default(cuid())
  leadId      String
  type        String   // call, email, meeting, note, task, etc.
  status      String   // scheduled, completed, cancelled, missed
  subject     String?
  description String?  @db.Text
  scheduledAt DateTime? // When the follow-up is scheduled
  completedAt DateTime? // When the follow-up was completed
  outcome     String?  // positive, negative, neutral, no_answer, etc.
  nextAction  String?  @db.Text // What to do next
  companyId   String
  createdById String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  lead      Lead   @relation(fields: [leadId], references: [id], onDelete: Cascade)
  company   Company @relation(fields: [companyId], references: [id], onDelete: Cascade)
  createdBy User    @relation("FollowupCreator", fields: [createdById], references: [id])

  @@index([leadId])
  @@index([companyId])
  @@index([status])
  @@index([scheduledAt])
  @@index([createdById])
  @@map("lead_followups")
}
```

## Required Steps

### 1. Generate Prisma Client
After adding the model to the schema, run:
```bash
cd backend
npx prisma generate
```

### 2. Create Database Migration
```bash
cd backend
npx prisma migrate dev --name add_lead_followups
```

Or manually add to `mysql-schema.sql`:
```sql
CREATE TABLE IF NOT EXISTS `lead_followups` (
  `id` VARCHAR(191) NOT NULL,
  `leadId` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL,
  `subject` VARCHAR(191) NULL,
  `description` TEXT NULL,
  `scheduledAt` DATETIME(3) NULL,
  `completedAt` DATETIME(3) NULL,
  `outcome` VARCHAR(191) NULL,
  `nextAction` TEXT NULL,
  `companyId` VARCHAR(191) NOT NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `lead_followups_leadId_idx` (`leadId`),
  KEY `lead_followups_companyId_idx` (`companyId`),
  KEY `lead_followups_status_idx` (`status`),
  KEY `lead_followups_scheduledAt_idx` (`scheduledAt`),
  KEY `lead_followups_createdById_idx` (`createdById`),
  CONSTRAINT `lead_followups_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `lead_followups_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `lead_followups_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Backend Implementation

### Service Methods (CRMService)
Added to `backend/src/services/crm.service.ts`:

1. **createLeadFollowup** - Create a new follow-up for a lead
2. **getLeadFollowups** - Get all follow-ups for a lead
3. **getLeadFollowupById** - Get a specific follow-up
4. **updateLeadFollowup** - Update a follow-up (only creator can update)
5. **deleteLeadFollowup** - Delete a follow-up (only creator can delete)
6. **getLatestLeadFollowup** - Get the latest follow-up for a lead (for displaying status)

### API Endpoints (To be created)
Add to `backend/src/controllers/crm.controller.ts`:

- `POST /api/crm/leads/:leadId/followups` - Create follow-up
- `GET /api/crm/leads/:leadId/followups` - Get all follow-ups for a lead
- `GET /api/crm/leads/:leadId/followups/latest` - Get latest follow-up
- `GET /api/crm/followups/:id` - Get specific follow-up
- `PUT /api/crm/followups/:id` - Update follow-up
- `DELETE /api/crm/followups/:id` - Delete follow-up

## Frontend Implementation

### Types
Add to `frontend/lib/types.ts`:

```typescript
export interface LeadFollowup {
  id: string;
  leadId: string;
  type: string;
  status: string;
  subject?: string;
  description?: string;
  scheduledAt?: string;
  completedAt?: string;
  outcome?: string;
  nextAction?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
  lead?: Lead;
}
```

### API Client
Add to `frontend/lib/api/crm.ts`:

```typescript
// Lead Follow-ups
async createLeadFollowup(leadId: string, data: any) {
  return this.client.post(`/crm/leads/${leadId}/followups`, data);
}

async getLeadFollowups(leadId: string) {
  return this.client.get(`/crm/leads/${leadId}/followups`);
}

async getLatestLeadFollowup(leadId: string) {
  return this.client.get(`/crm/leads/${leadId}/followups/latest`);
}

async getFollowupById(id: string) {
  return this.client.get(`/crm/followups/${id}`);
}

async updateFollowup(id: string, data: any) {
  return this.client.put(`/crm/followups/${id}`, data);
}

async deleteFollowup(id: string) {
  return this.client.delete(`/crm/followups/${id}`);
}
```

### Components
1. **LeadFollowupForm** - Form to create/edit follow-ups
2. **LeadFollowupList** - List of all follow-ups for a lead
3. **LatestFollowupStatus** - Component to show latest follow-up status on leads table

### Leads Page Updates
Update `frontend/app/crm/leads/page.tsx`:
- Add a column to show latest follow-up status
- Include latest follow-up when fetching leads

## Business Logic

### Follow-up Types
- `call` - Phone call
- `email` - Email communication
- `meeting` - In-person or virtual meeting
- `note` - General note
- `task` - Task/action item

### Follow-up Statuses
- `scheduled` - Follow-up is scheduled
- `completed` - Follow-up was completed
- `cancelled` - Follow-up was cancelled
- `missed` - Follow-up was missed

### Outcomes
- `positive` - Positive outcome
- `negative` - Negative outcome
- `neutral` - Neutral outcome
- `no_answer` - No answer/response

### Automatic Updates
When a follow-up is created/updated:
- If `completedAt` is set, update lead's `lastContactedAt`
- If `status` is `scheduled` and `scheduledAt` is set, update lead's `nextFollowUpDate`

## Next Steps

1. ✅ Schema model created
2. ✅ Service methods added
3. ⏳ Generate Prisma client: `npx prisma generate`
4. ⏳ Create database migration
5. ⏳ Add API endpoints in controller
6. ⏳ Add frontend types
7. ⏳ Add API client methods
8. ⏳ Create follow-up form component
9. ⏳ Create follow-up list component
10. ⏳ Update leads page to show latest follow-up status
11. ⏳ Add real-time updates via webhooks

