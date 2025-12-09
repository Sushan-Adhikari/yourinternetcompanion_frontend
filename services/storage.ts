
import { User, Theme } from '../types';
import { CURRENT_USER } from '../constants';

const KEYS = {
  USER: 'yic_user_data',
  THEME: 'yic_theme',
  COOKIE_CONSENT: 'yic_cookie_consent',
  POSTS_CACHE: 'yic_posts_cache',
};

export const storageService = {
  // User Data
  getUser: (): User => {
    try {
      const stored = localStorage.getItem(KEYS.USER);
      return stored ? JSON.parse(stored) : CURRENT_USER;
    } catch (e) {
      return CURRENT_USER;
    }
  },

  saveUser: (user: User) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },

  clearUser: () => {
    localStorage.removeItem(KEYS.USER);
  },

  // Theme
  getTheme: (): Theme => {
    const stored = localStorage.getItem(KEYS.THEME);
    return (stored as Theme) || 'light';
  },

  saveTheme: (theme: Theme) => {
    localStorage.setItem(KEYS.THEME, theme);
  },

  // Cookie Consent
  getCookieConsent: (): boolean => {
    return localStorage.getItem(KEYS.COOKIE_CONSENT) === 'true';
  },

  saveCookieConsent: (consent: boolean) => {
    localStorage.setItem(KEYS.COOKIE_CONSENT, String(consent));
  },

  // Generic Caching
  getCache: <T>(key: string): T | null => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  setCache: <T>(key: string, data: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn('Storage quota exceeded', e);
    }
  }
};
