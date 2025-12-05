import Cookies from 'js-cookie';

const TOKEN_KEY = 'super_admin_auth_token';
const REFRESH_TOKEN_KEY = 'super_admin_auth_refresh_token';

export const cookieUtils = {
  setToken: (token: string, rememberMe: boolean = false) => {
    Cookies.set(TOKEN_KEY, token, {
      expires: rememberMe ? 30 : 7,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
  },

  getToken: (): string | undefined => {
    return Cookies.get(TOKEN_KEY);
  },

  setRefreshToken: (refreshToken: string, rememberMe: boolean = false) => {
    Cookies.set(REFRESH_TOKEN_KEY, refreshToken, {
      expires: rememberMe ? 90 : 30,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
  },

  getRefreshToken: (): string | undefined => {
    return Cookies.get(REFRESH_TOKEN_KEY);
  },

  removeToken: () => {
    Cookies.remove(TOKEN_KEY);
  },

  removeRefreshToken: () => {
    Cookies.remove(REFRESH_TOKEN_KEY);
  },

  clearAuth: () => {
    Cookies.remove(TOKEN_KEY);
    Cookies.remove(REFRESH_TOKEN_KEY);
  },
};

