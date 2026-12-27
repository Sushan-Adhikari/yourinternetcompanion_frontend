import { stretch } from 'yourinternetcompanion-backend';
import type { Me } from '../types';
import { isLocal, request, setSession } from './client';

interface Begun { token: string; user: Me; recoveryCode?: string }
// The password is turned into a key here, so the server never sees it.
const checked = (password: string) => { if (password.length < 8) throw Object.assign(new Error('Use at least 8 characters.'), { field: 'password' }); return password; };

export const authService = {
  login: async (username: string, password: string, remember: boolean) => {
    const r = await request<Begun>('POST', '/auth/login', { username, key: await stretch(password, username) });
    setSession(r.token, remember); return r.user;
  },
  register: async (name: string, username: string, password: string, remember: boolean, human?: string) => {
    const r = await request<Begun>('POST', '/auth/register', { name, username, key: await stretch(checked(password), username), human });
    setSession(r.token, remember); return { user: r.user, recoveryCode: r.recoveryCode! };
  },
  resetPassword: async (username: string, code: string, password: string) => {
    const r = await request<Begun>('POST', '/auth/reset-password', { username, code, key: await stretch(checked(password), username) });
    setSession(r.token); return r.user;
  },
  changePassword: async (username: string, current: string, password: string) => {
    const r = await request<Begun>('POST', '/auth/change-password', { current: await stretch(current, username), key: await stretch(checked(password), username) });
    setSession(r.token);
  },
  newRecoveryCode: () => request<{ recoveryCode: string }>('POST', '/auth/recovery-code').then(r => r.recoveryCode),
  me: () => request<Me>('GET', '/auth/me'),
  /** In a browser-only copy another tab may share this session, so only this tab forgets it. */
  logout: async () => { if (!isLocal()) await request('POST', '/auth/logout').catch(() => {}); setSession(null); },
  deleteAccount: async () => { await request('DELETE', '/auth/account'); setSession(null); },
};
