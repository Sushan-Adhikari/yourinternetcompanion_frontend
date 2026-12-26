import { useState, type FormEvent, type ReactNode } from 'react';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { Private } from '../components/Private';
import { RecoveryCode } from '../components/RecoveryCode';
import { useApp, useData, useTry } from '../lib/app';
import { LANGUAGES } from '../lib/words';
import { api } from '../services/api';
import type { ProfileChanges } from '../services/user.service';
import type { Language, NoteType, Theme } from '../types';

export const Toggle = ({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (on: boolean) => void }) => (
  <label className="flex cursor-pointer items-center justify-between gap-6 py-3"><span><span className="block font-medium text-slate-900 dark:text-white">{label}</span>{hint && <span className="muted block text-sm">{hint}</span>}</span>
    <input type="checkbox" role="switch" checked={on} onChange={e => onChange(e.target.checked)} className="peer sr-only" /><span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-slate-300 transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-indigo-600 peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-500 dark:bg-slate-600 dark:peer-checked:bg-indigo-500" /></label>
);
const Section = ({ title, children }: { title: string; children: ReactNode }) => <section className="grid gap-x-10 gap-y-3 border-t border-slate-200 py-7 md:grid-cols-[13rem_1fr] dark:border-slate-800"><h2 className="text-lg font-bold">{title}</h2><div className="max-w-xl">{children}</div></section>;
const NOTES: [NoteType, string][] = [['connect', 'Requests to connect'], ['comment', 'Comments on your posts'], ['like', 'Likes'], ['gift', 'Coins people give you'], ['event', 'News about your events']];

