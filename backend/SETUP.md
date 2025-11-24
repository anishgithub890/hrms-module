# Backend Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Database Setup

#### Option A: Using Docker (Recommended)
```bash
docker-compose up -d mysql redis
# Wait for MySQL to be ready
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

#### Option B: Using Local MySQL
1. Create database in MySQL Workbench:
   - Database name: `hrms_crm`
   - Or run the SQL file: `prisma/mysql-schema.sql`

2. Update DATABASE_URL in `.env`

3. Run migrations:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Start with Docker (Full Stack)
```bash
docker-compose up -d
```

## Default Super Admin Credentials

After running seed:
- Email: `admin@hrmscrm.com`
- Password: `admin123`

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

### Authentication
- `POST /auth/register` - Register
- `POST /auth/login` - Login
- `GET /auth/google` - Google OAuth
- `GET /auth/me` - Current user

### CRM
- `/crm/leads` - Lead management
- `/crm/contacts` - Contact management
- `/crm/accounts` - Account management
- `/crm/deals` - Deal management
- `/crm/activities` - Activity management

### HRMS
- `/hrms/employees` - Employee management
- `/hrms/departments` - Department management
- `/hrms/attendance` - Attendance tracking
- `/hrms/leave-requests` - Leave management
- `/hrms/payrolls` - Payroll management

### Features
- `/dashboards` - Custom dashboards
- `/kanban/boards` - Kanban boards
- `/import-export` - Import/Export
- `/payments` - Invoices & Payments
- `/master-data` - Master data management

## Database Schema

The complete schema includes:
- **30+ models** covering all HRMS and CRM functionality
- **Multi-tenant architecture** with company isolation
- **Role-based permissions** system
- **Custom fields** support
- **Import/Export** tracking
- **Payment & Invoice** management

## Next Steps

1. Configure Google OAuth credentials in `.env`
2. Set up email/SMTP for notifications
3. Configure file upload directory
4. Set production environment variables
5. Deploy to your hosting platform

## Troubleshooting

### Database Connection Issues
- Check MySQL is running
- Verify DATABASE_URL in `.env`
- Ensure database exists

### Redis Connection Issues
- Check Redis is running
- Verify REDIS_HOST and REDIS_PORT in `.env`

### Migration Issues
- Run `npx prisma migrate reset` to reset database
- Check Prisma schema for errors
- Ensure MySQL user has proper permissions

