// Sends every request to the backend. With an address in public/server.json that is the real server.
// Without one, the same backend code runs right here and keeps its data in this browser.
import type { Live } from '../types';
import type { LocalServer } from './local';

export class ApiError extends Error {
  status: number; field: string;
  constructor(message: string, status: number, field = '') { super(message); this.status = status; this.field = field; }
}

const SESSION = 'yic.session';
let server: string | null = null, local: LocalServer | null = null, token: string | null = null;
const listeners = new Set<(e: Live) => void>();
export const live = { on: (fn: (e: Live) => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; } };
const tell = (e: Live) => { for (const fn of listeners) fn(e); };

/** A tab opened to try the site as a second person. It does not touch the session the browser remembers. */
const guest = location.search === '?guest';
/** True when everything stays in this browser. */
export const isLocal = () => !!local;

export async function connect() {
  const file = await fetch('server.json').then(r => r.json() as Promise<{ url: string | null }>).catch(() => ({ url: null }));
  server = file.url?.replace(/\/$/, '') ?? null;
  if (server === null) local = new (await import('./local')).LocalServer(tell);
  try { token = sessionStorage.getItem(SESSION) ?? (guest ? null : localStorage.getItem(SESSION)); if (token) sessionStorage.setItem(SESSION, token); } catch { /* storage is off */ }
  listen();
}

// ---- who is signed in ----

export const signedIn = () => !!token;
/** `remember` keeps the session after the tab is closed. Leave it out to keep the earlier choice. */
export function setSession(t: string | null, remember?: boolean) {
  try {
    const keep = remember ?? !!localStorage.getItem(SESSION);
    if (t) sessionStorage.setItem(SESSION, t); else sessionStorage.removeItem(SESSION);
    if (!guest) { if (t && keep) localStorage.setItem(SESSION, t); else localStorage.removeItem(SESSION); }
  } catch { /* storage is off, so the session ends with the page */ }
  token = t;
  listen();
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let status: number, reply: unknown;
  if (local) ({ status, body: reply } = await local.handle({ method, path, body, token }));
  else {
    let r: Response;
    try { r = await fetch(`${server}/api/v1${path}`, { method, headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }); }
    catch { throw new ApiError('The server cannot be reached. Check your connection and try again.', 0); }
    status = r.status; reply = await r.json().catch(() => ({}));
  }
  if (status >= 400) { const e = reply as { message?: string; field?: string }; throw new ApiError(e.message ?? 'The server had a problem. Try again in a moment.', status, e.field); }
  return reply as T;
}

/** Turns an address from the backend into one an <img> can use. */
export const picture = (a?: string) => (!a ? '' : a.startsWith('sample:') ? `samples/${a.slice(7)}.webp` : a.startsWith('/') ? server + a : a);

// ---- live updates ----

let ws: WebSocket | null = null, tries = 0, timer = 0;
function listen() {
  if (local) { local.listenAs(token); return; }
  clearTimeout(timer);
  const old = ws; ws = null; old?.close();
  if (!token) return;
  const mine = ws = new WebSocket(`${(server || location.origin).replace(/^http/, 'ws')}/api/v1/live`);
  let back = tries > 0;
  mine.onopen = () => mine.send(JSON.stringify({ token }));
  mine.onmessage = e => {
    const m = JSON.parse(e.data as string) as Live;
    if (m.type === 'ready') { tries = 0; if (back) for (const what of ['me', 'feed', 'chats', 'events', 'people'] as const) tell({ type: 'changed', what }); back = false; } // catch up on what was missed
    else if (mine === ws) tell(m);
  };
  mine.onclose = () => { if (mine === ws) timer = window.setTimeout(listen, Math.min(30e3, 1000 * 2 ** tries++) * (0.75 + Math.random() / 2)); };
}
