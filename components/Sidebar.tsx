import { LogOut, Moon, Search, Sun } from 'lucide-react';
import { address, type View } from '../lib/app';
import type { Me, Theme, User } from '../types';
import { Avatar } from './Avatar';
import { Logo, Wordmark } from './Logo';
import { NAV, type Counts } from './nav';

interface SidebarProps { view: View; me: Me; friends: User[]; counts: Counts; theme: Theme; toggleTheme: () => void; onSearch: () => void; onLogout: () => void }
export const Sidebar = ({ view, me, friends, counts, theme, toggleTheme, onSearch, onLogout }: SidebarProps) => {
  const online = friends.filter(f => f.isOnline);
  return (
    <aside className="sticky top-0 hidden h-dvh w-20 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex xl:w-64 dark:border-slate-800 dark:bg-slate-900">
      <a href={address('home')} aria-label="YourInternetCompanion, home" className="flex items-center justify-center gap-2.5 px-4 py-6 xl:justify-start"><Logo size={44} /><span className="hidden xl:block"><Wordmark /></span></a>
      <div className="px-3">
        <button type="button" onClick={onSearch} aria-label="Search" className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 text-slate-500 hover:border-slate-300 xl:justify-start dark:border-slate-700 dark:text-slate-400">
          <Search size={20} /><span className="hidden text-sm xl:block">Search</span><kbd className="ml-auto hidden font-sans text-xs xl:block">{/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
      </div>
      <nav aria-label="Main" className="mt-3 flex-1 overflow-y-auto px-3">
        <ul className="space-y-0.5">
          {NAV.filter(n => !n.admin || me.isAdmin).map(({ view: v, icon: Icon, label, count }) => {
            const on = v === view, n = count ? counts[count] : 0;
            return (
              <li key={v}><a href={address(v)} title={label} aria-current={on ? 'page' : undefined} className={`flex items-center justify-center gap-3.5 rounded-xl px-3 py-2.5 font-medium transition-colors xl:justify-start ${on ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
                <span className="relative"><Icon size={22} />{n > 0 && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-honey-400 xl:hidden" />}</span>
                <span className="hidden xl:block">{label}</span>
                {n > 0 && <span className="ml-auto hidden min-w-6 rounded-full bg-honey-400 px-1.5 py-0.5 text-center text-xs font-bold text-honey-900 xl:block">{n > 99 ? '99+' : n}<span className="sr-only"> new</span></span>}
              </a></li>
            );
          })}
        </ul>
        {online.length > 0 && (
          <div className="mt-6 hidden xl:block"><h2 className="px-3 text-sm font-semibold text-slate-500 dark:text-slate-400">Online now</h2>
            {online.slice(0, 6).map(f => <a key={f.id} href={address('messages', f.id)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"><Avatar person={f} size="sm" isOnline /><span className="truncate">{f.name}</span></a>)}
          </div>
        )}
      </nav>
      <div className="flex flex-col items-center gap-2 border-t border-slate-200 p-3 xl:flex-row dark:border-slate-800">
        <a href={address('profile')} className="flex min-w-0 flex-1 items-center gap-3"><Avatar person={me} /><span className="hidden min-w-0 xl:block"><span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{me.name}</span><span className="muted block text-xs">Level {me.level}</span></span></a>
        <button type="button" onClick={toggleTheme} aria-label={theme === 'light' ? 'Use dark colours' : 'Use light colours'} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">{theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}</button>
        <button type="button" onClick={onLogout} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><LogOut size={19} /></button>
      </div>
    </aside>
  );
};
