import { CalendarDays, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, List, MapPin, Plus, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CATEGORIES } from 'yourinternetcompanion-backend';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { CircleIcon } from '../components/CircleIcon';
import { EmptyState } from '../components/EmptyState';
import { FileUploader } from '../components/FileUploader';
import { Input } from '../components/Input';
import { Confirm, Modal } from '../components/Modal';
import { Loading } from '../components/Skeleton';
import { address, go, useApp, useData, useTry } from '../lib/app';
import { clock, fullDay, month, people, when } from '../lib/format';
import { api } from '../services/api';
import { picture } from '../services/client';
import type { Event } from '../types';
import { DateHex } from './Dashboard';

/** A calendar file any phone or computer can open. */
const calendarFile = (e: Event) => {
  const t = (n: number) => new Date(n).toISOString().replace(/[-:]|\.\d{3}/g, ''), esc = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//YourInternetCompanion//EN', 'BEGIN:VEVENT', `UID:${e.id}@yourinternetcompanion`, `DTSTAMP:${t(Date.now())}`, `DTSTART:${t(e.start)}`, `DTEND:${t(e.start + 2 * 3600e3)}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.location)}`, `DESCRIPTION:${esc(e.description)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = `${e.title.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

export const Events = ({ open }: { open: string }) => {
  const { me, refreshMe } = useApp(), attempt = useTry(), { data, error, reload, setData } = useData(() => api.events.getAll(), '', ['events']);
  const [category, setCategory] = useState('All'), [going, setGoing] = useState(false), [calendar, setCalendar] = useState(false), [hosting, setHosting] = useState(false), [cancelling, setCancelling] = useState(false);
  const shown = (data ?? []).filter(e => (category === 'All' || e.category === category) && (!going || e.joined)), chosen = data?.find(e => e.id === open), close = () => go('events');
  const join = async (e: Event) => { const n = await attempt(() => api.events.join(e.id), e.joined ? 'You are no longer on the list.' : 'You are on the list.'); if (n) { setData(data!.map(x => (x.id === n.id ? n : x))); void refreshMe(); } };
  return (
    <div className="page">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-extrabold tracking-tight">Events and meetups</h1>
        <div className="flex gap-2"><Button variant="outline" size="sm" icon={calendar ? <List size={18} /> : <CalendarDays size={18} />} onClick={() => setCalendar(!calendar)}>{calendar ? 'List' : 'Calendar'}</Button><Button size="sm" icon={<Plus size={18} />} onClick={() => setHosting(true)}>Host an event</Button></div></header>
      <div className="mb-7 flex flex-wrap gap-2">{['All', ...CATEGORIES].map(c => <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={`chip ${category === c ? 'on' : ''}`}>{c}</button>)}<button type="button" aria-pressed={going} onClick={() => setGoing(!going)} className={`chip ${going ? 'on' : ''}`}><Check size={15} />Going</button></div>
      {!data ? <Loading error={error} retry={reload} /> : calendar ? <Month events={shown} /> : !shown.length ? <EmptyState icon={<CalendarDays size={30} />} title="No events here" description={going ? 'You are not going to anything yet.' : 'Try another category, or host the first one.'} /> : (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{shown.map(e => (
          <li key={e.id} className="card group relative flex flex-col overflow-hidden">
            {e.image ? <img src={picture(e.image)} alt="" loading="lazy" className="h-40 w-full object-cover" /> : <div className="flex h-40 items-center justify-center bg-indigo-50 dark:bg-indigo-950"><CircleIcon name={e.category} size="lg" /></div>}
            <div className="flex flex-1 flex-col p-5"><div className="mb-3 flex items-start gap-3"><DateHex at={e.start} /><div className="min-w-0"><h2 className="font-bold leading-snug"><a href={address('events', e.id)} className="after:absolute after:inset-0 group-hover:underline">{e.title}</a></h2><p className="muted mt-0.5 text-sm">{when(e.start)}{e.weekly && ', every week'}</p></div></div>
              <p className="mb-4 line-clamp-2 flex-1 text-sm">{e.description}</p>
              <div className="flex items-end justify-between gap-3"><p className="muted min-w-0 space-y-1 text-sm"><span className="flex items-center gap-1.5"><MapPin size={15} className="shrink-0" /><span className="truncate">{e.location}</span></span><span className="flex items-center gap-1.5"><Users size={15} />{people(e.attendees, 'person', 'people')} going</span></p><Button size="sm" className="relative z-10" variant={e.joined ? 'outline' : 'primary'} icon={e.joined ? <Check size={16} /> : undefined} onClick={() => join(e)}>{e.joined ? 'Going' : 'Join'}</Button></div></div>
          </li>))}</ul>)}
      {hosting && <Host onClose={() => setHosting(false)} onMade={e => { setHosting(false); void reload(); void refreshMe(); go('events', e.id); }} />}
      {open && data && !chosen && <Modal isOpen onClose={close} title="This event is over" size="sm"><p>It has passed or was cancelled.</p></Modal>}
      {chosen && !cancelling && <Modal isOpen onClose={close} title={chosen.title} size="lg">
        {chosen.image && <img src={picture(chosen.image)} alt="" className="mb-5 h-56 w-full rounded-xl object-cover" />}
        <p className="mb-5 whitespace-pre-wrap">{chosen.description}</p>
        <ul className="mb-6 space-y-3"><li className="flex items-center gap-3"><Clock size={20} className="text-indigo-500" />{fullDay(chosen.start)}, {clock(chosen.start)}{chosen.weekly && ', every week'}</li><li className="flex items-center gap-3"><MapPin size={20} className="text-indigo-500" /><span>{chosen.location}{!/online/i.test(chosen.location) && <> <a className="link text-sm" target="_blank" rel="noopener noreferrer" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(chosen.location)}`}>Find on a map</a></>}</span></li><li className="flex items-center gap-3"><Users size={20} className="text-indigo-500" />{people(chosen.attendees, 'person', 'people')} going</li><li><a href={address('user', chosen.host.id)} className="flex items-center gap-3 hover:underline"><Avatar person={chosen.host} size="sm" />Hosted by {chosen.host.name}</a></li></ul>
        <div className="flex flex-wrap gap-3"><Button className="flex-1" variant={chosen.joined ? 'outline' : 'primary'} onClick={() => join(chosen)}>{chosen.joined ? 'I cannot come' : 'Join'}</Button><Button variant="outline" icon={<CalendarPlus size={18} />} onClick={() => calendarFile(chosen)}>Add to calendar</Button>{chosen.host.id === me.id && <Button variant="ghost" className="!text-red-600 dark:!text-red-400" onClick={() => setCancelling(true)}>Cancel event</Button>}</div>
      </Modal>}
      {chosen && cancelling && <Confirm title="Cancel this event?" text="Everybody who joined will be told." action="Cancel event" onClose={() => setCancelling(false)} onConfirm={async () => { setCancelling(false); close(); await attempt(() => api.events.cancel(chosen.id), 'Event cancelled.'); void reload(); }} />}
    </div>
  );
};

const Month = ({ events }: { events: Event[] }) => {
  const [ahead, setAhead] = useState(0), now = new Date(), start = new Date(now.getFullYear(), now.getMonth() + ahead, 1), days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate(), blank = (start.getDay() + 6) % 7;
  // weekly events come back on the same day each week
  const on = (d: number) => events.filter(e => { const a = new Date(start.getFullYear(), start.getMonth(), d), b = new Date(e.start), c = new Date(b.getFullYear(), b.getMonth(), b.getDate()); const gap = Math.round((+a - +c) / 864e5); return gap === 0 || (e.weekly && gap > 0 && gap % 7 === 0); });
  return (
    <section className="card p-4 md:p-6" aria-label="Calendar">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{month(+start)}</h2><div className="flex gap-1"><Button size="sm" variant="ghost" aria-label="Month before" disabled={!ahead} onClick={() => setAhead(ahead - 1)}><ChevronLeft size={20} /></Button><Button size="sm" variant="ghost" aria-label="Month after" disabled={ahead > 11} onClick={() => setAhead(ahead + 1)}><ChevronRight size={20} /></Button></div></div>
      <div className="grid grid-cols-7 gap-1 text-sm">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d} className="muted pb-1 text-center font-medium">{d}</div>)}{Array.from({ length: blank }, (_, i) => <div key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map(d => { const today = !ahead && d === now.getDate(); return <div key={d} className={`min-h-14 rounded-lg p-1 md:min-h-24 ${today ? 'bg-indigo-100 dark:bg-indigo-950' : 'bg-slate-50 dark:bg-slate-800/50'}`}><span className={`px-1 ${today ? 'font-bold text-indigo-700 dark:text-indigo-200' : 'muted'}`}>{d}</span>{on(d).map(e => <a key={e.id} href={address('events', e.id)} title={e.title} className="mt-1 block truncate rounded-md bg-honey-300 px-1.5 py-0.5 text-xs font-semibold text-honey-900 hover:bg-honey-400">{e.title}</a>)}</div>; })}
      </div>
    </section>
  );
};

const Host = ({ onClose, onMade }: { onClose: () => void; onMade: (e: Event) => void }) => {
  const { pictures } = useApp(), attempt = useTry(), local = (n: number) => { const d = new Date(n); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const [v, set] = useState({ title: '', start: '', location: '', category: CATEGORIES[0], description: '', image: '' }), [busy, setBusy] = useState(false), change = (k: keyof typeof v) => (e: { target: { value: string } }) => set({ ...v, [k]: e.target.value });
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); const made = await attempt(() => api.events.create({ ...v, start: new Date(v.start).getTime(), image: v.image || undefined }), 'Your event is up.'); setBusy(false); if (made) onMade(made); };
  return (
    <Modal isOpen onClose={onClose} title="Host an event" size="lg"><form onSubmit={submit} className="space-y-4">
      <Input label="Title" required maxLength={80} placeholder="Sunday coding session" value={v.title} onChange={change('title')} />
      <div className="grid gap-4 sm:grid-cols-2"><Input label="Date and time" type="datetime-local" required min={local(Date.now())} max={local(Date.now() + 365 * 864e5)} value={v.start} onChange={change('start')} /><div><label className="label" htmlFor="event-category">Category</label><select id="event-category" className="field" value={v.category} onChange={change('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div></div>
      <Input label="Place" required maxLength={80} placeholder="Dhulikhel bus park, or Online" value={v.location} onChange={change('location')} hint="Meet in a public place. Everybody here can see this." />
      <div><label className="label" htmlFor="event-text">What will you do?</label><textarea id="event-text" className="field h-24 resize-none" maxLength={600} value={v.description} onChange={change('description')} /></div>
      {pictures && <FileUploader label="Add a cover picture" value={v.image} onChange={image => set({ ...v, image })} />}
      <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" isLoading={busy}>Create event</Button></div>
    </form></Modal>
  );
};
