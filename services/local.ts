// The backend, running inside the page. Data stays in localStorage, and open tabs keep each other up to date,
// so two tabs can be signed in as two people who talk to each other.
import { Community, type Doc, type LiveEvent, type Request, type Store } from 'yourinternetcompanion-backend';

const PREFIX = 'yic.data.';

class BrowserStore implements Store {
  private kinds = new Map<string, Map<string, Doc>>();
  private changed = new Set<string>();
  constructor() { addEventListener('storage', e => { if (!e.key) this.kinds.clear(); else if (e.key.startsWith(PREFIX)) this.kinds.delete(e.key.slice(PREFIX.length)); }); }
  private kind(k: string) {
    let m = this.kinds.get(k);
    if (!m) {
      let docs: Doc[] = [];
      try { const v: unknown = JSON.parse(localStorage.getItem(PREFIX + k) ?? '[]'); if (Array.isArray(v)) docs = v; } catch { /* unreadable, start empty */ }
      this.kinds.set(k, m = new Map(docs.map(d => [d.id, d])));
    }
    return m;
  }
  all<T extends Doc>(kind: string) { return [...this.kind(kind).values()] as T[]; }
  get<T extends Doc>(kind: string, id: string) { return this.kind(kind).get(id) as T | undefined; }
  put(kind: string, doc: Doc) { this.kind(kind).set(doc.id, doc); this.changed.add(kind); }
  drop(kind: string, id: string) { if (this.kind(kind).delete(id)) this.changed.add(kind); }
  keepPicture(dataUrl: string) { return dataUrl; } // kept inside the post itself
  dropPicture() {}
  /** Writes what changed. Returns false when the browser has no room or does not allow it. */
  save() {
    try { for (const k of this.changed) localStorage.setItem(PREFIX + k, JSON.stringify([...this.kind(k).values()])); this.changed.clear(); return true; }
    catch { this.changed.clear(); this.kinds.clear(); return false; }
  }
}

type Note = { to: string | null; data: LiveEvent; about?: string } | { here: string; tab: string; ask?: boolean } | { gone: string };

export class LocalServer {
  private store = new BrowserStore();
  private community: Community;
  private channel = new BroadcastChannel('yourinternetcompanion');
  private tab = crypto.randomUUID();
  private me: string | null = null;
  private others = new Map<string, string>(); // other tabs, and who is signed in there
  private tell: (e: LiveEvent) => void;

  constructor(tell: (e: LiveEvent) => void) {
    this.tell = tell;
    this.community = new Community(this.store, {
      admins: 'first', signUpsPerHour: 30, online: () => new Set([...this.others.values(), ...(this.me ? [this.me] : [])]),
      send: (to, data, about) => { this.hear({ to, data, about }); this.channel.postMessage({ to, data, about } satisfies Note); },
      later: (ms, fn) => { setTimeout(() => { fn(); this.store.save(); }, ms); },
    });
    this.community.tidy();
    this.store.save();
    this.channel.onmessage = e => this.hear(e.data as Note);
    addEventListener('pagehide', () => this.channel.postMessage({ gone: this.tab } satisfies Note));
    addEventListener('pageshow', () => this.hello());
  }

  async handle(r: Omit<Request, 'path'> & { path: string }) {
    const reply = await this.community.handle({ ...r, from: 'this browser' });
    if (!this.store.save()) return { status: 507, body: { message: 'This browser has no room left for more, or does not allow the page to save. Remove a picture and try again.' } };
    return reply;
  }
  async listenAs(token: string | null) { this.me = token ? await this.community.session(token) : null; this.hello(); }

  private hello(ask = true) { this.channel.postMessage((this.me ? { here: this.me, tab: this.tab, ask } : { gone: this.tab }) satisfies Note); }
  private hear(n: Note) {
    if ('here' in n) { this.others.set(n.tab, n.here); if (n.ask) this.hello(false); this.tell({ type: 'here', id: n.here, here: true }); return; }
    if ('gone' in n) { const id = this.others.get(n.gone); this.others.delete(n.gone); if (id && ![...this.others.values()].includes(id)) this.tell({ type: 'here', id, here: false }); return; }
    if (this.me && (n.to ? n.to === this.me : n.about !== this.me)) setTimeout(() => this.tell(n.data), 30); // once the storage event has arrived
  }
}
