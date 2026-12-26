import { address, type View } from '../lib/app';
import { NAV, type Counts } from './nav';

export const BottomNav = ({ view, counts }: { view: View; counts: Counts }) => (
  <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden dark:border-slate-800 dark:bg-slate-900">
    <ul className="flex justify-around">
      {NAV.filter(n => n.short).map(({ view: v, icon: Icon, short, count }) => (
        <li key={v} className="flex-1"><a href={address(v)} aria-current={v === view ? 'page' : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold ${v === view ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'}`}>
          <span className="relative"><Icon size={23} />{count && counts[count] > 0 && <span className="absolute -right-1.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-honey-400 dark:border-slate-900" />}</span>{short}
        </a></li>
      ))}
    </ul>
  </nav>
);
