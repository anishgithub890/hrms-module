# Backend File Structure - Feature-Based Organization

This document outlines the new feature-based file structure for better organization and maintainability.

## CRM Features

### Services
- `sales-forecast.service.ts` - Sales Forecast Management (forecasts, items, adjustments)
- `shipment.service.ts` - Shipment Management (shipments, shipment items)
- `price-book.service.ts` - Price Book Management (price books, entries, assignments)
- `contract-management.service.ts` - Contract Line Items, Renewals, Amendments
- `quote-management.service.ts` - Quote Version Management
- `partner-referral.service.ts` - Partner Referral Management
- `campaign.service.ts` - Campaign Management (existing)
- `opportunity.service.ts` - Opportunity Management (existing)
- `advanced-crm.service.ts` - Sales Orders, Quotes, Contracts, Cases (existing)

### Controllers
- `sales-forecast.controller.ts` - Sales Forecast endpoints
- `shipment.controller.ts` - Shipment endpoints
- `price-book.controller.ts` - Price Book endpoints
- `contract-management.controller.ts` - Contract Management endpoints
- `quote-management.controller.ts` - Quote Management endpoints
- `partner-referral.controller.ts` - Partner Referral endpoints
- `campaign.controller.ts` - Campaign endpoints (existing)
- `opportunity.controller.ts` - Opportunity endpoints (existing)
- `advanced-crm.controller.ts` - Advanced CRM endpoints (existing)

### Routes
- `sales-forecast.routes.ts` - `/api/v1/sales-forecasts`
- `shipment.routes.ts` - `/api/v1/shipments`
- `price-book.routes.ts` - `/api/v1/price-books`
- `contract-management.routes.ts` - `/api/v1/contracts` (line items, renewals, amendments)
- `quote-management.routes.ts` - `/api/v1/quotes` (versions)
- `partner-referral.routes.ts` - `/api/v1/partner-referrals`
- `campaign.routes.ts` - `/api/v1/campaigns` (existing)
- `opportunity.routes.ts` - `/api/v1/opportunities` (existing)
- `advanced-crm.routes.ts` - `/api/v1/advanced-crm` (existing)

## HRMS Features

### Services (To be created)
- `recruitment.service.ts` - Job Requisitions, Job Postings, Candidates, Applications, Interviews, Interview Feedback, Offers
- `onboarding.service.ts` - Onboarding Plans, Tasks, Instances, Task Instances, Documents
- `offboarding.service.ts` - Offboarding Plans, Tasks, Instances, Task Instances
- `performance.service.ts` - Performance Cycles, Reviews, Competencies, Performance Review Competencies
- `goal-management.service.ts` - Goals, Goal Updates, Goal Check-Ins
- `learning.service.ts` - Courses, Course Modules, Enrollments, Module Progress, Quizzes, Quiz Questions, Quiz Attempts, Quiz Answers, Certificates
- `succession-development.service.ts` - Succession Plans, Candidates, Development Plans, Activities, Milestones, Mentorship, Mentorship Sessions
- `compensation.service.ts` - Compensation Plans, Components, Allocations, Stock Options, Total Rewards Statements
- `time-attendance.service.ts` - Shifts, Rosters, Roster Shifts, Time Tracking
- `workforce-planning.service.ts` - Workforce Plans, Positions, Budgets
- `people-analytics.service.ts` - People Analytics Reports, Dashboards, Widgets
- `employee-journey.service.ts` - Employee Journeys, Steps, Instances, Step Instances
- `knowledge-base.service.ts` - Knowledge Base (Service Center)
- `travel-management.service.ts` - Travel Requests, Expenses, Advances
- `contingent-workforce.service.ts` - Contingent Workers, Timesheets, Timesheet Entries, Payments
- `advanced-hrms.service.ts` - Existing consolidated service (to be split)
- `extended-hrms.service.ts` - Existing consolidated service (to be split)

### Controllers (To be created)
- Matching controller files for each service above

### Routes (To be created)
- Matching route files for each controller above

## Existing Consolidated Files (To be deprecated)
- `missing-crm-features.service.ts` - Split into individual CRM feature services
- `missing-crm-features.controller.ts` - Split into individual CRM feature controllers
- `missing-crm-features.routes.ts` - Split into individual CRM feature routes
- `advanced-hrms.service.ts` - Split into individual HRMS feature services
- `advanced-hrms.controller.ts` - Split into individual HRMS feature controllers
- `advanced-hrms.routes.ts` - Split into individual HRMS feature routes
- `extended-hrms.service.ts` - Split into individual HRMS feature services
- `extended-hrms.controller.ts` - Split into individual HRMS feature controllers
- `extended-hrms.routes.ts` - Split into individual HRMS feature routes

## Benefits of This Structure
1. **Easy to Find Features**: Each feature has its own dedicated files
2. **Better Maintainability**: Changes to one feature don't affect others
3. **Clearer Organization**: Related functionality is grouped together
4. **Easier Testing**: Each feature can be tested independently
5. **Better Scalability**: New features can be added without touching existing code

