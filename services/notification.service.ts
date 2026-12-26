import type { Note } from '../types';
import { request } from './client';

export const notificationService = {
  getAll: () => request<Note[]>('GET', '/notifications'),
  markAllRead: () => request('PUT', '/notifications/read-all'),
};
