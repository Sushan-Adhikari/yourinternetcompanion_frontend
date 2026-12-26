import { Camera } from 'lucide-react';
import { useRef, useState } from 'react';
import { HOBBIES } from 'yourinternetcompanion-backend';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { TagInput } from '../components/TagInput';
import { first, people } from '../lib/format';
import { useApp, useTry } from '../lib/app';
import { readPicks } from '../lib/picks';
import { shrink } from '../lib/picture';
import { api } from '../services/api';
import type { Interest } from '../types';

export const AvatarPicker = ({ name, value, onChange }: { name: string; value: string; onChange: (v: string) => void }) => {
  const input = useRef<HTMLInputElement>(null), { toast } = useApp();
  return (
    <div className="flex items-center gap-4">
      <Avatar person={{ name: name || '?', avatar: value }} size="xl" />
      <div className="space-y-2"><input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Profile picture" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { onChange(await shrink(f, 256)); } catch (x) { toast((x as Error).message, 'error'); } }} />
        <Button size="sm" variant="outline" icon={<Camera size={16} />} onClick={() => input.current!.click()}>{value ? 'Change picture' : 'Add a picture'}</Button>{value && <button type="button" className="link block text-sm" onClick={() => onChange('')}>Remove</button>}</div>
    </div>
  );
};

export const Onboarding = ({ onDone, onLogout }: { onDone: () => void; onLogout: () => void }) => {
  const { me, setMe, pictures } = useApp(), attempt = useTry(), [step, setStep] = useState(1), [busy, setBusy] = useState(false);
  const [avatar, setAvatar] = useState(''), [location, setLocation] = useState(''), [bio, setBio] = useState(''), [interests, setInterests] = useState<Interest[]>(() => readPicks().map(h => HOBBIES[h]));
  const hobbies = interests.filter(i => i.hobby !== undefined).length;
  const finish = async () => { setBusy(true); const m = await attempt(() => api.users.updateProfile({ avatar: avatar || undefined, location, bio, interests })); setBusy(false); if (m) { setMe(m); onDone(); } };
  return (
    <div className="flex min-h-dvh items-start justify-center px-4 py-8 sm:items-center">
      <main className="card w-full max-w-2xl p-6 sm:p-8">
        <p className="muted mb-1 text-sm" aria-live="polite">Step {step} of 2</p>
        {step === 1 ? <>
          <h1 className="mb-2 text-3xl font-extrabold">What are you into, {first(me.name)}?</h1>
          <p className="mb-5">Pick at least 3. This is what we match you on, and you can change it later.</p>
          <TagInput interests={interests} onChange={setInterests} />
          <div className="mt-7 flex items-center justify-between gap-3"><button type="button" className="link text-sm" onClick={onLogout}>Sign out</button><Button disabled={hobbies < 3} onClick={() => { setStep(2); scrollTo(0, 0); }}>{hobbies < 3 ? `Pick ${people(3 - hobbies, 'more', 'more')}` : 'Continue'}</Button></div>
        </> : <>
          <h1 className="mb-2 text-3xl font-extrabold">Introduce yourself</h1>
          <p className="mb-6">All of this is optional.</p>
          <div className="space-y-5">
            {pictures && <AvatarPicker name={me.name} value={avatar} onChange={setAvatar} />}
            <Input label="Where you are" placeholder="Dhulikhel" maxLength={40} value={location} onChange={e => setLocation(e.target.value)} hint="A town is enough. Everybody can see this." />
            <div><label className="label" htmlFor="bio">About you</label><textarea id="bio" className="field h-28 resize-none" maxLength={300} placeholder="I hike on weekends and code at night." value={bio} onChange={e => setBio(e.target.value)} /></div>
          </div>
          <div className="mt-7 flex justify-between"><Button variant="ghost" onClick={() => setStep(1)}>Back</Button><Button onClick={finish} isLoading={busy}>See my matches</Button></div>
        </>}
      </main>
    </div>
  );
};
