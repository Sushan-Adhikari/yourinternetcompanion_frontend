import type { ReactNode } from 'react';
import { address } from '../lib/app';
import type { User } from '../types';
import { Avatar, PersonName } from './Avatar';

export const PersonRow = ({ user, children, note }: { user: User; children?: ReactNode; note?: string }) => (
  <div className="flex items-center gap-3">
    <a href={address('user', user.id)} className="flex min-w-0 flex-1 items-center gap-3"><Avatar person={user} isOnline={user.isOnline} /><span className="min-w-0"><PersonName person={user} className="flex max-w-full font-semibold text-slate-900 dark:text-white" /><span className="muted block truncate text-sm">{note ?? (user.shared.length ? `You both like ${user.shared.slice(0, 2).join(' and ').toLowerCase()}` : user.location)}</span></span></a>
    {children}
  </div>
);
