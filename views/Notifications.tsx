import { Bell, CalendarDays, Coins, Heart, MessageSquare, UserPlus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Skeleton';
import { goTo, useApp, useData, useLive } from '../lib/app';
import { ago } from '../lib/format';
import { api } from '../services/api';

const ICONS = { like: Heart, comment: MessageSquare, connect: UserPlus, gift: Coins, event: CalendarDays, system: Bell };
export const Notifications = () => {
  const { data, error, reload } = useData(() => api.notifications.getAll()), { refreshCounts } = useApp(), seen = useRef(new Set<string>());
  useLive(e => { if (e.type === 'note') void reload(); });
  useEffect(() => { // opening this page is reading them; what was new stays marked until the page is left
    const fresh = data?.filter(n => !n.read) ?? [];
    if (!fresh.length) return;
    for (const n of fresh) seen.current.add(n.id);
    void api.notifications.markAllRead().then(refreshCounts, () => {});
  }, [data, refreshCounts]);
  return (
    <div className="page max-w-3xl">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Notifications</h1>
      {!data ? <Loading error={error} retry={reload} tall="h-16" /> : !data.length ? <EmptyState icon={<Bell size={30} />} title="Nothing new" description="Likes, comments, requests and event news show up here." /> : (
        <ul className="card divide-y divide-slate-200 overflow-hidden dark:divide-slate-800">{data.map(n => { const Icon = ICONS[n.type], fresh = !n.read || seen.current.has(n.id), body = <><span className="relative">{n.from ? <Avatar person={n.from} /> : <span className="hex flex h-11 w-11 items-center justify-center bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"><Icon size={20} /></span>}{n.from && <span className="absolute -bottom-1 -right-1 rounded-full bg-indigo-600 p-1 text-white"><Icon size={11} /></span>}</span><span className="min-w-0 flex-1"><span className="block">{n.from && <strong className="text-slate-900 dark:text-white">{n.from.name} </strong>}{n.text}</span><span className="muted text-sm">{ago(n.at)}</span></span>{fresh && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-honey-400"><span className="sr-only">New</span></span>}</>, look = `flex w-full items-center gap-4 p-4 text-left ${!fresh ? '' : 'bg-indigo-50/70 dark:bg-indigo-950/50'}`; return <li key={n.id}>{n.link ? <button type="button" onClick={() => goTo(n.link!)} className={`${look} hover:bg-slate-100 dark:hover:bg-slate-800`}>{body}</button> : <div className={look}>{body}</div>}</li>; })}</ul>)}
    </div>
  );
};
