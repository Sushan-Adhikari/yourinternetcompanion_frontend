import { Check, MapPin, UserPlus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Avatar, PersonName } from '../components/Avatar';
import { Button } from '../components/Button';
import { CircleIcon } from '../components/CircleIcon';
import { EmptyState } from '../components/EmptyState';
import { ConnectButton, Match, MessageButton } from '../components/PersonActions';
import { PersonRow } from '../components/PersonRow';
import { Loading } from '../components/Skeleton';
import { Interests } from '../components/UserProfile';
import { address, go, useApp, useData, useRoute, useTry } from '../lib/app';
import { first, people } from '../lib/format';
import { api } from '../services/api';
import type { User } from '../types';

export const Discover = () => {
  const { arg } = useRoute(), tab = arg === 'circles' || arg === 'connections' ? arg : 'people', requests = useData(() => api.users.getRequests(), '', ['people']);
  return (
    <div className="page">
      <h1 className="mb-5 text-3xl font-extrabold tracking-tight">Discover</h1>
      <nav aria-label="Discover" className="mb-7 flex gap-2">{([['people', 'New people'], ['connections', 'Connections'], ['circles', 'Circles']] as const).map(([k, l]) => <a key={k} href={address('discover', k)} aria-current={tab === k ? 'page' : undefined} className={`chip ${tab === k ? 'on' : ''}`}>{l}{k === 'connections' && !!requests.data?.length && <span className="rounded-full bg-honey-400 px-1.5 text-xs font-bold text-honey-900">{requests.data.length}</span>}</a>)}</nav>
      {tab === 'people' ? <Deck /> : tab === 'circles' ? <Circles /> : <Connections requests={requests.data ?? []} reload={requests.reload} />}
    </div>
  );
};

