import { useEffect, useRef } from 'react';

interface Turnstile { render: (box: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void }
const load = () => new Promise<Turnstile>((done, no) => {
  const w = window as unknown as { turnstile?: Turnstile };
  if (w.turnstile) return done(w.turnstile);
  const s = Object.assign(document.createElement('script'), { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', async: true });
  s.onload = () => (w.turnstile ? done(w.turnstile) : no(new Error('blocked')));
  s.onerror = () => { s.remove(); no(new Error('blocked')); };
  document.head.append(s);
});

/** Cloudflare's check that a person is there. It usually asks nothing. Give it a new `key` for a new check, because each one works once. */
export const Human = ({ siteKey, onToken, onFail }: { siteKey: string; onToken: (token: string) => void; onFail: () => void }) => {
  const box = useRef<HTMLDivElement>(null), tell = useRef({ onToken, onFail }); tell.current = { onToken, onFail };
  useEffect(() => {
    let gone = false, remove = () => {};
    load().then(t => {
      if (gone) return;
      const id = t.render(box.current!, {
        sitekey: siteKey, action: 'sign-up', size: 'flexible', theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        callback: (x: string) => tell.current.onToken(x), 'expired-callback': () => tell.current.onToken(''), 'error-callback': () => { tell.current.onFail(); return true; },
      });
      remove = () => t.remove(id);
    }, () => { if (!gone) tell.current.onFail(); });
    return () => { gone = true; remove(); };
  }, [siteKey]);
  return <div ref={box} className="min-h-[65px]" />;
};
