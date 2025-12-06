import { create } from 'zustand';
import { User } from '../types';
import { cookieUtils } from '../utils/cookies';
import { storageUtils } from '../utils/storage';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, token: string, refreshToken?: string, rememberMe?: boolean) => void;
  logout: () => void;
  checkAuth: () => void;
  isSuperAdmin: () => boolean;
  isCompanyAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Initialize auth state from cookies and localStorage
  const initializeAuth = () => {
    if (typeof window === 'undefined') {
      return { user: null, isAuthenticated: false, isLoading: false };
    }

    const token = cookieUtils.getToken();
    const user = storageUtils.getUser();

    if (token && user) {
      return { user, isAuthenticated: true, isLoading: false };
    }

    return { user: null, isAuthenticated: false, isLoading: false };
  };

  return {
    ...initializeAuth(),
    isLoading: false,

    setAuth: (user, token, refreshToken, rememberMe = false) => {
      // Store tokens in cookies with remember me option
      cookieUtils.setToken(token, rememberMe);
      if (refreshToken) {
        cookieUtils.setRefreshToken(refreshToken, rememberMe);
      }

      // Store user data in localStorage
      storageUtils.setUser(user);

      // Clear license expiry message on successful login (license might have been renewed)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('license_expiry_message');
        localStorage.removeItem('license_expiry_type');
      }

      set({ user, isAuthenticated: true, isLoading: false });
    },

    logout: () => {
      // Clear cookies
      cookieUtils.clearAuth();

      // Clear localStorage
      storageUtils.clear();

      set({ user: null, isAuthenticated: false, isLoading: false });
    },

    checkAuth: () => {
      if (typeof window === 'undefined') return;

      const token = cookieUtils.getToken();
      const user = storageUtils.getUser();
      const currentState = get();

      // Only update state if it actually changed
      if (token && user) {
        // Check if state is already correct to avoid unnecessary updates
        if (currentState.isAuthenticated && currentState.user?.id === user.id) {
          return; // State is already correct, no need to update
        }
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        // Check if state is already correct to avoid unnecessary updates
        if (!currentState.isAuthenticated && !currentState.user) {
          return; // State is already correct, no need to update
        }
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    },

    isSuperAdmin: () => {
      const user = get().user;
      return user?.isSuperAdmin || false;
    },

    isCompanyAdmin: () => {
      const user = get().user;
      return user?.isCompanyAdmin || false;
    },
  };
});

