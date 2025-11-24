# Authentication Setup Guide

## Overview

The frontend now uses a secure authentication system with:
- **Cookies** for storing tokens (token & refreshToken)
- **localStorage** for storing user data
- **Middleware** for route protection
- **Automatic token refresh** on API calls

## How It Works

### 1. Token Storage (Cookies)
- `auth_token` - Access token (7 days expiry)
- `auth_refresh_token` - Refresh token (30 days expiry)
- Cookies are httpOnly-safe and secure in production

### 2. User Data Storage (localStorage)
- `user_data` - Complete user object from API response
- Persists across page refreshes
- Cleared on logout

### 3. Authentication Flow

#### Login Process:
1. User submits login form
2. API returns `{ user, token, refreshToken }`
3. Tokens stored in cookies via `cookieUtils`
4. User data stored in localStorage via `storageUtils`
5. Zustand store updated with auth state
6. User redirected to dashboard (or original destination)

#### Logout Process:
1. API logout call (optional)
2. Cookies cleared (`cookieUtils.clearAuth()`)
3. localStorage cleared (`storageUtils.clear()`)
4. Zustand store reset
5. Redirect to login

#### Token Refresh:
1. API call fails with 401
2. Interceptor checks for refresh token
3. Calls `/auth/refresh` endpoint
4. Updates cookies with new tokens
5. Retries original request

### 4. Route Protection

#### Middleware (`middleware.ts`)
- Runs on every request
- Checks for `auth_token` cookie
- **Public routes**: `/login`, `/register`
- **Protected routes**: Everything else
- Redirects:
  - Authenticated user → Auth pages → Dashboard
  - Unauthenticated user → Protected pages → Login

#### Client-Side Checks
- `MainLayout` checks auth on mount
- `useAuth` hook initializes auth state
- Login/Register pages redirect if already authenticated

## Files Structure

```
frontend/
├── middleware.ts                    # Next.js middleware for route protection
├── lib/
│   ├── utils/
│   │   ├── cookies.ts              # Cookie utilities (token storage)
│   │   ├── storage.ts               # localStorage utilities (user data)
│   │   └── auth-provider.tsx       # Auth initialization provider
│   ├── store/
│   │   └── auth-store.ts           # Zustand store (removed persist)
│   └── api-client.ts               # Axios client with token refresh
├── hooks/
│   └── use-auth.ts                 # Auth hook for components
└── app/
    ├── login/page.tsx              # Login page (checks auth)
    └── register/page.tsx          # Register page (checks auth)
```

## Usage

### In Components

```tsx
import { useAuth } from '@/hooks/use-auth';

function MyComponent() {
  const { isAuthenticated, user, isLoading } = useAuth();
  
  if (isLoading) return <Loading />;
  if (!isAuthenticated) return <LoginPrompt />;
  
  return <div>Welcome {user?.firstName}</div>;
}
```

### In Pages

```tsx
import { MainLayout } from '@/components/layout/main-layout';

export default function MyPage() {
  // MainLayout handles auth check automatically
  return (
    <MainLayout>
      <div>Protected content</div>
    </MainLayout>
  );
}
```

### Manual Auth Check

```tsx
import { useAuthStore } from '@/lib/store/auth-store';

function MyComponent() {
  const { checkAuth, isAuthenticated, user } = useAuthStore();
  
  useEffect(() => {
    checkAuth(); // Manually check auth
  }, []);
}
```

## Security Features

1. **HttpOnly Cookies** (in production)
   - Tokens not accessible via JavaScript
   - Prevents XSS attacks

2. **Secure Cookies** (in production)
   - Only sent over HTTPS
   - Prevents man-in-the-middle attacks

3. **SameSite Strict**
   - Prevents CSRF attacks
   - Cookies only sent to same site

4. **Automatic Token Refresh**
   - Seamless user experience
   - No manual re-login needed

5. **Route Protection**
   - Server-side (middleware) + Client-side checks
   - Double layer of security

## Testing

### Check if tokens are stored:
```javascript
// In browser console
document.cookie // Should show auth_token
localStorage.getItem('user_data') // Should show user object
```

### Manual logout:
```javascript
// In browser console
import { useAuthStore } from '@/lib/store/auth-store';
const { logout } = useAuthStore.getState();
logout();
```

## Troubleshooting

### Issue: User not staying logged in
- Check if cookies are being set: `document.cookie`
- Check browser console for errors
- Verify `NEXT_PUBLIC_API_URL` is correct

### Issue: Infinite redirect loop
- Clear cookies and localStorage
- Check middleware matcher configuration
- Verify public routes are correct

### Issue: Token refresh not working
- Check if refresh token is in cookies
- Verify `/auth/refresh` endpoint exists
- Check network tab for API calls

## Environment Variables

No additional env vars needed. Cookies work automatically with:
- Development: `localhost` (cookies work)
- Production: Your domain (set secure flag automatically)

## Migration Notes

If upgrading from localStorage-only auth:

1. Old tokens in localStorage will be ignored
2. Users need to login again
3. Cookies will be set on next login
4. User data remains in localStorage (compatible)

