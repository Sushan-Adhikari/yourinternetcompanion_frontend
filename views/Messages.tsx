import { ArrowLeft, Check, CheckCheck, Info, MessageCircle, Search, Send, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Avatar, PersonName } from '../components/Avatar';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Invite } from '../components/Invite';
import { Confirm } from '../components/Modal';
import { Private } from '../components/Private';
import { Loading } from '../components/Skeleton';
import { UserProfile } from '../components/UserProfile';
import { address, go, useApp, useData, useLive, useTry } from '../lib/app';
import { clock, dayName, first, fullDay } from '../lib/format';
import { ping } from '../lib/sound';
import { api } from '../services/api';
import type { Chat, Message, User } from '../types';

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
const stamp = (t: number) => (sameDay(t, Date.now()) ? clock(t) : dayName(t));

export const Messages = ({ with: id }: { with: string }) => {
  const { me } = useApp(), chats = useData(() => api.messages.getChats(), '', ['chats', 'people']), [filter, setFilter] = useState('');
  const latest = useRef<Chat[]>([]); latest.current = chats.data ?? [];
  useLive(e => {
    if (e.type === 'message') {
      const m = e.message, other = m.from === me.id ? m.to : m.from, chat = latest.current.find(c => c.user.id === other);
      if (!chat) { void chats.reload(); return; }
      if (chat.messages.some(x => x.id === m.id)) return;
      latest.current = [{ ...chat, unread: chat.unread + (m.to === me.id && other !== id ? 1 : 0), messages: [...chat.messages, m] }, ...latest.current.filter(c => c !== chat)];
      chats.setData(latest.current);
    }
    if (e.type === 'seen') chats.setData(latest.current.map(c => (c.user.id === e.by ? { ...c, messages: c.messages.map(m => (m.from === me.id ? { ...m, seen: true } : m)) } : c)));
    if (e.type === 'here') chats.setData(latest.current.map(c => (c.user.id === e.id ? { ...c, user: { ...c.user, isOnline: e.here } } : c)));
  });
  const q = filter.trim().toLowerCase(), shown = (chats.data ?? []).filter(c => !q || c.user.name.toLowerCase().includes(q) || c.messages.some(m => m.text.toLowerCase().includes(q)));
  return (
    <div className="flex h-[calc(100dvh-7.6rem)] lg:h-dvh">
      <section aria-label="Conversations" className={`w-full shrink-0 flex-col border-r border-slate-200 bg-white md:flex md:w-80 dark:border-slate-800 dark:bg-slate-900 ${id ? 'hidden' : 'flex'}`}>
        <div className="p-4 pb-3"><h1 className="mb-3 text-2xl font-extrabold">Messages</h1><div className="relative"><Search size={18} className="absolute left-3.5 top-3 text-slate-400" /><input aria-label="Search conversations" placeholder="Search conversations" className="field py-2 pl-10" value={filter} onChange={e => setFilter(e.target.value)} /></div></div>
        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {!chats.data ? <div className="p-2"><Loading error={chats.error} retry={chats.reload} tall="h-16" /></div> : !shown.length ? <div className="space-y-4 px-3 py-6"><p className="muted">{q ? 'No conversation has that in it.' : 'No conversations yet.'}</p>{!q && <Invite />}</div> : <ul>{shown.map(c => {
            const last = c.messages.at(-1)!;
            return <li key={c.user.id}><a href={address('messages', c.user.id)} aria-current={c.user.id === id ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl p-3 ${c.user.id === id ? 'bg-indigo-100 dark:bg-indigo-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}><Avatar person={c.user} size="lg" isOnline={c.user.isOnline} /><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><PersonName person={c.user} className="font-bold text-slate-900 dark:text-white" /><span className="muted shrink-0 text-xs">{stamp(last.at)}</span></span><span className="flex items-center gap-2"><span className={`flex-1 truncate text-sm ${c.unread ? 'font-semibold text-slate-900 dark:text-white' : 'muted'}`}>{last.from === me.id && 'You: '}{last.text}</span>{c.unread > 0 && <span className="rounded-full bg-honey-400 px-2 text-xs font-bold text-honey-900">{c.unread}<span className="sr-only"> unread</span></span>}</span></span></a></li>;
          })}</ul>}
        </div>
      </section>
      <div className={`min-w-0 flex-1 ${id ? 'flex' : 'hidden md:flex'}`}>
        {id ? <Conversation key={id} id={id} chat={chats.data?.find(c => c.user.id === id)} ready={!!chats.data} reload={chats.reload} /> : <div className="flex flex-1 flex-col items-center justify-center p-6"><EmptyState icon={<MessageCircle size={32} />} title="No conversation open" description="Choose one on the left, or find somebody new to talk to." action={<Button onClick={() => go('discover')}>Meet new people</Button>} /><div className="max-w-md"><Private /></div></div>}
      </div>
    </div>
  );
};

const Conversation = ({ id, chat, ready, reload }: { id: string; chat?: Chat; ready: boolean; reload: () => Promise<void> }) => {
  const { me } = useApp(), attempt = useTry(), person = useData(() => api.users.getById(id), id, ['people']), user: User | undefined = person.data ?? chat?.user;
  const [text, setText] = useState(''), [busy, setBusy] = useState(false), [typing, setTyping] = useState(false), [details, setDetails] = useState(() => matchMedia('(min-width: 1280px)').matches), [clearing, setClearing] = useState(false), [starter, setStarter] = useState(0);
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), stop = useRef(0), told = useRef(0), messages: Message[] = chat?.messages ?? [], last = messages.at(-1)?.id;
  useLive(e => {
    if (e.type === 'typing' && e.from === id) { setTyping(true); clearTimeout(stop.current); stop.current = window.setTimeout(() => setTyping(false), 3500); }
    if (e.type === 'message' && e.message.from === id) { setTyping(false); clearTimeout(stop.current); }
    if (e.type === 'here' && e.id === id) void person.reload();
  });
  useEffect(() => () => clearTimeout(stop.current), []);
  useLayoutEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [last, typing]);
  useEffect(() => { // a message counts as seen only when the page is really in front of somebody
    const see = () => { if (document.visibilityState === 'visible' && document.hasFocus() && messages.some(m => m.to === me.id && !m.seen)) void api.messages.markSeen(id).catch(() => {}); };
    see(); addEventListener('focus', see); document.addEventListener('visibilitychange', see);
    return () => { removeEventListener('focus', see); document.removeEventListener('visibilitychange', see); };
  }, [last, id]);
  if (person.error && !user) return <div className="flex-1 p-6"><Loading error={person.error} retry={person.reload} /></div>;
  if (!user || !ready) return <div className="flex-1 p-6"><Loading rows={2} tall="h-14" /></div>;
  const starters = [...user.shared.map(s => `I see you like ${s.toLowerCase()} too. How did you get into it?`), ...user.interests.filter(i => !user.shared.includes(i.name)).map(i => `I have never tried ${i.name.toLowerCase()}. Where should a beginner start?`), `Hi ${first(user.name)}! What are you up to this weekend?`];
  const send = async (e: FormEvent) => {
    e.preventDefault(); if (!text.trim() || busy) return;
    setBusy(true); const m = await attempt(() => api.messages.sendMessage(id, text)); setBusy(false);
    if (m) { setText(''); told.current = 0; if (me.settings.sound) ping(); if (!chat) await reload(); }
    input.current?.focus();
  };
  return (
    <>
      <section aria-label={`Conversation with ${user.name}`} className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-3 py-2.5 md:px-5 dark:border-slate-800 dark:bg-slate-900">
          <a href={address('messages')} aria-label="All conversations" className="rounded-lg p-2 md:hidden"><ArrowLeft size={20} /></a>
          <a href={address('user', id)} className="flex min-w-0 flex-1 items-center gap-3"><Avatar person={user} isOnline={user.isOnline} /><span className="min-w-0"><PersonName person={user} className="flex font-bold text-slate-900 dark:text-white" /><span className="muted block text-sm" aria-live="polite">{typing ? 'Typing…' : user.isOnline ? 'Online now' : user.isSample ? 'Answers by program' : 'Not online'}</span></span></a>
          {messages.length > 0 && <button type="button" aria-label="Clear this conversation" title="Clear this conversation" onClick={() => setClearing(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Trash2 size={19} /></button>}
          <button type="button" aria-label="Details" aria-expanded={details} onClick={() => setDetails(!details)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Info size={20} /></button>
        </header>
        <div ref={list} className="flex-1 overflow-y-auto px-4 py-5 md:px-6" role="log" aria-label="Messages">
          {!messages.length && <p className="muted py-10 text-center">This is the start of your conversation with {user.name}.</p>}
          {messages.map((m, i) => {
            const mine = m.from === me.id, before = messages[i - 1], after = messages[i + 1];
            return <div key={m.id}>
              {(!before || !sameDay(before.at, m.at)) && <p className="muted my-4 text-center text-xs font-medium">{fullDay(m.at)}</p>}
              <div className={`flex ${mine ? 'justify-end' : ''} ${after?.from === m.from ? 'mb-1' : 'mb-3'}`}><div className={`max-w-[80%] rounded-2xl px-4 py-2 [overflow-wrap:anywhere] ${mine ? 'rounded-br-md bg-indigo-600 text-white' : 'rounded-bl-md bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-100'}`}><p className="whitespace-pre-wrap">{m.text}</p><p className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${mine ? 'text-indigo-100' : 'muted'}`}>{m.auto && <span className="mr-1">Automatic reply</span>}{clock(m.at)}{mine && (m.seen ? <CheckCheck size={14} aria-label="Seen" /> : <Check size={14} aria-label="Sent" />)}</p></div></div>
            </div>;
          })}
          {typing && <div className="inline-flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 dark:bg-slate-800" aria-hidden="true">{[0, 150, 300].map(d => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />)}</div>}
        </div>
        <form onSubmit={send} className="flex items-center gap-2 border-t border-slate-200 bg-white p-3 md:px-5 dark:border-slate-800 dark:bg-slate-900">
          <button type="button" aria-label="Suggest something to say" title="Suggest something to say" onClick={() => { setText(starters[starter % starters.length]); setStarter(starter + 1); input.current?.focus(); }} className="rounded-xl p-2.5 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-slate-800"><Sparkles size={20} /></button>
          <input ref={input} aria-label="Message" placeholder={`Write to ${first(user.name)}`} maxLength={500} autoComplete="off" className="field" value={text} onChange={e => { setText(e.target.value); if (e.target.value && Date.now() - told.current > 2000) { told.current = Date.now(); void api.messages.typing(id); } }} />
          <button type="submit" aria-label="Send" disabled={!text.trim() || busy} className="rounded-xl bg-indigo-600 p-3 text-white hover:bg-indigo-700 disabled:opacity-40"><Send size={18} /></button>
        </form>
      </section>
      {details && <aside aria-label={`About ${user.name}`} className="fixed inset-0 z-40 overflow-y-auto bg-white p-6 xl:static xl:z-auto xl:w-80 xl:shrink-0 xl:border-l xl:border-slate-200 dark:bg-slate-900 xl:dark:border-slate-800"><button type="button" aria-label="Close details" onClick={() => setDetails(false)} className="mb-2 ml-auto block rounded-lg p-2 text-slate-500 hover:bg-slate-100 xl:hidden dark:hover:bg-slate-800"><X size={20} /></button><UserProfile compact user={user} onChange={person.reload} onGone={() => { go('messages'); void reload(); }} /></aside>}
      {clearing && <Confirm title="Clear this conversation?" text={`It disappears for you. ${first(user.name)} keeps their copy.`} action="Clear" onClose={() => setClearing(false)} onConfirm={async () => { setClearing(false); await attempt(() => api.messages.clear(id), 'Conversation cleared.'); await reload(); }} />}
    </>
  );
};
