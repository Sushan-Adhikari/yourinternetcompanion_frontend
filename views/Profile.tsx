import { Coins, Images, MapPin, Moon, Pencil, Settings as Gear, Sun } from 'lucide-react';
import { useState } from 'react';
import { Avatar, PersonName } from '../components/Avatar';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Invite } from '../components/Invite';
import { PostList } from '../components/PostCard';
import { Loading } from '../components/Skeleton';
import { TagInput } from '../components/TagInput';
import { address, go, useApp, useData, useTry } from '../lib/app';
import { month } from '../lib/format';
import { api } from '../services/api';
import { picture } from '../services/client';
import type { Theme } from '../types';
import { AvatarPicker } from './Onboarding';

export const Profile = ({ theme, toggleTheme }: { theme: Theme; toggleTheme: () => void }) => {
  const { me, openCoins } = useApp(), [editing, setEditing] = useState(false), [tab, setTab] = useState<'posts' | 'pictures'>('posts');
  const posts = useData(() => api.posts.getByUser(me.id), me.id, ['feed']), media = useData(() => api.users.getMedia(me.id), me.id, ['feed']), here = me.points % 100;
  if (editing) return <Edit onDone={() => setEditing(false)} />;
  return (
    <div className="page">
      <section className="card flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:text-left md:p-8">
        <Avatar person={me} size="2xl" />
        <div className="min-w-0 flex-1"><h1 className="flex justify-center text-3xl font-extrabold sm:justify-start"><PersonName person={me} /></h1><p className="muted mt-1 flex flex-wrap items-center justify-center gap-x-4 text-sm sm:justify-start"><span>@{me.username}</span>{me.location && <span className="flex items-center gap-1"><MapPin size={15} />{me.location}</span>}<span>Here since {month(me.joined)}</span></p>{me.bio && <p className="mt-3 max-w-xl [overflow-wrap:anywhere]">{me.bio}</p>}<div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">{me.interests.map(i => <span key={i.id} className="tag">{i.name}</span>)}</div></div>
        <div className="flex flex-wrap justify-center gap-2 sm:flex-col"><Button size="sm" icon={<Pencil size={16} />} onClick={() => setEditing(true)}>Edit profile</Button><Button size="sm" variant="outline" icon={<Coins size={16} />} onClick={openCoins}>{me.coins} coins</Button><Invite /></div>
      </section>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <aside className="space-y-6">
          <section className="card p-6"><h2 className="text-lg font-bold">Level {me.level}</h2><div className="mt-3 flex gap-1" role="img" aria-label={`${here} of 100 points to the next level`}>{Array.from({ length: 10 }, (_, i) => <span key={i} className={`hex h-7 flex-1 ${here >= (i + 1) * 10 ? 'bg-honey-400' : 'bg-slate-200 dark:bg-slate-700'}`} />)}</div><p className="muted mt-2 text-sm">{100 - here} points to level {me.level + 1}. You earn them by posting, commenting, meeting people and joining events.</p>
            <h3 className="mb-2 mt-6 font-bold">Badges</h3>{me.badges.length ? <ul className="space-y-2 text-sm">{me.badges.map(b => <li key={b.id} className="flex items-center gap-3"><span className="text-2xl" aria-hidden="true">{b.icon}</span><span><strong className="block text-slate-900 dark:text-white">{b.name}</strong><span className="muted">{b.description}</span></span></li>)}</ul> : <p className="muted text-sm">None yet. Your first post earns one.</p>}</section>
          <section className="card divide-y divide-slate-200 lg:hidden dark:divide-slate-800"><a href={address('settings')} className="flex items-center gap-3 p-4 font-medium"><Gear size={20} />Settings</a><button type="button" onClick={toggleTheme} className="flex w-full items-center gap-3 p-4 font-medium">{theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}{theme === 'light' ? 'Use dark colours' : 'Use light colours'}</button></section>
        </aside>
        <section className="lg:col-span-2" aria-label="What you shared">
          <div className="mb-5 flex gap-2">{([['posts', 'Your posts'], ['pictures', 'Pictures']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`chip ${tab === k ? 'on' : ''}`}>{l}</button>)}</div>
          {tab === 'posts' ? (!posts.data ? <Loading error={posts.error} retry={posts.reload} /> : posts.data.length ? <PostList posts={posts.data} onChange={posts.setData} /> : <div className="card p-8 text-center"><p className="muted mb-4">You have not posted yet.</p><Button variant="outline" onClick={() => go('home')}>Write your first post</Button></div>)
            : !media.data ? <Loading error={media.error} /> : media.data.length ? <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{media.data.map(m => <li key={m.post}><a href={address('post', m.post)}><img src={picture(m.image)} alt="Open the post with this picture" loading="lazy" className="aspect-square w-full rounded-xl object-cover" /></a></li>)}</ul> : <p className="card muted flex items-center justify-center gap-2 p-8"><Images size={20} />Pictures from your posts collect here.</p>}
        </section>
      </div>
    </div>
  );
};

const Edit = ({ onDone }: { onDone: () => void }) => {
  const { me, setMe, pictures } = useApp(), attempt = useTry(), [v, set] = useState({ name: me.name, location: me.location, bio: me.bio, avatar: me.avatar, interests: me.interests }), [busy, setBusy] = useState(false), enough = v.interests.filter(i => i.hobby !== undefined).length > 2;
  const save = async () => { setBusy(true); const m = await attempt(() => api.users.updateProfile(v), 'Profile saved.'); setBusy(false); if (m) { setMe(m); onDone(); } };
  return (
    <div className="page max-w-3xl"><h1 className="mb-6 text-3xl font-extrabold tracking-tight">Edit profile</h1><div className="card space-y-6 p-6 sm:p-8">
      {pictures && <AvatarPicker name={v.name} value={v.avatar} onChange={avatar => set({ ...v, avatar })} />}
      <div className="grid gap-5 sm:grid-cols-2"><Input label="Your name" maxLength={40} value={v.name} onChange={e => set({ ...v, name: e.target.value })} /><Input label="Where you are" maxLength={40} value={v.location} onChange={e => set({ ...v, location: e.target.value })} /></div>
      <div><label className="label" htmlFor="bio">About you</label><textarea id="bio" className="field h-28 resize-none" maxLength={300} value={v.bio} onChange={e => set({ ...v, bio: e.target.value })} /></div>
      <div><h2 className="label">What you like</h2><TagInput interests={v.interests} onChange={interests => set({ ...v, interests })} /></div>
      <div className="flex items-center justify-end gap-3">{!enough && <p className="mr-auto text-sm">Pick at least 3 hobbies.</p>}<Button variant="ghost" onClick={onDone}>Cancel</Button><Button isLoading={busy} disabled={!enough || !v.name.trim()} onClick={save}>Save</Button></div>
    </div></div>
  );
};
