import { Check, MessageCircle, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { go, useApp, useTry } from '../lib/app';
import { api } from '../services/api';
import type { Link, User } from '../types';
import { Button } from './Button';

/** The connect button in all its states, used wherever a person is shown. */
export const ConnectButton = ({ user, onChange, size = 'sm', className = '', small }: { user: User; onChange?: (link: Link) => void; size?: 'sm' | 'md'; className?: string; small?: boolean }) => {
  const attempt = useTry(), { refreshMe } = useApp(), [link, setLink] = useState(user.link), [busy, setBusy] = useState(false), [seen, setSeen] = useState(user.link);
  if (seen !== user.link) { setSeen(user.link); setLink(user.link); }
  if (link === 'friends') return <Button size={size} variant="outline" className={className} disabled icon={<Check size={16} />}>{!small && 'Connected'}</Button>;
  if (link === 'asked') return <Button size={size} variant="outline" className={className} disabled>{small ? 'Sent' : 'Request sent'}</Button>;
  return <Button size={size} className={className} isLoading={busy} aria-label={small ? `Connect with ${user.name}` : undefined} title={small ? 'Connect' : undefined} icon={<UserPlus size={small ? 18 : 16} />} onClick={async () => {
    setBusy(true);
    const l = await attempt(() => api.users.connect(user.id));
    setBusy(false);
    if (l) { setLink(l); onChange?.(l); void refreshMe(); }
  }}>{small ? '' : link === 'asks' ? 'Accept' : 'Connect'}</Button>;
};
export const MessageButton = ({ id, size = 'sm', className = '', onClick }: { id: string; size?: 'sm' | 'md'; className?: string; onClick?: () => void }) => <Button size={size} variant="outline" className={className} icon={<MessageCircle size={16} />} onClick={() => { onClick?.(); go('messages', id); }}>Message</Button>;

/** What a match percentage means is one tap away. */
export const Match = ({ user, className = '' }: { user: User; className?: string }) => user.matchScore === undefined ? null : <span title={`More alike than ${user.matchScore}% of random pairs of people in the survey`} className={`rounded-full bg-honey-100 px-2.5 py-1 text-sm font-bold text-honey-700 dark:bg-honey-900 dark:text-honey-200 ${className}`}>{user.matchScore}% match</span>;
