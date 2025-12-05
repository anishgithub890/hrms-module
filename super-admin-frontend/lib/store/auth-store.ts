import { create } from 'zustand';
import { User } from '../types';
import { cookieUtils } from '../utils/cookies';
import { storageUtils } from '../utils/storage';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  setAuth: (user: User, token: string, refreshToken?: string, rememberMe?: boolean) => void;
  logout: () => void;
  checkAuth: () => void;
  isSuperAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const initializeAuth = () => {
    if (typeof window === 'undefined') {
      return { user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false };
    }

    const token = cookieUtils.getToken();
    const refreshToken = cookieUtils.getRefreshToken();
    const user = storageUtils.getUser();

    if (token && user) {
      return { user, token, refreshToken: refreshToken || null, isAuthenticated: true, isLoading: false };
    }

    return { user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false };
  };

  return {
    ...initializeAuth(),
    isLoading: false,

    setUser: (user) => {
      storageUtils.setUser(user);
      set({ user });
    },

    setToken: (token) => {
      cookieUtils.setToken(token);
      set({ token });
    },

    setRefreshToken: (refreshToken) => {
      cookieUtils.setRefreshToken(refreshToken);
      set({ refreshToken });
    },

    setAuth: (user, token, refreshToken, rememberMe = false) => {
      cookieUtils.setToken(token, rememberMe);
      if (refreshToken) {
        cookieUtils.setRefreshToken(refreshToken, rememberMe);
      }
      storageUtils.setUser(user);
      set({ user, token, refreshToken: refreshToken || null, isAuthenticated: true, isLoading: false });
    },

    logout: () => {
      cookieUtils.clearAuth();
      storageUtils.clear();
      set({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false });
    },

    checkAuth: () => {
      if (typeof window === 'undefined') return;
      const token = cookieUtils.getToken();
      const user = storageUtils.getUser();
      const currentState = get();
      if (token && user) {
        if (currentState.isAuthenticated && currentState.user?.id === user.id) {
          return;
        }
        set({ user, token, isAuthenticated: true, isLoading: false });
      } else {
        if (!currentState.isAuthenticated && !currentState.user) {
          return;
        }
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      }
    },

    isSuperAdmin: () => {
      const user = get().user;
      return user?.isSuperAdmin || false;
    },
  };
});

