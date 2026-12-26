import { CalendarDays, Search } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { address } from '../lib/app';
import { when } from '../lib/format';
import { api } from '../services/api';
import type { SearchResults } from '../types';
import { Avatar, PersonName } from './Avatar';
import { CircleIcon } from './CircleIcon';
import { Modal } from './Modal';

export const SearchPalette = ({ onClose }: { onClose: () => void }) => {
  const [query, setQuery] = useState(''), [found, setFound] = useState<{ q: string; r: SearchResults } | null>(null), [error, setError] = useState(''), q = query.trim();
  useEffect(() => {
    if (!q) return;
    let open = true;
    const t = setTimeout(() => api.search.query(q).then(r => { if (open) { setFound({ q, r }); setError(''); } }, e => { if (open) setError(e.message); }), 200);
    return () => { open = false; clearTimeout(t); };
  }, [q]);
  const r = q && found?.q === q ? found.r : null;
  const Row = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} onClick={onClose} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-100 focus:bg-slate-100 dark:hover:bg-slate-800 dark:focus:bg-slate-800">{children}</a>;
  return (
    <Modal isOpen onClose={onClose} title="Search">
      <div className="relative mb-4"><Search size={20} className="absolute left-3.5 top-3 text-slate-400" /><input autoFocus aria-label="Search people, hobbies, circles and events" placeholder="A name, a hobby, a circle…" className="field pl-11" value={query} onChange={e => setQuery(e.target.value)} /></div>
      <div className="min-h-52" aria-live="polite">
        {error && <p className="text-red-600 dark:text-red-400">{error}</p>}
        {!q && <p className="muted">Try “pets”, “photo” or somebody’s name.</p>}
        {r && !r.users.length && !r.events.length && !r.circles.length && <p className="muted">Nothing found for “{q}”.</p>}
        {r && r.circles.length > 0 && <section className="mb-4"><h3 className="mb-1 text-sm font-semibold">Circles</h3>{r.circles.map(c => <Row key={c} href={address('circle', c)}><CircleIcon name={c} size="sm" />{c}</Row>)}</section>}
        {r && r.users.length > 0 && <section className="mb-4"><h3 className="mb-1 text-sm font-semibold">People</h3>{r.users.map(u => <Row key={u.id} href={address('user', u.id)}><Avatar person={u} size="sm" isOnline={u.isOnline} /><span className="min-w-0"><PersonName person={u} className="font-medium" /><span className="muted block truncate text-xs">{u.interests.map(i => i.name).join(', ')}</span></span></Row>)}</section>}
        {r && r.events.length > 0 && <section><h3 className="mb-1 text-sm font-semibold">Events</h3>{r.events.map(e => <Row key={e.id} href={address('events', e.id)}><CalendarDays size={22} className="mx-1.5 text-honey-500" /><span><span className="block font-medium">{e.title}</span><span className="muted text-xs">{when(e.start)}</span></span></Row>)}</section>}
      </div>
    </Modal>
  );
};
