import type { Author, Interest, Language, Me, Settings, Stats, Suggestion, User } from '../types';
import { request } from './client';

export interface ProfileChanges { name?: string; location?: string; bio?: string; avatar?: string; interests?: Interest[]; language?: Language; settings?: Partial<Settings> }
export const userService = {
  getById: (id: string) => request<User>('GET', `/users/${id}`),
  getRecommended: () => request<User[]>('GET', '/users/recommended'),
  getDailyMatch: () => request<{ user: User | null }>('GET', '/users/daily').then(r => r.user),
  getSuggestions: () => request<Suggestion[]>('GET', '/users/me/suggestions'),
  getFriends: () => request<User[]>('GET', '/users/friends'),
  getRequests: () => request<User[]>('GET', '/users/requests'),
  updateProfile: (changes: ProfileChanges) => request<Me>('PATCH', '/users/me', changes),
  connect: (id: string) => request<{ link: 'asked' | 'friends' }>('POST', `/users/${id}/connect`).then(r => r.link),
  disconnect: (id: string) => request('DELETE', `/users/${id}/connect`),
  pass: (id: string) => request('POST', `/users/${id}/pass`),
  resetPassed: () => request('POST', '/users/me/passed/reset'),
  gift: (id: string, amount: number) => request<Me>('POST', `/users/${id}/gift`, { amount }),
  requestVerification: (note: string) => request('POST', '/users/verify', { note }),
  getStats: (id: string) => request<Stats>('GET', `/users/${id}/stats`),
  getMedia: (id: string) => request<{ post: string; image: string }[]>('GET', `/users/${id}/media`),
  getBlocked: () => request<Author[]>('GET', '/users/blocked'),
  block: (id: string) => request('POST', `/users/${id}/block`),
  unblock: (id: string) => request('DELETE', `/users/blocked/${id}`),
  collectCoins: () => request<Me>('POST', '/coins/daily'),
};
