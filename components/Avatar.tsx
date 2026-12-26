import { useState } from 'react';
import { picture } from '../services/client';

const SIZES = { sm: 'h-9 w-9 text-xs', md: 'h-11 w-11 text-sm', lg: 'h-14 w-14 text-base', xl: 'h-28 w-28 text-3xl', '2xl': 'h-36 w-36 text-4xl', full: 'h-full w-full text-5xl' };
const COLORS = ['bg-indigo-600 text-white', 'bg-honey-300 text-honey-900', 'bg-emerald-700 text-white', 'bg-rose-700 text-white', 'bg-sky-700 text-white', 'bg-indigo-200 text-indigo-900', 'bg-slate-700 text-white', 'bg-orange-200 text-orange-900'];
const colorOf = (s: string) => COLORS[[...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];

interface AvatarProps { person: { name: string; avatar: string }; size?: keyof typeof SIZES; isOnline?: boolean; className?: string }
export const Avatar = ({ person, size = 'md', isOnline, className = '' }: AvatarProps) => {
  const src = picture(person.avatar), [broken, setBroken] = useState('');
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <span aria-hidden="true" className={`hex flex items-center justify-center overflow-hidden font-bold ${SIZES[size]} ${colorOf(person.name)}`}>
        {src && broken !== src ? <img src={src} alt="" className="h-full w-full object-cover" onError={() => setBroken(src)} /> : person.name.split(/\s+/).map(w => [...w][0]).join('').slice(0, 2).toUpperCase()}
      </span>
      {isOnline && <span title="Online now" className={`absolute rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900 ${size === 'xl' || size === '2xl' ? 'bottom-3 right-3 h-6 w-6' : 'bottom-0 right-0 h-3.5 w-3.5'}`}><span className="sr-only">Online now</span></span>}
    </span>
  );
};
export const PersonName = ({ person, className = '' }: { person: { name: string; isVerified: boolean; isSample: boolean }; className?: string }) => <span className={`inline-flex min-w-0 items-center gap-1.5 ${className}`}><span className="truncate">{person.name}</span>{person.isVerified && <VerifiedMark />}{person.isSample && <Sample />}</span>;
import { VerifiedBadge } from './VerifiedBadge';
const VerifiedMark = () => <VerifiedBadge size={16} />;
export const Sample = () => <span title="An invented profile, so you have somebody to try the site with" className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium leading-none text-slate-500 dark:bg-slate-800 dark:text-slate-400">Sample</span>;
