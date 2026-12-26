import { Bell, Search, Settings, ShieldCheck } from 'lucide-react';
import { address } from '../lib/app';
import type { Me } from '../types';
import { Logo } from './Logo';
import type { Counts } from './nav';

const ITEM = 'relative rounded-lg p-2.5 text-slate-600 dark:text-slate-300';
export const MobileHeader = ({ me, counts, onSearch }: { me: Me; counts: Counts; onSearch: () => void }) => (
  <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-3 py-1.5 lg:hidden dark:border-slate-800 dark:bg-slate-900">
    <a href={address('home')} aria-label="YourInternetCompanion, home" className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white"><Logo size={34} />Companion</a>
    <div className="flex">
      <button type="button" onClick={onSearch} aria-label="Search" className={ITEM}><Search size={21} /></button>
      {me.isAdmin && <a href={address('admin')} aria-label="Admin portal" className={ITEM}><ShieldCheck size={21} /></a>}
      <a href={address('notifications')} aria-label={counts.notes ? `Notifications, ${counts.notes} new` : 'Notifications'} className={ITEM}><Bell size={21} />{counts.notes > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-honey-400 dark:border-slate-900" />}</a>
      <a href={address('settings')} aria-label="Settings" className={ITEM}><Settings size={21} /></a>
    </div>
  </header>
);
