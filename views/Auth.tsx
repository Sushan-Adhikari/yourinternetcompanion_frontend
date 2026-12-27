import { KeyRound, Lock, User as UserIcon } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../components/Button';
import { Human } from '../components/Human';
import { Input } from '../components/Input';
import { Logo, Wordmark } from '../components/Logo';
import { Private } from '../components/Private';
import { RecoveryCode } from '../components/RecoveryCode';
import { address } from '../lib/app';
import { api } from '../services/api';
import type { Me } from '../types';

type Mode = 'login' | 'join' | 'forgot';
const TITLES = { login: 'Welcome back', join: 'Make an account', forgot: 'Choose a new password' }, ACTIONS = { login: 'Sign in', join: 'Make account', forgot: 'Set password and sign in' };
export const Auth = ({ start, invited, onDone }: { start: 'login' | 'join'; invited?: boolean; onDone: (me: Me) => void }) => {
  const [mode, setMode] = useState<Mode>(start), [name, setName] = useState(''), [username, setUsername] = useState(''), [password, setPassword] = useState(''), [code, setCode] = useState(''), [remember, setRemember] = useState(true);
  const [error, setError] = useState<{ field: string; message: string } | null>(null), [busy, setBusy] = useState(false), [made, setMade] = useState<{ user: Me; code: string } | null>(null);
  const [check, setCheck] = useState<string>(), [human, setHuman] = useState(''), [round, setRound] = useState(0);
  useEffect(() => { void api.admin.status().then(s => setCheck(s.check), () => {}); }, []);
  const change = (m: Mode) => { setMode(m); setError(null); setPassword(''); }, wrong = (field: string) => (error?.field === field ? error.message : undefined);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError(null);
    if (mode === 'join' && check && !human) { setError({ field: 'human', message: 'One moment, the check below is not finished yet.' }); return; }
    setBusy(true);
    try {
      if (mode === 'join') { const r = await api.auth.register(name, username, password, remember, human || undefined); setMade({ user: r.user, code: r.recoveryCode }); }
      else onDone(mode === 'login' ? await api.auth.login(username, password, remember) : await api.auth.resetPassword(username, code, password));
    } catch (x) { const p = x as Error & { field?: string }; setError({ field: p.field ?? '', message: p.message }); setBusy(false); if (human) { setHuman(''); setRound(round + 1); } }
  };
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <a href={address('')} className="mb-7 flex items-center gap-2.5"><Logo size={48} /><Wordmark /></a>
      <main className="card w-full max-w-md p-6 sm:p-8">
        {made ? <><h1 className="mb-3 text-2xl font-extrabold">Save your recovery code</h1><RecoveryCode code={made.code} onDone={() => onDone(made.user)} /></> : <>
          <h1 className="mb-5 text-2xl font-extrabold">{TITLES[mode]}</h1>
          {invited && mode === 'join' && <p className="-mt-2 mb-5">A friend invited you. Afterwards you will see their profile.</p>}
          <form onSubmit={submit} className="space-y-4" noValidate>
            {mode === 'join' && <Input label="Your name" autoComplete="name" required maxLength={40} value={name} onChange={e => setName(e.target.value)} error={wrong('name')} hint="What other people see." />}
            <Input label="Username" icon={<UserIcon size={18} />} autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={20} value={username} onChange={e => setUsername(e.target.value)} error={wrong('username')} />
            {mode === 'forgot' && <Input label="Recovery code" icon={<KeyRound size={18} />} autoComplete="off" value={code} onChange={e => setCode(e.target.value)} error={wrong('code')} hint="You were given this when you made the account." />}
            <Input label={mode === 'forgot' ? 'New password' : 'Password'} type="password" icon={<Lock size={18} />} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required value={password} onChange={e => setPassword(e.target.value)} error={wrong('password')} hint={mode === 'login' ? undefined : 'At least 8 characters.'} />
            {mode !== 'forgot' && <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={remember} onChange={e => setRemember(e.target.checked)} />Keep me signed in on this device</label>}
            {mode === 'join' && check && <Human key={round} siteKey={check} onToken={t => { setHuman(t); if (t) setError(e => (e?.field === 'human' ? null : e)); }} onFail={() => setError({ field: 'human', message: 'The check that you are a person did not load. If you use a blocker, turn it off for this page and load it again.' })} />}
            {error && !['name', 'username', 'code', 'password'].includes(error.field) && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error.message}</p>}
            <Button type="submit" className="w-full" size="lg" isLoading={busy}>{ACTIONS[mode]}</Button>
          </form>
          <div className="mt-5 space-y-2 text-sm">
            {mode === 'login' && <><p>New here? <button type="button" className="link" onClick={() => change('join')}>Make an account</button></p><p><button type="button" className="link" onClick={() => change('forgot')}>I forgot my password</button></p></>}
            {mode !== 'login' && <p>Have an account? <button type="button" className="link" onClick={() => change('login')}>Sign in</button></p>}
            {mode === 'join' && <p className="muted">By joining you agree to the <a className="link" href={address('terms')}>terms</a> and the <a className="link" href={address('privacy')}>privacy notes</a>.</p>}
          </div>
        </>}
      </main>
      <div className="mt-5 w-full max-w-md"><Private /></div>
    </div>
  );
};