export const Settings = ({ theme, toggleTheme, onLogout, onLeft }: { theme: Theme; toggleTheme: () => void; onLogout: () => void; onLeft: () => void }) => {
  const { me, setMe } = useApp(), attempt = useTry(), blocked = useData(() => api.users.getBlocked()), s = me.settings;
  const [open, setOpen] = useState<'password' | 'badge' | 'code' | 'delete' | null>(null), [code, setCode] = useState(''), close = () => { setOpen(null); setCode(''); };
  const save = async (c: ProfileChanges) => { const m = await attempt(() => api.users.updateProfile(c)); if (m) setMe(m); };
  return (
    <div className="page max-w-4xl">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Settings</h1>
      <Private />
      <Section title="Look and language">
        <Toggle label="Dark colours" on={theme === 'dark'} onChange={toggleTheme} />
        <Toggle label="Sounds" hint="A short note when you like a post or send a message." on={s.sound} onChange={sound => save({ settings: { sound } })} />
        <label className="label mt-3" htmlFor="language">Language</label><select id="language" className="field" value={me.language} onChange={e => save({ language: e.target.value as Language })}>{LANGUAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><p className="muted mt-1.5 text-sm">Changes the home page, and dates and times everywhere. The rest is in English for now.</p>
      </Section>
      <Section title="Privacy">
        <Toggle label="Suggest me to other people" hint="When this is off, you do not show up in Discover." on={s.inDiscover} onChange={inDiscover => save({ settings: { inDiscover } })} />
        <Toggle label="Show when I am online" on={s.showActivity} onChange={showActivity => save({ settings: { showActivity } })} />
        <h3 className="mb-2 mt-4 font-semibold">People you blocked</h3>{blocked.data?.length ? <ul className="space-y-3">{blocked.data.map(u => <li key={u.id} className="flex items-center gap-3"><Avatar person={u} size="sm" /><span className="flex-1">{u.name}</span><Button size="sm" variant="outline" onClick={async () => { await attempt(() => api.users.unblock(u.id), `${u.name} is no longer blocked.`); await blocked.reload(); }}>Unblock</Button></li>)}</ul> : <p className="muted text-sm">Nobody.</p>}
      </Section>
      <Section title="Tell me about">{NOTES.map(([k, l]) => <Toggle key={k} label={l} on={!s.muted.includes(k)} onChange={on => save({ settings: { muted: on ? s.muted.filter(m => m !== k) : [...s.muted, k] } })} />)}</Section>
      <Section title="Verified badge"><p className="mb-4">{me.isVerified ? 'You have the badge.' : me.verificationStatus === 'pending' ? 'Your request is with the people who run this site.' : 'The badge tells others that somebody who runs this site knows who you are. No documents are needed.'}</p>{!me.isVerified && me.verificationStatus !== 'pending' && <Button size="sm" variant="outline" onClick={() => setOpen('badge')}>Ask for the badge</Button>}</Section>
      <Section title="Account"><p className="mb-4">Signed in as <strong className="text-slate-900 dark:text-white">{me.username}</strong></p><div className="flex flex-wrap gap-3"><Button size="sm" variant="outline" onClick={() => setOpen('password')}>Change password</Button><Button size="sm" variant="outline" onClick={async () => { const c = await attempt(() => api.auth.newRecoveryCode()); if (c) { setCode(c); setOpen('code'); } }}>New recovery code</Button><Button size="sm" variant="outline" onClick={onLogout}>Sign out</Button><Button size="sm" variant="ghost" className="!text-red-600 dark:!text-red-400" onClick={() => setOpen('delete')}>Delete account</Button></div></Section>
      {open === 'password' && <Password username={me.username} onClose={close} />}
      {open === 'badge' && <Badge onClose={close} />}
      {open === 'delete' && <Delete username={me.username} onClose={close} onLeft={onLeft} />}
      {open === 'code' && <Modal isOpen onClose={close} title="Your new recovery code"><p className="mb-3">The old code no longer works.</p><RecoveryCode code={code} onDone={close} /></Modal>}
    </div>
  );
};

const Password = ({ username, onClose }: { username: string; onClose: () => void }) => {
  const { toast } = useApp(), [now, setNow] = useState(''), [next, setNext] = useState(''), [error, setError] = useState<{ field: string; message: string } | null>(null), [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setError(null); try { await api.auth.changePassword(username, now, next); toast('Password changed. Other devices were signed out.', 'success'); onClose(); } catch (x) { const p = x as Error & { field?: string }; setError({ field: p.field ?? '', message: p.message }); setBusy(false); } };
  return <Modal isOpen onClose={onClose} title="Change password" size="sm"><form onSubmit={submit} className="space-y-4"><input type="text" name="username" autoComplete="username" value={username} readOnly hidden /><Input label="Current password" type="password" autoComplete="current-password" required value={now} onChange={e => setNow(e.target.value)} error={error?.field === 'current' ? error.message : undefined} /><Input label="New password" type="password" autoComplete="new-password" required value={next} onChange={e => setNext(e.target.value)} hint="At least 8 characters." error={error && error.field !== 'current' ? error.message : undefined} /><Button type="submit" className="w-full" isLoading={busy}>Change password</Button></form></Modal>;
};
const Badge = ({ onClose }: { onClose: () => void }) => {
  const { refreshMe } = useApp(), attempt = useTry(), [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  return <Modal isOpen onClose={onClose} title="Ask for the badge" size="sm"><label className="label" htmlFor="note">How can we tell it is you?</label><textarea id="note" className="field h-28 resize-none" maxLength={300} placeholder="I run the photo club at Kathmandu University." value={note} onChange={e => setNote(e.target.value)} /><p className="muted mb-5 mt-1.5 text-sm">Do not send identity numbers or documents.</p><Button className="w-full" disabled={!note.trim()} isLoading={busy} onClick={async () => { setBusy(true); if ((await attempt(() => api.users.requestVerification(note), 'Request sent.')) !== undefined) { await refreshMe(); onClose(); } setBusy(false); }}>Send request</Button></Modal>;
};
const Delete = ({ username, onClose, onLeft }: { username: string; onClose: () => void; onLeft: () => void }) => {
  const attempt = useTry(), [typed, setTyped] = useState(''), [busy, setBusy] = useState(false);
  return <Modal isOpen onClose={onClose} title="Delete your account" size="sm"><p className="mb-4">Your profile, posts, comments, messages, events and connections are removed for good. This cannot be undone.</p><Input label={`Type ${username} to confirm`} autoComplete="off" autoCapitalize="none" value={typed} onChange={e => setTyped(e.target.value)} /><Button variant="danger" className="mt-5 w-full" disabled={typed !== username} isLoading={busy} onClick={async () => { setBusy(true); const ok = await attempt(async () => { await api.auth.deleteAccount(); return true; }); setBusy(false); if (ok) onLeft(); }}>Delete my account</Button></Modal>;
};
