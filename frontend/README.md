# HRMS & CRM Frontend

Modern Next.js frontend for the HRMS & CRM system built with TypeScript, Tailwind CSS, and shadcn/ui.

## Features

- 🎨 **Modern UI** - Built with shadcn/ui components
- 🔐 **Authentication** - Login, Register, and session management
- 📊 **Dashboard** - Analytics and quick actions
- 💼 **CRM Modules** - Leads, Contacts, Deals, Accounts, Activities
- 👥 **HRMS Modules** - Employees, Departments, Attendance, Leave Requests, Payroll
- 🏢 **Company Management** - Super admin can manage companies and user limits
- 📋 **Data Tables** - Reusable data table component with pagination and search
- 🎯 **Role-Based Access** - Different views based on user roles

## Tech Stack

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Beautiful component library
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Zustand** - State management
- **Axios** - HTTP client
- **date-fns** - Date utilities
- **react-hot-toast** - Toast notifications

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend server running on `http://localhost:3015`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3015/api/v1
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── dashboard/          # Dashboard page
│   ├── crm/               # CRM module pages
│   │   ├── leads/
│   │   ├── contacts/
│   │   ├── deals/
│   │   ├── accounts/
│   │   └── activities/
│   ├── hrms/              # HRMS module pages
│   │   ├── employees/
│   │   ├── departments/
│   │   ├── attendance/
│   │   └── leave-requests/
│   ├── companies/         # Company management (Super Admin)
│   ├── login/             # Login page
│   └── register/         # Register page
├── components/            # React components
│   ├── layout/           # Layout components (Sidebar, MainLayout)
│   ├── ui/               # shadcn/ui components
│   ├── crm/              # CRM-specific components
│   └── company/          # Company management components
├── lib/                   # Utilities and configurations
│   ├── api/              # API client functions
│   ├── store/            # Zustand stores
│   ├── types.ts          # TypeScript types
│   └── api-client.ts     # Axios client setup
└── public/               # Static assets
```

## Available Pages

### Authentication
- `/login` - User login
- `/register` - User registration

### Dashboard
- `/dashboard` - Main dashboard with stats and quick actions

### CRM Modules
- `/crm/leads` - Manage sales leads
- `/crm/contacts` - Manage contacts
- `/crm/deals` - Manage deals
- `/crm/accounts` - Manage accounts
- `/crm/activities` - Manage activities

### HRMS Modules
- `/hrms/employees` - Manage employees
- `/hrms/departments` - Manage departments
- `/hrms/attendance` - Track attendance
- `/hrms/leave-requests` - Manage leave requests
- `/hrms/payroll` - Payroll management

### Admin
- `/companies` - Company management (Super Admin only)
- `/settings` - Application settings
- `/edit-logs` - View edit logs

## API Integration

The frontend communicates with the backend API through the `apiClient` in `lib/api-client.ts`. API functions are organized by module:

- `lib/api/auth.ts` - Authentication endpoints
- `lib/api/crm.ts` - CRM endpoints
- `lib/api/hrms.ts` - HRMS endpoints
- `lib/api/company.ts` - Company management endpoints

## State Management

Authentication state is managed using Zustand in `lib/store/auth-store.ts`. The store persists to localStorage and provides:

- User information
- Authentication token
- Helper methods (`isSuperAdmin()`, `isCompanyAdmin()`)

## Components

### DataTable
Reusable data table component with:
- Pagination
- Search functionality
- Row actions (Edit, Delete, View)
- Loading states

### Forms
Form components use React Hook Form with Zod validation:
- `components/crm/lead-form.tsx` - Lead creation/editing
- `components/company/company-form.tsx` - Company management

## Authentication Flow

1. User logs in via `/login`
2. Token is stored in localStorage and Zustand store
3. API client automatically adds token to requests
4. Protected routes check authentication status
5. On 401 error, user is redirected to login

## Role-Based Access

The sidebar and pages check user roles:
- **Super Admin** - Full access to all features including company management
- **Company Admin** - Can manage users within their company
- **Manager** - Access to CRM and HRMS modules
- **Employee** - Limited access to own data

## Development

### Adding New Pages

1. Create page in `app/[module]/[page]/page.tsx`
2. Use `MainLayout` component for authenticated pages
3. Create API functions in `lib/api/[module].ts`
4. Add route to sidebar navigation in `components/layout/sidebar.tsx`

### Adding New Components

1. Create component in `components/[category]/[component].tsx`
2. Use shadcn/ui components for UI elements
3. Follow TypeScript best practices

## Building for Production

```bash
npm run build
npm start
```

## Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API URL (default: `http://localhost:3015/api/v1`)

## License

MIT
