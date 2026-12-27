import { useMemo, useState } from 'react';
import { CIRCLES, HOBBIES, matchPercent, suggest } from 'yourinternetcompanion-backend';
import people from 'yourinternetcompanion-backend/people.json';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { CircleIcon } from '../components/CircleIcon';
import { Footer } from '../components/Footer';
import { Honeycomb } from '../components/Honeycomb';
import { Logo, Wordmark } from '../components/Logo';
import { address, go } from '../lib/app';
import { keepPicks, readPicks } from '../lib/picks';

// the order that makes the first rows of the honeycomb varied
const ORDER = [20, 27, 18, 10, 31, 21, 25, 16, 6, 19, 24, 4, 1, 28, 30, 12, 0, 15, 22, 11, 26, 3, 8, 23, 5, 9, 7, 29];
const CELLS = ORDER.map(i => HOBBIES[i]);

export const Landing = () => {
  const [picked, setPicked] = useState(() => { const p = readPicks(); return p.length ? p : [20, 18, 21]; });
  const toggle = (h: number) => { const next = picked.includes(h) ? picked.filter(x => x !== h) : [...picked, h]; setPicked(next); keepPicks(next); };
  const matches = useMemo(() => (picked.length ? people.map(p => ({ ...p, score: matchPercent(picked, p.picks) ?? 0 })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 3) : []), [picked]);
  const ideas = useMemo(() => suggest(picked, 3), [picked]);
  const join = () => { keepPicks(picked); go('join'); };
  return (
    <div className="flex min-h-dvh flex-col bg-white dark:bg-slate-950">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 md:px-8">
        <span className="flex items-center gap-2.5"><Logo size={44} /><Wordmark /></span>
        <span className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => go('login')}>Sign in</Button><Button size="sm" onClick={join}>Join</Button></span>
      </header>
      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-6 px-4 pb-16 pt-4 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pt-8">
          <div className="lg:self-end">
            <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">Find your people, fuel your passion.</h1>
            <p className="mt-5 max-w-md text-lg [text-wrap:balance]">Pick the things you enjoy. The names change as you do.</p>
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1"><Honeycomb hobbies={CELLS} picked={picked} onToggle={toggle} /></div>
          <div className="lg:self-start">
            <div className="mb-7 min-h-[17.5rem]" aria-live="polite">
              {matches.length ? <ul className="space-y-2.5">{matches.map(p => {
                const both = p.picks.filter(h => picked.includes(h)).map(h => HOBBIES[h].name);
                return <li key={p.name} className="flex items-center gap-4 rounded-2xl bg-slate-50 p-3 pr-5 dark:bg-slate-900"><Avatar person={{ name: p.name, avatar: '' }} size="lg" /><span className="min-w-0 flex-1"><span className="block font-bold text-slate-900 dark:text-white">{p.name}, {p.town}</span><span className="muted block truncate text-sm">{both.length ? both.join(', ') : p.picks.slice(0, 3).map(h => HOBBIES[h].name).join(', ')}</span></span><span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-300">{p.score}%</span></li>;
              })}</ul> : <p className="muted rounded-2xl bg-slate-50 p-6 dark:bg-slate-900">Choose a hobby to see who you match with.</p>}
              {ideas.length > 0 && picked.length > 0 && <p className="mt-4 text-sm">People like you also enjoy {ideas.map((x, i) => <span key={x.interest.id}>{i > 0 && (i === ideas.length - 1 ? ' and ' : ', ')}<button type="button" className="link" onClick={() => toggle(x.interest.hobby!)}>{x.interest.name.toLowerCase()}</button></span>)}.</p>}
            </div>
            <Button size="lg" onClick={join} disabled={picked.length < 1}>Join with these hobbies</Button>
            <p className="muted mt-4 max-w-md text-sm">These are sample people. The matching is real: it was learned from a survey in which 1,010 young people rated their hobbies. <a className="link" href={address('how')}>See how it works</a></p>
          </div>
        </section>
        <section className="bg-slate-50 py-16 dark:bg-slate-900">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <h2 className="max-w-lg text-3xl font-extrabold">Ten circles, one for most of what you like</h2>
            <div className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {Object.entries(CIRCLES).map(([name, about]) => <div key={name} className="flex items-center gap-4"><CircleIcon name={name} /><div><h3 className="font-bold">{name}</h3><p className="muted text-sm">{about}</p></div></div>)}
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-3 md:px-8">
          {[['Talk to one person', 'Messages arrive the moment they are sent, and you can see when they have been read.'], ['Meet in real life', 'Join a photo walk or a coding evening, or host your own meetup.'], ['Leave whenever you like', 'No email address, no adverts. Delete your account and everything you wrote goes with it.']].map(([t, d]) => <div key={t}><h3 className="text-xl font-bold">{t}</h3><p className="mt-2">{d}</p></div>)}
        </section>
      </main>
      <Footer />
    </div>
  );
};
