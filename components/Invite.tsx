import { UserPlus } from 'lucide-react';
import { address, useApp } from '../lib/app';
import { isLocal } from '../services/client';
import { Button } from './Button';

/** Shares a link to your own profile. Somebody new can sign up there and lands on your profile. */
export const Invite = () => {
  const { me, toast } = useApp(), url = location.origin + location.pathname + address('user', me.id);
  if (isLocal()) return null; // nobody else could open it
  const share = async () => {
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ title: 'YourInternetCompanion', text: `Meet me on YourInternetCompanion. I am @${me.username}.`, url });
      await navigator.clipboard.writeText(url); toast('Link copied. Send it to a friend.', 'success');
    } catch (e) { if ((e as Error).name !== 'AbortError') toast(`Send this link to a friend: ${url}`); }
  };
  return <Button size="sm" variant="outline" icon={<UserPlus size={16} />} onClick={share}>Invite a friend</Button>;
};
