import { Link2, MessageSquare, PenSquare } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/Button';
import { CircleIcon } from '../components/CircleIcon';
import { EmptyState } from '../components/EmptyState';
import { ConnectButton } from '../components/PersonActions';
import { PersonRow } from '../components/PersonRow';
import { PostList } from '../components/PostCard';
import { PostComposer } from '../components/PostComposer';
import { Loading } from '../components/Skeleton';
import { useApp, useData, useTry } from '../lib/app';
import { people } from '../lib/format';
import { api } from '../services/api';
import { Back } from './Person';

export const CircleHub = ({ name }: { name: string }) => {
  const { me, refreshMe, toast } = useApp(), attempt = useTry(), circle = useData(() => api.circles.get(name), name), posts = useData(() => api.posts.getByCircle(name), name, ['feed']), members = useData(() => api.circles.getMembers(name), name, ['people']);
  const [tab, setTab] = useState<'posts' | 'members'>('posts'), [composing, setComposing] = useState(false), [tag, setTag] = useState(''), [popular, setPopular] = useState(false), c = circle.data;
  if (!c) return <div className="page"><Back /><Loading error={circle.error} retry={circle.reload} /></div>;
  const shown = (posts.data ?? []).filter(p => !tag || p.content.toLowerCase().includes(tag)), sorted = popular ? [...shown].sort((a, b) => b.likes + b.comments.length - a.likes - a.comments.length) : shown;
  const join = async () => { const n = await attempt(() => api.circles.join(name), c.joined ? `You left ${name}.` : `You joined ${name}.`); if (n) { circle.setData(n); void refreshMe(); void members.reload(); } };
  const invite = async () => { try { await navigator.clipboard.writeText(location.href); toast('Link copied.', 'success'); } catch { toast('The link could not be copied.', 'error'); } };
  return (
    <div className="page">
      <Back />
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-center"><CircleIcon name={name} size="lg" /><div className="flex-1"><h1 className="text-4xl font-extrabold tracking-tight">{name}</h1><p className="mt-1">{c.about}</p><p className="muted mt-1 text-sm">{people(c.members, 'member')}{c.online > 0 && `, ${c.online} online now`}</p></div><div className="flex gap-2"><Button variant={c.joined ? 'outline' : 'primary'} onClick={join}>{c.joined ? 'Leave circle' : 'Join circle'}</Button><Button variant="outline" aria-label="Copy a link to this circle" title="Copy a link to this circle" onClick={invite}><Link2 size={19} /></Button></div></header>
      <div className="mb-5 flex flex-wrap gap-2">{([['posts', 'Posts'], ['members', 'Members']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`chip ${tab === k ? 'on' : ''}`}>{l}</button>)}</div>
      {tab === 'members' ? (!members.data ? <Loading error={members.error} /> : <div className="card grid gap-x-10 gap-y-5 p-5 md:grid-cols-2">{members.data.map(u => <PersonRow key={u.id} user={u} note={u.id === me.id ? 'This is you' : undefined}>{u.id !== me.id && <ConnectButton user={u} />}</PersonRow>)}</div>)
        : <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-3"><Button icon={<PenSquare size={18} />} onClick={() => setComposing(true)}>Write in {name}</Button><label className="text-sm font-medium"><span className="sr-only">Order</span><select className="field py-2" value={popular ? 'popular' : 'recent'} onChange={e => setPopular(e.target.value === 'popular')}><option value="recent">Newest first</option><option value="popular">Most talked about</option></select></label></div>
            {tag && <p>Posts with <strong>{tag}</strong>. <button type="button" className="link" onClick={() => setTag('')}>Show all</button></p>}
            {!posts.data ? <Loading error={posts.error} retry={posts.reload} /> : sorted.length ? <PostList posts={sorted} onChange={l => posts.setData(posts.data!.flatMap(p => { const i = l.find(x => x.id === p.id); return i ? [i] : sorted.some(x => x.id === p.id) ? [] : [p]; }))} /> : <EmptyState icon={<MessageSquare size={30} />} title="No posts here yet" description={`Start the conversation in ${name}.`} />}
          </div>
          {c.topics.length > 0 && <aside><h2 className="mb-3 text-lg font-bold">What people write about</h2><div className="flex flex-wrap gap-2">{c.topics.map(t => <button key={t.tag} type="button" aria-pressed={tag === t.tag} onClick={() => setTag(tag === t.tag ? '' : t.tag)} className={`chip ${tag === t.tag ? 'on' : ''}`}>{t.tag}<span className="opacity-70">{t.posts}</span></button>)}</div></aside>}
        </div>}
      {composing && <PostComposer circle={name} placeholder={`Share something with ${name}`} onClose={() => setComposing(false)} onPosted={() => void posts.reload()} />}
    </div>
  );
};
