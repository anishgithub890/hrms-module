# Frontend Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure Environment**
   Create `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3015/api/v1
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3015

## Default Credentials

After running `sample_data.sql` on the backend:

- **Super Admin:**
  - Email: `admin@hrmscrm.com`
  - Password: `admin123`

- **Company Admin (Acme Corp):**
  - Email: `admin@acme.com`
  - Password: `password123`

## Features Implemented

✅ Authentication (Login/Register)
✅ Dashboard with stats
✅ CRM - Leads management
✅ HRMS - Employees management
✅ Company Management (Super Admin)
✅ Sidebar navigation with role-based access
✅ Data tables with pagination and search
✅ Form components with validation

## Next Steps

To complete the frontend, you can:

1. **Add remaining CRM pages:**
   - Contacts (`/crm/contacts`)
   - Deals (`/crm/deals`)
   - Accounts (`/crm/accounts`)
   - Activities (`/crm/activities`)

2. **Add remaining HRMS pages:**
   - Departments (`/hrms/departments`)
   - Attendance (`/hrms/attendance`)
   - Leave Requests (`/hrms/leave-requests`)
   - Payroll (`/hrms/payroll`)

3. **Add other features:**
   - Kanban boards
   - Import/Export
   - Edit Logs viewer
   - Settings page

4. **Enhance existing pages:**
   - Add charts to dashboard
   - Improve forms with more fields
   - Add filters and advanced search
   - Add export functionality

## Component Patterns

All pages follow a similar pattern:

```tsx
'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
// ... other imports

export default function PageName() {
  // State management
  // API calls
  // Event handlers
  // Render
}
```

## API Integration

All API calls use the centralized API client:

```typescript
import { crmApi } from '@/lib/api/crm';

// Get data
const response = await crmApi.getLeads({ page: 1, limit: 10 });

// Create
await crmApi.createLead(data);

// Update
await crmApi.updateLead(id, data);

// Delete
await crmApi.deleteLead(id);
```

## Troubleshooting

### API Connection Issues
- Ensure backend is running on port 3015
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify CORS settings in backend

### Authentication Issues
- Clear localStorage: `localStorage.clear()`
- Check token in browser DevTools
- Verify backend auth endpoints

### Build Errors
- Delete `.next` folder and rebuild
- Clear node_modules and reinstall
- Check TypeScript errors

## Development Tips

1. **Use TypeScript** - All components are typed
2. **Follow Patterns** - Reuse existing components
3. **Error Handling** - Use toast notifications
4. **Loading States** - Show loading indicators
5. **Form Validation** - Use Zod schemas

