import { Bookmark, Coins, PenSquare } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Footprint, WeekBars } from '../components/Charts';
import { CircleIcon } from '../components/CircleIcon';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { ConnectButton, MessageButton } from '../components/PersonActions';
import { PersonRow } from '../components/PersonRow';
import { PostList } from '../components/PostCard';
import { PostComposer } from '../components/PostComposer';
import { Loading } from '../components/Skeleton';
import { StoryRail } from '../components/StoryRail';
import { address, go, useApp, useData, useLive } from '../lib/app';
import { first, greeting, people, when } from '../lib/format';
import { wordsFor } from '../lib/words';
import { api } from '../services/api';
import type { Post } from '../types';

export const Dashboard = () => {
  const { me, openCoins, toast } = useApp(), t = wordsFor(me.language);
  const [only, setOnly] = useState<'all' | 'saved'>('all'), [sort, setSort] = useState<'recent' | 'popular'>('recent');
  const [feed, setFeed] = useState<{ posts: Post[]; more: boolean; page: number } | null>(null), [error, setError] = useState(''), [loadingMore, setLoadingMore] = useState(false), [fresh, setFresh] = useState(false);
  const [composing, setComposing] = useState(false), [insights, setInsights] = useState(false);
  const daily = useData(() => api.users.getDailyMatch(), '', []), stats = useData(() => api.users.getStats(me.id), me.points), events = useData(() => api.events.getAll(), '', ['events']), suggested = useData(() => api.users.getRecommended()), ideas = useData(() => api.users.getSuggestions(), me.interests.length);
  const turn = useRef(0);
  const load = async (page = 0) => {
    const n = ++turn.current;
    try { const r = await api.posts.getFeed(page, sort, only); if (n !== turn.current) return; setFeed(f => ({ posts: page && f ? [...f.posts, ...r.posts.filter(p => !f.posts.some(x => x.id === p.id))] : r.posts, more: r.more, page })); setError(''); if (!page) setFresh(false); }
    catch (e) { if (n === turn.current) { if (page) toast((e as Error).message, 'error'); else setError((e as Error).message); } }
  };
  useEffect(() => { setFeed(null); void load(); return () => { turn.current++; }; }, [sort, only]);
  useLive(e => { // offer new posts instead of moving what is being read
    if (e.type === 'changed' && e.what === 'feed' && feed && only === 'all') void api.posts.getFeed(0, 'recent', 'all').then(r => { const known = new Map(feed.posts.map(p => [p.id, p])), now = new Map(r.posts.map(p => [p.id, p])); if (sort === 'recent' && r.posts.some(p => !known.has(p.id) && p.author.id !== me.id)) setFresh(true); setFeed(f => f && { ...f, posts: f.posts.map(p => now.get(p.id) ?? p) }); }, () => {});
  });
  const top = stats.data?.interests.slice(0, 2).map(i => i.name) ?? [], match = daily.data, next = events.data?.slice(0, 3) ?? [], others = (suggested.data ?? []).filter(u => u.id !== match?.id).slice(0, 4);

  return (
    <div className="page">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold tracking-tight">{t[greeting()]}, {first(me.name)}</h1><p className="muted mt-1">{t.subtitle}</p></div>
        <button type="button" onClick={openCoins} className="relative flex items-center gap-2 rounded-xl bg-honey-100 px-4 py-2 font-bold text-honey-700 hover:bg-honey-200 dark:bg-honey-900 dark:text-honey-200" aria-label={`${me.coins} coins${me.coinsToday ? ', 20 more to collect' : ''}`}><Coins size={19} />{me.coins}{me.coinsToday && <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-slate-50 bg-indigo-600 dark:border-slate-950" />}</button>
      </header>
      <StoryRail />
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <section className="card flex flex-col gap-6 p-6 sm:flex-row lg:col-span-2">
          <div className="flex-1"><h2 className="text-lg font-bold">What you like</h2><p className="mb-4 mt-1">{top.length > 1 ? `Mostly ${top[0].toLowerCase()} and ${top[1].toLowerCase()}.` : 'Your hobbies by kind.'}{ideas.data?.[0] && ` You might also enjoy ${ideas.data[0].interest.name.toLowerCase()}${ideas.data[0].because ? `, as many who like ${ideas.data[0].because.toLowerCase()} do` : ''}.`}</p><Button size="sm" variant="outline" onClick={() => setInsights(true)}>See your week</Button></div>
          <div className="sm:w-64">{stats.data && <Footprint interests={stats.data.interests} />}</div>
        </section>
        <section className="rounded-2xl bg-indigo-600 p-6 text-white dark:bg-indigo-700">
          <h2 className="text-lg font-bold text-white">Match of the day</h2>
          {match ? <><div className="my-4 flex items-center gap-4"><a href={address('user', match.id)} aria-label={match.name}><Avatar person={match} size="lg" /></a><p className="min-w-0"><a href={address('user', match.id)} className="block truncate font-bold hover:underline">{match.name}</a><span className="text-sm text-indigo-100">{match.matchScore}% match{match.shared.length > 0 && ` through ${match.shared.slice(0, 2).join(' and ').toLowerCase()}`}</span></p></div>
            {match.link === 'friends' ? <MessageButton id={match.id} className="w-full !border-indigo-300 !text-white hover:!bg-indigo-700" /> : <ConnectButton user={match} onChange={() => void daily.reload()} className="w-full !bg-white !text-indigo-700 hover:!bg-indigo-50" />}</>
            : daily.loading ? <p className="mt-3 text-indigo-100">Looking…</p> : <p className="mt-3 text-indigo-100">You have met everybody who is here. New people show up in this place.</p>}
        </section>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <section className="space-y-5 lg:col-span-2" aria-label={t.pulse}>
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{t.pulse}</h2>
            <div className="flex gap-2">{(['recent', 'popular'] as const).map(s => <button key={s} type="button" aria-pressed={only === 'all' && sort === s} onClick={() => { setOnly('all'); setSort(s); }} className={`chip ${only === 'all' && sort === s ? 'on' : ''}`}>{t[s]}</button>)}<button type="button" aria-pressed={only === 'saved'} aria-label="Saved posts" title="Saved posts" onClick={() => setOnly('saved')} className={`chip ${only === 'saved' ? 'on' : ''}`}><Bookmark size={16} /></button></div></div>
          {only === 'all' && <button type="button" onClick={() => setComposing(true)} className="card flex w-full items-center gap-3 p-4 text-left hover:border-indigo-300 dark:hover:border-indigo-700"><Avatar person={me} /><span className="muted flex-1">{t.create}</span><PenSquare size={20} className="text-indigo-500" /></button>}
          {fresh && <div className="text-center"><button type="button" className="chip on" onClick={() => void load()}>Show new posts</button></div>}
          {!feed ? <Loading error={error} retry={() => void load()} tall="h-44" /> : !feed.posts.length ? <EmptyState icon={<Bookmark size={30} />} title={only === 'saved' ? 'Nothing saved yet' : 'No posts yet'} description={only === 'saved' ? 'Press the bookmark on a post to keep it here.' : 'Write the first one.'} /> : <>
            <PostList posts={feed.posts} onChange={posts => setFeed(f => f && { ...f, posts })} />
            {feed.more && <Button variant="outline" className="w-full" isLoading={loadingMore} onClick={async () => { setLoadingMore(true); await load(feed.page + 1); setLoadingMore(false); }}>{t.more}</Button>}
          </>}
        </section>
        <aside className="space-y-8">
          <section><h2 className="mb-3 text-lg font-bold">{t.circles}</h2><ul className="space-y-1">{me.circles.map(c => <li key={c}><a href={address('circle', c)} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 font-medium hover:bg-slate-200/60 dark:hover:bg-slate-800"><CircleIcon name={c} size="sm" />{c}</a></li>)}</ul><a href={address('discover', 'circles')} className="link mt-2 inline-block text-sm">All circles</a></section>
          {others.length > 0 && <section><h2 className="mb-3 text-lg font-bold">People you may like</h2><div className="space-y-4">{others.map(u => <PersonRow key={u.id} user={u}><ConnectButton user={u} small className="!px-3" /></PersonRow>)}</div></section>}
          {next.length > 0 && <section><h2 className="mb-3 text-lg font-bold">{t.upcoming}</h2><ul className="space-y-4">{next.map(e => <li key={e.id}><a href={address('events', e.id)} className="group flex gap-3"><DateHex at={e.start} /><span className="min-w-0"><span className="block font-semibold text-slate-900 group-hover:underline dark:text-white">{e.title}</span><span className="muted block text-sm">{when(e.start)}</span><span className="muted block text-sm">{people(e.attendees, 'person', 'people')} going</span></span></a></li>)}</ul></section>}
        </aside>
      </div>
      {composing && <PostComposer placeholder={t.create} onClose={() => setComposing(false)} onPosted={() => { if (sort === 'recent' && only === 'all') void load(); else { setOnly('all'); setSort('recent'); } }} />}
      {insights && stats.data && <Modal isOpen onClose={() => setInsights(false)} title="Your week" size="lg">
        <dl className="mb-8 grid grid-cols-3 gap-3 text-center">{[[stats.data.newFriends, 'new connections'], [stats.data.posts, 'posts'], [stats.data.eventsJoined, 'events ahead']].map(([n, l]) => <div key={l} className="flex flex-col-reverse rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><dt className="muted text-sm">{l}</dt><dd className="text-3xl font-extrabold text-slate-900 dark:text-white">{n}</dd></div>)}</dl>
        <h3 className="mb-4 font-bold">Things you did each day</h3><WeekBars days={stats.data.days} />
        <p className="muted mt-4 text-sm">Posts, comments, likes, connections and events. Only you can see this. <button type="button" className="link" onClick={() => { setInsights(false); go('profile'); }}>Your level and badges</button></p>
      </Modal>}
    </div>
  );
};

export const DateHex = ({ at }: { at: number }) => { const d = new Date(at); return <span aria-hidden="true" className="hex flex h-14 w-[3.2rem] shrink-0 flex-col items-center justify-center bg-honey-300 leading-none text-honey-900"><span className="text-lg font-extrabold">{d.getDate()}</span><span className="text-[11px] font-semibold">{d.toLocaleDateString('en', { month: 'short' })}</span></span>; };