/** One person at a time, best match first. Swipe, use the arrow keys, or press a button. */
const Deck = () => {
  const { refreshMe } = useApp(), attempt = useTry(), { data, error, loading, reload } = useData(() => api.users.getRecommended());
  const [gone, setGone] = useState<string[]>([]), [leaving, setLeaving] = useState<'left' | 'right' | null>(null), [met, setMet] = useState<User | null>(null), [drag, setDrag] = useState(0), from = useRef<number | null>(null);
  const left = (data ?? []).filter(u => !gone.includes(u.id)), user = left[0], after = left[1];
  const choose = async (dir: 'left' | 'right') => {
    if (!user || leaving) return;
    setLeaving(dir); setDrag(0);
    const r = await attempt(() => (dir === 'right' ? api.users.connect(user.id) : api.users.pass(user.id).then(() => 'passed')));
    setTimeout(() => { if (r !== undefined) { setGone(g => [...g, user.id]); setMet(dir === 'right' && r === 'friends' ? user : null); if (dir === 'right') void refreshMe(); } setLeaving(null); }, 220);
  };
  const latest = useRef(choose); latest.current = choose;
  useEffect(() => { const f = (e: KeyboardEvent) => { if (document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return; if (e.key === 'ArrowLeft') void latest.current('left'); if (e.key === 'ArrowRight') void latest.current('right'); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  if (loading || error) return <Loading error={error} retry={reload} rows={1} tall="h-96 max-w-md mx-auto" />;
  const shift = leaving ? (leaving === 'left' ? -420 : 420) : drag;
  return (
    <div className="mx-auto max-w-md">
      {met && <div role="status" className="mb-4 flex items-center gap-3 rounded-2xl bg-indigo-600 p-4 text-white"><Avatar person={met} size="sm" /><p className="flex-1 font-semibold">You and {first(met.name)} are connected.</p><Button size="sm" variant="light" onClick={() => go('messages', met.id)}>Say hello</Button></div>}
      {!user ? <EmptyState icon={<Check size={32} />} title="That is everybody for now" description="New people are added as they sign up. You can also look again at the ones you passed." action={<Button onClick={async () => { await attempt(() => api.users.resetPassed()); setGone([]); setMet(null); await reload(); }}>Look again</Button>} /> : <>
        <div className="relative">
          {after && <div aria-hidden="true" className="card absolute inset-x-4 -bottom-2 top-4 -z-0" />}
          <article key={user.id} aria-label={user.name} className={`card relative select-none overflow-hidden ${from.current === null ? 'transition-all duration-200' : ''}`} style={{ transform: `translateX(${shift}px) rotate(${shift / 40}deg)`, opacity: leaving ? 0 : 1, touchAction: 'pan-y' }}
            onPointerDown={e => { if ((e.target as HTMLElement).closest('a,button')) return; from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (from.current !== null) setDrag(e.clientX - from.current); }}
            onPointerUp={() => { const d = drag; from.current = null; if (Math.abs(d) > 110) void choose(d > 0 ? 'right' : 'left'); else setDrag(0); }} onPointerCancel={() => { from.current = null; setDrag(0); }}>
            <div className="flex flex-col items-center bg-indigo-50 px-6 pb-4 pt-5 text-center sm:pb-5 sm:pt-8 dark:bg-indigo-950"><Avatar person={user} size="xl" isOnline={user.isOnline} /><h2 className="mt-3 text-2xl font-extrabold"><a href={address('user', user.id)} className="hover:underline"><PersonName person={user} /></a></h2>{user.location && <p className="muted mt-0.5 flex items-center gap-1"><MapPin size={15} />{user.location}</p>}<Match user={user} className="mt-3" /></div>
            <div className="p-6">{user.bio && <p className="mb-4 line-clamp-4 [overflow-wrap:anywhere]">{user.bio}</p>}<Interests user={user} /><p className="muted mt-4 text-sm">{user.shared.length ? `You both like ${user.shared.slice(0, 3).join(', ').toLowerCase()}.` : 'Nothing in common by name, but people with your hobbies often like theirs.'}</p></div>
          </article>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3"><Button variant="outline" size="lg" icon={<X size={20} />} onClick={() => choose('left')}>Pass</Button><Button size="lg" icon={<UserPlus size={20} />} onClick={() => choose('right')}>{user.link === 'asks' ? 'Accept' : 'Connect'}</Button></div>
        <p className="muted mt-4 text-center text-sm">{user.matchScore}% means you two are more alike than {user.matchScore} of 100 random pairs in the survey we learned from.</p>
      </>}
    </div>
  );
};

const Connections = ({ requests, reload }: { requests: User[]; reload: () => void }) => {
  const friends = useData(() => api.users.getFriends(), '', ['people']), attempt = useTry();
  return (
    <div className="max-w-2xl space-y-8">
      {requests.length > 0 && <section><h2 className="mb-4 text-lg font-bold">Waiting for your answer</h2><div className="card space-y-5 p-5">{requests.map(u => <PersonRow key={u.id} user={u}><Button size="sm" variant="ghost" onClick={async () => { await attempt(() => api.users.disconnect(u.id)); reload(); }}>Decline</Button><ConnectButton user={u} onChange={() => { reload(); void friends.reload(); }} /></PersonRow>)}</div></section>}
      <section>{friends.loading || friends.error ? <Loading error={friends.error} retry={friends.reload} rows={2} tall="h-16" /> : friends.data!.length ? <><h2 className="mb-4 text-lg font-bold">{people(friends.data!.length, 'connection')}</h2><div className="card space-y-5 p-5">{friends.data!.map(u => <PersonRow key={u.id} user={u}><MessageButton id={u.id} /></PersonRow>)}</div></> : <EmptyState icon={<UserPlus size={30} />} title="No connections yet" description="Connect with somebody and they show up here." action={<Button onClick={() => go('discover')}>Meet new people</Button>} />}</section>
    </div>
  );
};

const Circles = () => {
  const { data, error, loading, reload, setData } = useData(() => api.circles.getAll()), attempt = useTry(), { refreshMe } = useApp();
  if (loading || error) return <Loading error={error} retry={reload} />;
  return <ul className="grid gap-4 md:grid-cols-2">{data!.map(c => <li key={c.name} className="card flex items-center gap-4 p-4"><CircleIcon name={c.name} /><a href={address('circle', c.name)} className="group min-w-0 flex-1"><span className="block font-bold text-slate-900 group-hover:underline dark:text-white">{c.name}</span><span className="muted block text-sm">{c.about}</span><span className="muted block text-sm">{people(c.members, 'member')}</span></a><Button size="sm" variant={c.joined ? 'outline' : 'primary'} onClick={async () => { const n = await attempt(() => api.circles.join(c.name)); if (n) { setData(data!.map(x => (x.name === n.name ? n : x))); void refreshMe(); } }}>{c.joined ? 'Leave' : 'Join'}</Button></li>)}</ul>;
};
