import { Bookmark, Coins, EyeOff, Flag, Heart, Link2, MessageSquare, MoreHorizontal, Send, Trash2, UserMinus, X, Zap } from 'lucide-react';
import { memo, useEffect, useRef, useState, type FormEvent } from 'react';
import { address, useApp, useTry } from '../lib/app';
import { ago, people } from '../lib/format';
import { ping } from '../lib/sound';
import { api } from '../services/api';
import { picture } from '../services/client';
import type { Post } from '../types';
import { Avatar, PersonName } from './Avatar';
import { Confirm } from './Modal';

interface PostCardProps { post: Post; onChange: (post: Post) => void; onGone: (id: string) => void; open?: boolean }
const ACTION = 'flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors hover:bg-slate-100 dark:hover:bg-slate-800';
const ITEM = 'flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700';

/** Links and hashtags in a post. The text is never put in the page as HTML. */
const Words = ({ text }: { text: string }) => <>{text.split(/(https?:\/\/[^\s]+|#[\p{L}\p{N}_]{2,30})/gu).map((t, i) => /^https?:\/\//.test(t) ? <a key={i} href={t} target="_blank" rel="noopener noreferrer nofollow" className="link break-all">{t.replace(/^https?:\/\//, '')}</a> : /^#/.test(t) ? <span key={i} className="font-medium text-indigo-600 dark:text-indigo-300">{t}</span> : t)}</>;

export const PostCard = memo(({ post, onChange, onGone, open = false }: PostCardProps) => {
  const { me, setMe, refreshMe, toast, report, openCoins } = useApp(), attempt = useTry();
  const [showComments, setShowComments] = useState(open), [text, setText] = useState(''), [menu, setMenu] = useState<'more' | 'gift' | null>(null), [confirm, setConfirm] = useState<'delete' | 'block' | null>(null), [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null), mine = post.author.id === me.id, saved = me.savedPostIds.includes(post.id), poll = post.poll;
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setMenu(null); };
    addEventListener('pointerdown', close); addEventListener('keydown', close);
    return () => { removeEventListener('pointerdown', close); removeEventListener('keydown', close); };
  }, [menu]);

  const change = async (job: () => Promise<Post>) => { const p = await attempt(job); if (p) { onChange(p); void refreshMe(); } return p; };
  const like = () => { if (!post.liked && me.settings.sound) ping(); void change(() => api.posts.like(post.id)); };
  const comment = async (e: FormEvent) => { e.preventDefault(); if (!text.trim() || busy) return; setBusy(true); if (await change(() => api.posts.comment(post.id, text))) setText(''); setBusy(false); };
  const copy = async () => { setMenu(null); try { await navigator.clipboard.writeText(new URL(address('post', post.id), location.href).href); toast('Link copied.', 'success'); } catch { toast('The link could not be copied.', 'error'); } };
  const boost = async () => { setMenu(null); if (me.coins < 50) { toast('Boosting costs 50 coins.'); openCoins(); return; } const m = await attempt(() => api.posts.boost(post.id), 'Your post stays at the top for a day.'); if (m) { setMe(m); onChange({ ...post, isBoosted: true }); } };
  const gift = async (n: number) => { setMenu(null); if (me.coins < n) { toast(`You have ${me.coins} coins.`); openCoins(); return; } const m = await attempt(() => api.users.gift(post.author.id, n), `You gave ${n} coins to ${post.author.name}.`); if (m) setMe(m); };

  return (
    <article className={`card p-5 ${post.isBoosted ? 'border-honey-400 dark:border-honey-600' : ''}`} aria-label={`Post by ${post.author.name}`}>
      <header className="mb-3 flex items-start gap-3">
        <a href={address('user', post.author.id)} tabIndex={-1} aria-hidden="true"><Avatar person={post.author} size="md" /></a>
        <div className="min-w-0 flex-1">
          <a href={address('user', post.author.id)} className="font-bold text-slate-900 hover:underline dark:text-white"><PersonName person={post.author} className="max-w-full" /></a>
          <p className="muted text-sm"><a href={address('post', post.id)} className="hover:underline">{ago(post.at)}</a> in <a href={address('circle', post.circle)} className="link">{post.circle}</a>{post.isBoosted && <span className="ml-2 font-semibold text-honey-600 dark:text-honey-300">Boosted</span>}</p>
        </div>
        <div className="relative" ref={menu === 'more' ? box : null}>
          <button type="button" aria-label="More" aria-expanded={menu === 'more'} onClick={() => setMenu(menu === 'more' ? null : 'more')} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><MoreHorizontal size={20} /></button>
          {menu === 'more' && (
            <div className="absolute right-0 top-full z-20 mt-1 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
              <button type="button" className={ITEM} onClick={copy}><Link2 size={17} />Copy link</button>
              {mine ? <>
                {!post.isBoosted && <button type="button" className={ITEM} onClick={boost}><Zap size={17} />Boost for 50 coins</button>}
                <button type="button" className={`${ITEM} text-red-600 dark:text-red-400`} onClick={() => { setMenu(null); setConfirm('delete'); }}><Trash2 size={17} />Delete</button>
              </> : <>
                <button type="button" className={ITEM} onClick={async () => { setMenu(null); if (await attempt(() => api.posts.hide(post.id), 'You will not see this post again.')) onGone(post.id); }}><EyeOff size={17} />Hide this post</button>
                <button type="button" className={ITEM} onClick={() => { setMenu(null); setConfirm('block'); }}><UserMinus size={17} />Block {post.author.name}</button>
                <button type="button" className={`${ITEM} text-red-600 dark:text-red-400`} onClick={() => { setMenu(null); report('post', post.id); }}><Flag size={17} />Report</button>
              </>}
            </div>
          )}
        </div>
      </header>

      {post.content && <p className="mb-4 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]"><Words text={post.content} /></p>}
      {post.image && <img src={picture(post.image)} alt={`Picture shared by ${post.author.name}`} loading="lazy" className="mb-4 max-h-[420px] w-full rounded-xl object-cover" />}
      {poll && (
        <fieldset className="mb-4">
          <legend className="mb-2.5 font-bold text-slate-900 dark:text-white">{poll.question}</legend>
          <div className="space-y-2">
            {poll.options.map(o => {
              const share = poll.totalVotes ? Math.round((o.votes / poll.totalVotes) * 100) : 0, chosen = poll.myVote === o.id;
              return poll.myVote === null
                ? <button key={o.id} type="button" onClick={() => change(() => api.posts.vote(poll.id, o.id))} className="block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-left font-medium hover:border-indigo-500 hover:text-indigo-700 dark:border-slate-700 dark:hover:text-indigo-200">{o.text}</button>
                : <div key={o.id} className="relative flex justify-between overflow-hidden rounded-xl bg-slate-100 px-4 py-2.5 dark:bg-slate-800"><span className={`absolute inset-y-0 left-0 transition-[width] duration-500 ${chosen ? 'bg-indigo-200 dark:bg-indigo-800' : 'bg-slate-200 dark:bg-slate-700'}`} style={{ width: `${share}%` }} /><span className={`relative ${chosen ? 'font-bold' : 'font-medium'}`}>{o.text}{chosen && <span className="sr-only"> (your answer)</span>}</span><span className="relative font-bold">{share}%</span></div>;
            })}
          </div>
          <p className="muted mt-2 text-sm">{people(poll.totalVotes, 'vote')}</p>
        </fieldset>
      )}

      <footer className="-mx-2.5 -mb-2 flex items-center">
        <button type="button" aria-pressed={post.liked} aria-label={`Like, ${people(post.likes, 'like')}`} onClick={like} className={`${ACTION} ${post.liked ? 'text-rose-600 dark:text-rose-400' : ''}`}><Heart size={20} fill={post.liked ? 'currentColor' : 'none'} />{post.likes}</button>
        <button type="button" aria-expanded={showComments} aria-label={people(post.comments.length, 'comment')} onClick={() => setShowComments(!showComments)} className={ACTION}><MessageSquare size={20} />{post.comments.length}</button>
        {!mine && !post.author.isSample && post.author.id && (
          <div className="relative" ref={menu === 'gift' ? box : null}>
            <button type="button" aria-expanded={menu === 'gift'} onClick={() => setMenu(menu === 'gift' ? null : 'gift')} className={ACTION}><Coins size={20} />Give coins</button>
            {menu === 'gift' && <div className="absolute bottom-full left-0 z-20 mb-1 flex gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800">{[10, 50, 100].map(n => <button key={n} type="button" aria-label={`Give ${n} coins`} onClick={() => gift(n)} className="rounded-lg bg-honey-100 px-3 py-1.5 text-sm font-bold text-honey-700 hover:bg-honey-200 dark:bg-honey-900 dark:text-honey-200">{n}</button>)}</div>}
          </div>
        )}
        <button type="button" aria-pressed={saved} aria-label={saved ? 'Saved' : 'Save'} title={saved ? 'Saved' : 'Save'} onClick={async () => { const m = await attempt(() => api.posts.save(post.id)); if (m) setMe(m); }} className={`${ACTION} ml-auto ${saved ? 'text-indigo-600 dark:text-indigo-300' : ''}`}><Bookmark size={20} fill={saved ? 'currentColor' : 'none'} /></button>
      </footer>

      {showComments && (
        <div className="mt-4 space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          {!post.comments.length && <p className="muted text-sm">No comments yet.</p>}
          {post.comments.map(c => (
            <div key={c.id} className="group flex gap-3">
              <Avatar person={c.author} size="sm" />
              <div className="min-w-0 flex-1"><p className="flex items-baseline gap-2 text-sm"><a href={address('user', c.author.id)} className="font-bold text-slate-900 hover:underline dark:text-white">{c.author.name}</a><span className="muted text-xs">{ago(c.at)}</span></p><p className="[overflow-wrap:anywhere]">{c.text}</p></div>
              {(c.author.id === me.id || mine) && <button type="button" aria-label="Delete comment" onClick={() => change(() => api.posts.removeComment(post.id, c.id))} className="self-start rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"><X size={16} /></button>}
            </div>
          ))}
          <form onSubmit={comment} className="flex items-center gap-2">
            <input aria-label="Write a comment" placeholder="Write a comment" maxLength={300} value={text} onChange={e => setText(e.target.value)} className="field py-2" />
            <button type="submit" aria-label="Send comment" disabled={!text.trim() || busy} className="rounded-xl bg-indigo-600 p-2.5 text-white hover:bg-indigo-700 disabled:opacity-40"><Send size={18} /></button>
          </form>
        </div>
      )}
      {confirm === 'delete' && <Confirm title="Delete this post?" text="The post and its comments will be removed for everybody." action="Delete" onClose={() => setConfirm(null)} onConfirm={async () => { setConfirm(null); if (await attempt(() => api.posts.remove(post.id), 'Post deleted.')) onGone(post.id); }} />}
      {confirm === 'block' && <Confirm title={`Block ${post.author.name}?`} text="You will not see each other’s posts or messages. You can undo this in Settings." action="Block" onClose={() => setConfirm(null)} onConfirm={async () => { setConfirm(null); if (await attempt(() => api.users.block(post.author.id), `${post.author.name} is blocked.`)) onGone(post.id); }} />}
    </article>
  );
});

/** A list of posts that keeps itself up to date after likes, comments and deletions. */
export const PostList = ({ posts, onChange, open }: { posts: Post[]; onChange: (posts: Post[]) => void; open?: boolean }) => {
  const latest = useRef(posts); latest.current = posts;
  const [handlers] = useState(() => ({ fn: onChange, change: (p: Post) => handlers.fn(latest.current.map(x => (x.id === p.id ? p : x))), gone: (id: string) => handlers.fn(latest.current.filter(x => x.id !== id)) }));
  handlers.fn = onChange;
  return <div className="space-y-5">{posts.map(p => <PostCard key={p.id} post={p} open={open} onChange={handlers.change} onGone={handlers.gone} />)}</div>;
};
