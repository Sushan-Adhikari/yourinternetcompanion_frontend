import type { Event } from '../types';
import { request } from './client';

export interface NewEvent { title: string; start: number; location: string; category: string; description: string; image?: string }
export const eventService = {
  getAll: () => request<Event[]>('GET', '/events'),
  join: (id: string) => request<Event>('POST', `/events/${id}/join`),
  create: (e: NewEvent) => request<Event>('POST', '/events', e),
  cancel: (id: string) => request('DELETE', `/events/${id}`),
};
