import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ToastType } from '../components/Toast';
import { live } from '../services/client';
import type { Live, Me, User } from '../types';

// ---- addresses: #/messages/<id>, #/circle/<name> and so on, so links, reload and the back button work ----

export type View = 'home' | 'discover' | 'messages' | 'events' | 'profile' | 'notifications' | 'settings' | 'admin' | 'circle' | 'post' | 'user' | 'about' | 'privacy' | 'terms' | 'help' | 'how' | 'join' | 'login' | '';
const read = () => { const [view, ...rest] = location.hash.replace(/^#\/?/, '').split('/'); let arg = rest.join('/'); try { arg = decodeURIComponent(arg); } catch { /* leave it */ } return { view: view as View, arg }; };
export const address = (view: View, arg?: string) => `#/${view}${arg ? `/${encodeURIComponent(arg)}` : ''}`;
export const go = (view: View, arg?: string) => { location.hash = address(view, arg); };
export const goTo = (path: string) => { location.hash = `#/${path}`; };
export function useRoute() {
  const [route, set] = useState(read);
  useEffect(() => { const f = () => { set(read()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return route;
}

// ---- things every page needs ----

export interface AppState {
  me: Me;
  friends: User[];
  /** Whether this site lets people add their own pictures. */
  pictures: boolean;
  setMe: (me: Me) => void;
  refreshMe: () => Promise<void>;
  /** Updates the numbers next to Messages, Discover and Notifications. */
  refreshCounts: () => Promise<void>;
  toast: (message: string, type?: ToastType) => void;
  report: (kind: 'post' | 'user', id: string) => void;
  openCoins: () => void;
}
export const AppContext = createContext<AppState | null>(null);
export const useApp = () => useContext(AppContext)!;

/** Runs something and shows a message if it goes wrong. Resolves to undefined in that case. */
export function useTry() {
  const { toast } = useApp();
  return useCallback(async <T,>(job: () => Promise<T>, done?: string): Promise<T | undefined> => {
    try { const r = await job(); if (done) toast(done, 'success'); return r; } catch (e) { toast(e instanceof Error ? e.message : 'That did not work.', 'error'); return undefined; }
  }, [toast]);
}

export function useLive(fn: (e: Live) => void) {
  const latest = useRef(fn); latest.current = fn;
  useEffect(() => live.on(e => latest.current(e)), []);
}

/** Loads something, and again whenever `key` or one of the live topics changes. */
export function useData<T>(load: () => Promise<T>, key: unknown = '', topics: string[] = []) {
  const [state, set] = useState<{ data?: T; error?: string; key?: unknown }>({}), job = useRef(load), turn = useRef(0);
  job.current = load;
  const reload = useCallback(async () => { const n = ++turn.current; try { const data = await job.current(); if (n === turn.current) set({ data, key }); } catch (e) { if (n === turn.current) set({ error: e instanceof Error ? e.message : 'This could not be loaded.', key }); } }, [key]);
  useEffect(() => { void reload(); return () => { turn.current++; }; }, [reload]);
  useLive(e => { if (e.type === 'changed' && topics.includes(e.what)) void reload(); });
  const current = state.key === key ? state : {};
  return { data: current.data, error: current.error, loading: current.data === undefined && !current.error, reload, setData: (data: T) => { turn.current++; set({ data, key }); } };
}
