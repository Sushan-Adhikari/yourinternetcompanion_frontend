import type { Circle, User } from '../types';
import { request } from './client';

const at = (name: string) => `/circles/${encodeURIComponent(name)}`;
export const circleService = {
  getAll: () => request<Circle[]>('GET', '/circles'),
  get: (name: string) => request<Circle>('GET', at(name)),
  getMembers: (name: string) => request<User[]>('GET', `${at(name)}/members`),
  join: (name: string) => request<Circle>('POST', `${at(name)}/join`),
};
