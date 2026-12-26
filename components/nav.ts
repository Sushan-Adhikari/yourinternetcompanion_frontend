import { Bell, CalendarDays, Compass, House, MessageCircle, Settings, ShieldCheck, UserRound } from 'lucide-react';
import type { View } from '../lib/app';

export interface Counts { notes: number; chats: number; requests: number }
export const NAV: { view: View; icon: typeof House; label: string; short?: string; count?: keyof Counts; admin?: boolean }[] = [
  { view: 'home', icon: House, label: 'Home', short: 'Home' },
  { view: 'discover', icon: Compass, label: 'Discover', short: 'Discover', count: 'requests' },
  { view: 'messages', icon: MessageCircle, label: 'Messages', short: 'Chat', count: 'chats' },
  { view: 'events', icon: CalendarDays, label: 'Events and meetups', short: 'Events' },
  { view: 'notifications', icon: Bell, label: 'Notifications', count: 'notes' },
  { view: 'profile', icon: UserRound, label: 'My profile', short: 'Me' },
  { view: 'settings', icon: Settings, label: 'Settings' },
  { view: 'admin', icon: ShieldCheck, label: 'Admin portal', admin: true },
];
