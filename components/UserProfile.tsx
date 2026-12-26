import { Ban, Flag, MapPin, UserX } from 'lucide-react';
import { useState } from 'react';
import { useApp, useTry } from '../lib/app';
import { month } from '../lib/format';
import { api } from '../services/api';
import type { User } from '../types';
import { Avatar, PersonName } from './Avatar';
import { Confirm } from './Modal';
import { ConnectButton, MessageButton, Match } from './PersonActions';

export const Interests = ({ user }: { user: Pick<User, 'interests' | 'shared'> }) => <div className="flex flex-wrap gap-2">{user.interests.map(i => <span key={i.id} className={`tag ${user.shared.includes(i.name) ? '!bg-honey-100 !text-honey-700 dark:!bg-honey-900 dark:!text-honey-200' : ''}`}>{i.name}</span>)}</div>;

/** Another person's details, used on their page and beside a chat. */
export const UserProfile = ({ user, onChange, onGone, compact }: { user: User; onChange: () => void; onGone: () => void; compact?: boolean }) => {
  const { report } = useApp(), attempt = useTry(), [confirm, setConfirm] = useState<'block' | 'disconnect' | null>(null);
  return (
    <div className={compact ? 'text-center' : 'flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left'}>
      <Avatar person={user} size={compact ? 'xl' : '2xl'} isOnline={user.isOnline} />
      <div className="min-w-0 flex-1">
        <h1 className={`${compact ? 'mt-3 justify-center text-xl' : 'justify-center text-3xl sm:justify-start'} flex font-extrabold`}><PersonName person={user} /></h1>
        <p className="muted mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm sm:justify-start">{user.location && <span className="flex items-center gap-1"><MapPin size={15} />{user.location}</span>}{!compact && <span>Here since {month(user.joined)}</span>}<span>Level {user.level}</span></p>
        <Match user={user} className="mt-3 inline-block" />
        {user.bio && <p className="mt-4 [overflow-wrap:anywhere]">{user.bio}</p>}
        <div className={`mt-4 ${compact ? '[&>div]:justify-center' : ''}`}><Interests user={user} /></div>
        {user.shared.length > 0 && <p className="muted mt-2 text-sm">The highlighted ones are yours too.</p>}
        {!compact && user.badges.length > 0 && <p className="mt-4 flex flex-wrap gap-3 text-sm">{user.badges.map(b => <span key={b.id} title={b.description}>{b.icon} {b.name}</span>)}</p>}
        {!compact && <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start"><ConnectButton user={user} size="md" onChange={onChange} /><MessageButton id={user.id} size="md" /></div>}
        <div className={`mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-500 dark:text-slate-400 ${compact ? 'justify-center' : 'justify-center sm:justify-start'}`}>
          {user.link === 'friends' && <button type="button" className="flex items-center gap-1.5 hover:underline" onClick={() => setConfirm('disconnect')}><UserX size={16} />Disconnect</button>}
          <button type="button" className="flex items-center gap-1.5 hover:underline" onClick={() => setConfirm('block')}><Ban size={16} />Block</button>
          <button type="button" className="flex items-center gap-1.5 hover:underline" onClick={() => report('user', user.id)}><Flag size={16} />Report</button>
        </div>
      </div>
      {confirm === 'block' && <Confirm title={`Block ${user.name}?`} text="You will not see each other’s posts or messages. You can undo this in Settings." action="Block" onClose={() => setConfirm(null)} onConfirm={async () => { setConfirm(null); if (await attempt(() => api.users.block(user.id), `${user.name} is blocked.`)) onGone(); }} />}
      {confirm === 'disconnect' && <Confirm title={`Disconnect from ${user.name}?`} text="You can still write to each other. You can connect again later." action="Disconnect" onClose={() => setConfirm(null)} onConfirm={async () => { setConfirm(null); if (await attempt(() => api.users.disconnect(user.id), 'Disconnected.')) onChange(); }} />}
    </div>
  );
};
