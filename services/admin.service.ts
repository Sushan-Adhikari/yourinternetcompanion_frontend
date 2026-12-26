import type { Overview, PlatformSettings, Report, Status } from '../types';
import { request } from './client';

export const adminService = {
  status: () => request<Status>('GET', '/status'),
  overview: () => request<Overview>('GET', '/admin/overview'),
  change: (s: Partial<PlatformSettings>) => request<PlatformSettings>('PATCH', '/admin/settings', s),
  manageUser: (id: string, action: 'warn' | 'suspend' | 'delete') => request('POST', `/admin/users/${id}/${action}`),
  verify: (id: string, approve: boolean) => request('POST', `/admin/verifications/${id}`, { approve }),
  report: (kind: 'post' | 'user', target: string, reason: string, more: string) => request('POST', '/reports', { kind, target, reason, more }),
  closeReport: (id: string, action: 'resolve' | 'dismiss' | 'remove') => request<Report>('PUT', `/admin/reports/${id}/${action}`),
};
