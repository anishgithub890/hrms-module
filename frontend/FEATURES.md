# New Features Implemented

## 1. Password Field with Show/Hide Toggle

### Component: `components/ui/password-input.tsx`
- Reusable password input component
- Eye icon to toggle password visibility
- Accessible with proper ARIA labels
- Used in Login and Register pages

### Usage:
```tsx
import { PasswordInput } from '@/components/ui/password-input';

<PasswordInput
  id="password"
  placeholder="Enter password"
  {...register('password')}
/>
```

## 2. Remember Me Functionality

### Implementation:
- Added "Remember Me" checkbox to login form
- Cookie expiration extended based on remember me:
  - **With Remember Me**: 30 days (token), 90 days (refresh token)
  - **Without Remember Me**: 7 days (token), 30 days (refresh token)
- User stays logged in longer when remember me is checked

### Files Updated:
- `app/login/page.tsx` - Added checkbox and form handling
- `lib/utils/cookies.ts` - Updated to accept rememberMe parameter
- `lib/store/auth-store.ts` - Updated setAuth to handle rememberMe

## 3. Employee CRUD Operations (Company Admin)

### Full Employee Management:
- **Create** - Add new employees with complete form
- **Read** - View all employees in data table
- **Update** - Edit existing employee information
- **Delete** - Remove employees (with confirmation)

### Access Control:
- Only **Company Admin** and **Super Admin** can manage employees
- Regular users can only view employees
- Permission checks on all CRUD operations

### Employee Form Fields:
- Employee ID (required)
- Personal Info: First Name, Last Name, Email, Phone, Date of Birth
- Employment: Hire Date, Employment Type, Status, Salary
- Department: Department selection dropdown
- Address: Full address fields (Address, City, State, Country, Zip Code)

### Files Created/Updated:
- `components/hrms/employee-form.tsx` - Complete employee form with validation
- `app/hrms/employees/page.tsx` - Full CRUD page with permissions
- `hooks/use-auth.ts` - Added isCompanyAdmin and isSuperAdmin methods

### Features:
- Form validation with Zod
- Department dropdown (fetched from API)
- Employment type selection (Full-time, Part-time, Contract, Intern)
- Status selection (Active, Inactive, Terminated)
- Date pickers for hire date and date of birth
- Salary field with decimal support
- Permission-based UI (buttons only show for admins)

## Usage Examples

### Password Input:
```tsx
<PasswordInput
  id="password"
  placeholder="Enter password"
  showToggle={true} // Default: true
  {...register('password')}
/>
```

### Remember Me:
```tsx
// In login form
<Checkbox
  id="rememberMe"
  {...register('rememberMe')}
  onCheckedChange={(checked) => setValue('rememberMe', checked as boolean)}
/>
<Label htmlFor="rememberMe">Remember me</Label>

// When setting auth
setAuth(user, token, refreshToken, rememberMe);
```

### Employee Management:
```tsx
// Check permissions
const { isCompanyAdmin, isSuperAdmin } = useAuth();
const canManage = isCompanyAdmin() || isSuperAdmin();

// Show create button only for admins
{canManage && (
  <Button onClick={handleCreate}>Add Employee</Button>
)}
```

## Security Features

1. **Password Visibility Toggle**
   - Secure by default (hidden)
   - User can toggle visibility when needed
   - No password stored in plain text

2. **Remember Me**
   - Extended cookie expiration
   - Secure cookie flags in production
   - Automatic cleanup on logout

3. **Employee CRUD Permissions**
   - Server-side permission checks (via API)
   - Client-side UI restrictions
   - Role-based access control
   - Toast notifications for unauthorized actions

## Testing

### Password Field:
1. Go to login/register page
2. Type password - should be hidden
3. Click eye icon - password should be visible
4. Click again - password should be hidden

### Remember Me:
1. Login with "Remember Me" checked
2. Check cookies - should have 30-day expiration
3. Login without "Remember Me"
4. Check cookies - should have 7-day expiration

### Employee CRUD:
1. Login as Company Admin
2. Go to `/hrms/employees`
3. Should see "Add Employee" button
4. Create, edit, delete employees
5. Login as regular user
6. Should NOT see "Add Employee" button
7. Should NOT be able to edit/delete

