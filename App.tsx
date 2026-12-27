import { Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { Button } from './components/Button';
import { CoinsModal } from './components/CoinsModal';
import { Confetti } from './components/Confetti';
import { EmptyState } from './components/EmptyState';
import { Logo } from './components/Logo';
import { MobileHeader } from './components/MobileHeader';
import { ReportModal } from './components/ReportModal';
import { ScrollToTop } from './components/ScrollToTop';
import { SearchPalette } from './components/SearchPalette';
import { Sidebar } from './components/Sidebar';
import { Toast, type ToastState, type ToastType } from './components/Toast';
import { AppContext, go, useLive, useRoute, type AppState, type View } from './lib/app';
import { setLocale } from './lib/format';
import { ApiError, setSession, signedIn } from './services/client';
import { api } from './services/api';
import type { Me, Theme, User } from './types';
import { Admin } from './views/Admin';
import { Auth } from './views/Auth';
import { CircleHub } from './views/CircleHub';
import { Dashboard } from './views/Dashboard';
import { Discover } from './views/Discover';
import { Events } from './views/Events';
import { HelpCenter } from './views/HelpCenter';
import { HowItWorks } from './views/HowItWorks';
import { InfoPage } from './views/InfoPage';
import { Landing } from './views/Landing';
import { Messages } from './views/Messages';
import { Notifications } from './views/Notifications';
import { Onboarding } from './views/Onboarding';
import { Person } from './views/Person';
import { PostPage } from './views/PostPage';
import { Profile } from './views/Profile';
import { Settings } from './views/Settings';

const PUBLIC: View[] = ['about', 'privacy', 'terms', 'help', 'how'];
const startTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

export default function App() {
  const { view, arg } = useRoute();
  const [me, setMe] = useState<Me | null>(null), [ready, setReady] = useState(!signedIn()), [offline, setOffline] = useState(false);
  const [theme, setTheme] = useState<Theme>(startTheme), [toastState, setToast] = useState<ToastState | null>(null);
  const [search, setSearch] = useState(false), [coins, setCoins] = useState(false), [report, setReport] = useState<{ kind: 'post' | 'user'; id: string } | null>(null), [party, setParty] = useState(false);
  const [friends, setFriends] = useState<User[]>([]), [pictures, setPictures] = useState(false), [counts, setCounts] = useState({ notes: 0, chats: 0, requests: 0 });
  const level = useRef<{ id: string; level: number } | null>(null);

  const toast = useCallback((message: string, type: ToastType = 'info') => setToast({ message, type, id: Date.now() + Math.random() }), []);
  const hideToast = useCallback(() => setToast(null), []), endParty = useCallback(() => setParty(false), []);
  const update = useCallback((m: Me) => {
    if (level.current?.id === m.id && m.level > level.current.level) { setParty(true); toast(`You reached level ${m.level}.`, 'success'); }
    level.current = { id: m.id, level: m.level };
    setLocale(m.language); setMe(m);
  }, [toast]);
  const leave = useCallback((message?: string) => { setMe(null); level.current = null; setFriends([]); setCounts({ notes: 0, chats: 0, requests: 0 }); go(''); if (message) toast(message); }, [toast]);

  const refreshMe = useCallback(async () => {
    if (!signedIn()) return;
    try { update(await api.auth.me()); setOffline(false); }
    catch (e) { if (e instanceof ApiError && (e.status === 401 || e.status === 403)) { setSession(null); leave(e.status === 403 ? e.message : 'You have been signed out.'); } else setOffline(true); }
  }, [update, leave]);
  const refreshCounts = useCallback(async () => {
    if (!signedIn()) return;
    try {
      const [notes, chats, requests, all] = await Promise.all([api.notifications.getAll(), api.messages.getChats(), api.users.getRequests(), api.users.getFriends()]);
      setCounts({ notes: notes.filter(n => !n.read).length, chats: chats.reduce((s, c) => s + c.unread, 0), requests: requests.length }); setFriends(all);
    } catch { /* the page itself says when something is wrong */ }
  }, []);

  useEffect(() => { if (signedIn()) void refreshMe().finally(() => setReady(true)); }, [refreshMe]);
  useEffect(() => { void api.admin.status().then(s => setPictures(s.settings.pictures), () => {}); }, [me?.id]);
  const id = me?.id;
  useEffect(() => { if (id) void refreshCounts(); }, [id, refreshCounts]);
  const wait = useRef(0);
  useLive(e => {
    if (!me) return;
    if (e.type === 'signed-out') { setTimeout(() => void refreshMe(), 1500); return; } // another device changed the password; ours may have a new session by then
    if (e.type === 'here') { setFriends(l => l.map(f => (f.id === e.id ? { ...f, isOnline: e.here } : f))); return; }
    if (e.type === 'changed' && e.what === 'me') void refreshMe();
    if (e.type === 'note' || e.type === 'message' || (e.type === 'changed' && e.what !== 'feed' && e.what !== 'events')) { clearTimeout(wait.current); wait.current = window.setTimeout(() => void refreshCounts(), 200); }
  });
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); try { localStorage.setItem('yic.theme', theme); } catch { /* not kept */ } }, [theme]);
  useEffect(() => {
    if (!me) return;
    const f = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(s => !s); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [!me]);
  useEffect(() => { const n = counts.chats + counts.notes; document.title = `${n ? `(${n}) ` : ''}YourInternetCompanion`; }, [counts]);

  const toggleTheme = useCallback(() => setTheme(t => (t === 'light' ? 'dark' : 'light')), []);
  const state = useMemo<AppState | null>(() => me && { me, pictures, friends, setMe: update, refreshMe, refreshCounts, toast, report: (kind, target) => setReport({ kind, id: target }), openCoins: () => setCoins(true) }, [me, pictures, friends, update, refreshMe, refreshCounts, toast]);
  const logout = async () => { await api.auth.logout(); leave(); };
  const shell = (page: React.ReactNode) => <>{page}<Toast toast={toastState} onClose={hideToast} />{party && <Confetti onComplete={endParty} />}</>;

  if (!ready) return <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="Loading"><div className="animate-pulse"><Logo size={72} /></div></div>;
  if (offline && !me) return shell(<div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center"><Logo size={64} /><h1 className="text-xl font-bold">The server cannot be reached</h1><Button onClick={() => void refreshMe()}>Try again</Button></div>);
  if (!me || !state) {
    if (PUBLIC.includes(view)) return shell(view === 'help' ? <HelpCenter /> : view === 'how' ? <HowItWorks /> : <InfoPage type={view as 'about' | 'privacy' | 'terms'} />);
    if (view === '') return shell(<Landing />);
    return shell(<Auth key={view} start={view === 'join' || view === 'user' ? 'join' : 'login'} invited={view === 'user'} onDone={m => { update(m); if (view === 'join' || view === 'login') go('home'); }} />);
  }
  if (me.isNew) return shell(<AppContext value={state}><Onboarding onDone={() => { setParty(true); if (view !== 'user') go('home'); }} onLogout={logout} /></AppContext>);

  const page = () => {
    switch (view) {
      case '': case 'home': case 'join': case 'login': return <Dashboard />;
      case 'discover': return <Discover />;
      case 'messages': return <Messages with={arg} />;
      case 'events': return <Events open={arg} />;
      case 'notifications': return <Notifications />;
      case 'profile': return <Profile theme={theme} toggleTheme={toggleTheme} />;
      case 'settings': return <Settings theme={theme} toggleTheme={toggleTheme} onLogout={logout} onLeft={() => leave('Your account has been deleted.')} />;
      case 'circle': return <CircleHub key={arg} name={arg || 'General'} />;
      case 'user': return arg === me.id ? <Profile theme={theme} toggleTheme={toggleTheme} /> : <Person key={arg} id={arg} />;
      case 'post': return <PostPage key={arg} id={arg} />;
      case 'admin': if (me.isAdmin) return <Admin />; break;
      case 'help': return <HelpCenter />;
      case 'how': return <HowItWorks />;
      case 'about': case 'privacy': case 'terms': return <InfoPage type={view} />;
    }
    return <EmptyState icon={<Plus size={28} className="rotate-45" />} title="This page does not exist" description="The link may be old or mistyped." action={<Button onClick={() => go('home')}>Go home</Button>} />;
  };
  const at = (['', 'join', 'login'] as View[]).includes(view) ? 'home' : view;
  return shell(
    <AppContext value={state}>
      <div className="flex min-h-dvh">
        <Sidebar view={at} me={me} friends={friends} counts={counts} theme={theme} toggleTheme={toggleTheme} onSearch={() => setSearch(true)} onLogout={logout} />
        <div className="min-w-0 flex-1">
          <MobileHeader me={me} counts={counts} onSearch={() => setSearch(true)} />
          <main className={at === 'messages' ? '' : 'pb-24 lg:pb-8'}>{page()}</main>
        </div>
        <BottomNav view={at} counts={counts} />
      </div>
      {at !== 'messages' && <ScrollToTop />}
      {search && <SearchPalette onClose={() => setSearch(false)} />}
      {coins && <CoinsModal onClose={() => setCoins(false)} />}
      {report && <ReportModal kind={report.kind} id={report.id} onClose={() => setReport(null)} />}
    </AppContext>,
  );
}
