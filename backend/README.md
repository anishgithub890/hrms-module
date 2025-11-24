# HRMS & CRM Backend

A comprehensive full-stack HRMS (Human Resource Management System) and CRM backend built with Node.js, TypeScript, Prisma, MySQL, Redis, and Docker.

## Features

- **Multi-tenant Architecture**: Super Admin > Company Admin > Users
- **Authentication**: JWT-based auth with Google OAuth support
- **Role-Based Access Control (RBAC)**: Fine-grained permissions
- **CRM Modules**: Leads, Contacts, Deals, Accounts, Activities
- **HRMS Modules**: Employees, Departments, Designations, Attendance, Leave, Payroll
- **Custom Dashboards**: User-configurable dashboards with widgets
- **Kanban Boards**: Visual task and deal management
- **Import/Export**: Excel/CSV import and export functionality
- **Payment & Invoicing**: Invoice generation and payment tracking
- **Master Data Management**: Activity sources, statuses, custom fields
- **Redis Caching**: Session management and caching
- **Docker Support**: Complete containerization

## Tech Stack

- **Runtime**: Node.js 20
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MySQL 8.0
- **ORM**: Prisma
- **Cache**: Redis
- **Authentication**: Passport.js (Google OAuth)
- **File Processing**: XLSX

## Prerequisites

- Node.js 20+
- Docker & Docker Compose (optional)
- MySQL 8.0+ (if not using Docker)
- Redis (if not using Docker)

## Installation

1. **Clone the repository and navigate to backend folder**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Set up database**
```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed database
npm run prisma:seed
```

5. **Start the server**
```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## Docker Setup

1. **Build and start containers**
```bash
docker-compose up -d
```

2. **Run migrations**
```bash
docker-compose exec backend npx prisma migrate deploy
```

3. **Access services**
- Backend API: http://localhost:3000
- MySQL: localhost:3306
- Redis: localhost:6379

## API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication Endpoints
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `GET /auth/google` - Google OAuth login
- `POST /auth/refresh` - Refresh token
- `POST /auth/logout` - Logout
- `GET /auth/me` - Get current user

### CRM Endpoints
- `POST /crm/leads` - Create lead
- `GET /crm/leads` - Get leads
- `GET /crm/leads/:id` - Get lead by ID
- `PUT /crm/leads/:id` - Update lead
- `DELETE /crm/leads/:id` - Delete lead
- `POST /crm/leads/:id/convert` - Convert lead to contact

Similar endpoints for contacts, accounts, deals, and activities.

### HRMS Endpoints
- `POST /hrms/employees` - Create employee
- `GET /hrms/employees` - Get employees
- `POST /hrms/attendance/check-in` - Mark check-in
- `POST /hrms/attendance/check-out` - Mark check-out
- `POST /hrms/leave-requests` - Create leave request
- `POST /hrms/payrolls` - Create payroll

### Dashboard Endpoints
- `POST /dashboards` - Create dashboard
- `GET /dashboards` - Get dashboards
- `GET /dashboards/stats` - Get dashboard statistics

### Kanban Endpoints
- `POST /kanban/boards` - Create board
- `GET /kanban/boards` - Get boards
- `POST /kanban/cards` - Create card
- `PUT /kanban/cards/:id/move` - Move card

### Import/Export Endpoints
- `POST /import-export/import` - Import data
- `POST /import-export/export` - Export data
- `GET /import-export/logs` - Get import/export logs

### Payment Endpoints
- `POST /payments/invoices` - Create invoice
- `GET /payments/invoices` - Get invoices
- `POST /payments` - Create payment
- `GET /payments` - Get payments

### Master Data Endpoints
- `GET /master-data/activity-sources` - Get activity sources
- `GET /master-data/statuses` - Get statuses
- `GET /master-data/custom-fields` - Get custom fields

## Database Schema

The complete Prisma schema is available in `prisma/schema.prisma`. Key models include:

- **Users & Authentication**: User, Session, Company, Role, Permission
- **CRM**: Lead, Contact, Account, Deal, Activity
- **HRMS**: Employee, Department, Designation, Attendance, LeaveRequest, Payroll
- **Finance**: Invoice, Payment
- **Features**: Dashboard, DashboardWidget, KanbanBoard, KanbanCard
- **Master Data**: ActivitySource, Status, CustomField
- **Import/Export**: ImportLog, ExportLog

## Environment Variables

See `.env.example` for all required environment variables:

- Database connection
- JWT secrets
- Google OAuth credentials
- Redis configuration
- Email/SMTP settings
- File upload settings

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/         # TypeScript types
│   ├── utils/         # Utility functions
│   └── server.ts      # Main server file
├── prisma/
│   ├── schema.prisma  # Database schema
│   └── mysql-schema.sql # MySQL Workbench SQL
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## License

ISC

