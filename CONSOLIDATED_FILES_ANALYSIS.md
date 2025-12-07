# Consolidated Files Analysis & Action Plan

## Files to Delete (Duplicates Already Split)

1. **`missing-crm-features.service.ts`** - ✅ Already split into:
   - `sales-forecast.service.ts`
   - `shipment.service.ts`
   - `price-book.service.ts`
   - `contract-management.service.ts` (line items, renewals, amendments)
   - `quote-management.service.ts` (versions)
   - `partner-referral.service.ts`

2. **`missing-crm-features.controller.ts`** - Delete (duplicate)
3. **`missing-crm-features.routes.ts`** - Delete (duplicate)

## Files to Split - Advanced CRM Service

**`advanced-crm.service.ts`** contains 4 features:
1. **Sales Order Management** → `sales-order.service.ts`
   - CRUD for Sales Orders
   - Sales Order Line Items
   
2. **Quote Management** → `quote.service.ts`
   - CRUD for Quotes (main entity)
   - Quote Line Items
   - Note: `quote-management.service.ts` handles versions only
   
3. **Contract Management** → `contract.service.ts`
   - CRUD for Contracts (main entity)
   - Note: `contract-management.service.ts` handles line items, renewals, amendments
   
4. **Case Management** → `case.service.ts`
   - CRUD for Cases
   - Case Comments

## Files to Split - Advanced HRMS Service

**`advanced-hrms.service.ts`** contains 4 features:
1. **Recruitment Management** → `recruitment.service.ts`
   - Job Requisitions
   - Job Postings
   - Candidates
   - Applications
   - Interviews
   - Interview Feedback
   - Offers

2. **Onboarding & Offboarding** → `onboarding.service.ts` & `offboarding.service.ts`
   - Onboarding Plans, Tasks, Instances, Task Instances, Documents
   - Offboarding Plans, Tasks, Instances, Task Instances

3. **Performance & Goals** → `performance.service.ts` & `goal-management.service.ts`
   - Performance Cycles, Reviews, Competencies, Performance Review Competencies
   - Goals, Goal Updates, Goal Check-Ins

4. **Learning Management** → `learning.service.ts`
   - Courses, Course Modules, Enrollments, Module Progress
   - Quizzes, Quiz Questions, Quiz Attempts, Quiz Answers
   - Certificates

## Files to Split - Extended HRMS Service

**`extended-hrms.service.ts`** contains 6 features:
1. **Succession & Development** → `succession-development.service.ts`
   - Succession Plans, Candidates
   - Development Plans, Activities, Milestones
   - Mentorship, Mentorship Sessions

2. **Compensation Management** → `compensation.service.ts`
   - Compensation Plans, Components, Allocations
   - Stock Options, Total Rewards Statements

3. **Organizational Management** → `organizational-management.service.ts`
   - Positions, Job Profiles, Cost Centers, Organizational Units

4. **Time & Attendance** → `time-attendance.service.ts`
   - Shifts, Rosters, Roster Shifts, Time Tracking

5. **Service Center** → `service-center.service.ts`
   - Service Requests, Comments, History
   - Knowledge Base

6. **Travel Management** → `travel-management.service.ts`
   - Travel Requests, Expenses, Advances

## Additional Features to Check

- **Workforce Planning** - Check if in `extended-hrms.service.ts`
- **People Analytics** - Check if in `extended-hrms.service.ts`
- **Employee Journey** - Check if in `extended-hrms.service.ts`
- **Contingent Workforce** - Check if in `extended-hrms.service.ts`

## Action Items

1. ✅ Delete `missing-crm-features.service.ts`, controller, and routes
2. Split `advanced-crm.service.ts` into 4 feature-specific services
3. Split `advanced-hrms.service.ts` into 4 feature-specific services
4. Split `extended-hrms.service.ts` into 6+ feature-specific services
5. Create matching controllers and routes for all new services
6. Update `routes/index.ts` to include all new routes
7. Remove old consolidated routes from `routes/index.ts`

