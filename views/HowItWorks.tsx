import { useMemo, useState, type ReactNode } from 'react';
import { HOBBIES, matchPercent, model, suggest } from 'yourinternetcompanion-backend';
import people from 'yourinternetcompanion-backend/people.json';
import { Honeycomb } from '../components/Honeycomb';
import { Plain } from '../components/Plain';
import { readPicks } from '../lib/picks';

const CELLS = [20, 27, 18, 10, 31, 21, 16, 19, 4, 1, 28].map(i => HOBBIES[i]);
const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="mt-14 space-y-4 leading-relaxed"><h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>{children}</section>;
const Sum = ({ children }: { children: ReactNode }) => <math display="block" className="w-fit max-w-full overflow-x-auto overflow-y-hidden py-1 text-xl text-slate-900 dark:text-white">{children}</math>;
const share = (v: number) => `${Math.round(v * 100)}%`;
const T = 'fill-slate-900 text-[14px] font-medium [text-anchor:middle] dark:fill-white', L = 'fill-none stroke-slate-400 [stroke-width:1.6] dark:stroke-slate-500';
const Hex = ({ x, y, w, children, on }: { x: number; y: number; w: number; children: string; on?: boolean }) => <g><path d={`M${x - w / 2} ${y}l14 -19h${w - 28}l14 19l-14 19h${28 - w}z`} strokeLinejoin="round" className={`stroke-[5] ${on ? 'fill-honey-400 stroke-honey-400' : 'fill-indigo-100 stroke-indigo-100 dark:fill-indigo-900 dark:stroke-indigo-900'}`} /><text x={x} y={y + 5} className={on ? `${T} dark:fill-honey-900` : T}>{children}</text></g>;
const Person = ({ x, y, name }: { x: number; y: number; name: string }) => <g><path className={L} d={`M${x} ${y + 8}v24M${x - 14} ${y + 16}h28M${x} ${y + 32}l-11 18M${x} ${y + 32}l11 18`} /><circle className={L} cx={x} cy={y} r="8" /><text x={x} y={y + 68} className={T}>{name}</text></g>;

const UseCases = () => (
  <svg viewBox="0 0 360 360" className="mx-auto w-full max-w-md" role="img" aria-label="Use cases. A visitor tries the matching and makes an account. A member connects with people, chats live, joins circles and events, and reports a post. A moderator looks at reports.">
    <path className={L} d="M54 62L98 40M54 68L98 92M54 206L98 144M54 212L98 196M54 218L98 248M54 224L98 300M306 292L262 300M306 298L262 340" />
    {['Try the matching', 'Make an account', 'Connect and chat', 'Circles and events', 'Post and vote', 'Report a post', 'Act on a report'].map((t, i) => <Hex key={t} x={180} y={30 + i * 50} w={168}>{t}</Hex>)}
    <Person x={32} y={46} name="Visitor" /><Person x={32} y={190} name="Member" /><Person x={328} y={274} name="Admin" />
  </svg>);

/** Popularity plus what every pick adds, for the hobby that the picks raise most. Suggestions go by the total, so popular hobbies often come first there. */
function Calculator() {
  const [picks, setPicks] = useState(() => { const p = readPicks().filter(h => CELLS.some(c => c.hobby === h)); return p.length ? p : [20, 18, 21]; });
  const toggle = (h: number) => setPicks(picks.includes(h) ? picks.filter(x => x !== h) : [...picks, h]);
  const rise = (j: number) => picks.reduce((s, i) => s + model.link[i][j], 0);
  const best = picks.length ? HOBBIES.filter(h => !picks.includes(h.hobby!)).sort((a, b) => rise(b.hobby!) - rise(a.hobby!))[0] : undefined, person = people[0];
  const first = picks.length ? suggest(picks, 1)[0]?.interest : undefined;
  const parts = best && [{ name: 'Everybody', v: model.popularity[best.hobby!] }, ...picks.map(i => ({ name: HOBBIES[i].name, v: model.link[i][best.hobby!] })).sort((a, b) => b.v - a.v)];
  const total = parts?.reduce((s, p) => s + p.v, 0) ?? 0;
  let at = 0;
  return (
    <div className="card grid items-center gap-6 p-5 sm:grid-cols-2 sm:p-6">
      <Honeycomb hobbies={CELLS} picked={picks} onToggle={toggle} />
      <div aria-live="polite">{parts ? <>
        <h3 className="text-lg font-bold">Would you like {best.name.toLowerCase()}?</h3>
        <ul className="mt-3 space-y-2 text-sm">{parts.map((p, i) => {
          const from = Math.min(at, at + p.v); at += p.v;
          return <li key={p.name}><span className="flex justify-between"><span>{p.name}</span><span className="tabular-nums">{i > 0 && (p.v < 0 ? '−' : '+')}{(Math.abs(p.v) * 100).toFixed(1)}</span></span><span className="relative mt-1 block h-2.5 rounded bg-slate-100 dark:bg-slate-800"><span className={`absolute inset-y-0 rounded ${i === 0 ? 'bg-slate-400' : p.v < 0 ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ left: `${Math.max(0, from) * 100}%`, width: `${Math.max(0.6, Math.abs(p.v) * 100)}%` }} /></span></li>;
        })}</ul>
        <p className="mt-4 flex justify-between border-t border-slate-200 pt-3 font-bold text-slate-900 dark:border-slate-700 dark:text-white"><span>Estimated chance</span><span>{share(Math.min(1, total))}</span></p>
        <p className="muted mt-3 text-sm">Of all hobbies, your picks raise this one most. {first && first !== best && <>The app would still suggest {first.name.toLowerCase()} first, because the total is higher. </>}With {person.name}, who likes {person.picks.map(h => HOBBIES[h].name.toLowerCase()).join(', ')}, your match is {matchPercent(picks, person.picks)}%.</p></> : <p className="muted">Pick a hobby.</p>}</div>
    </div>);
}

const Range = ({ name, mean, ci, ours }: { name: string; mean: number; ci: [number, number]; ours?: boolean }) => (
  <li className="grid grid-cols-[1fr_auto] gap-x-4 text-sm"><span className={ours ? 'font-bold text-slate-900 dark:text-white' : ''}>{name}</span><span className="font-bold tabular-nums text-slate-900 dark:text-white">{(mean * 100).toFixed(1)}%</span>
    <span className="relative col-span-2 mt-1 block h-5 rounded bg-slate-100 dark:bg-slate-800"><span className={`absolute inset-y-0 left-0 rounded ${ours ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-slate-400 dark:bg-slate-600'}`} style={{ width: `${mean * 100}%` }} /><span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-honey-400" style={{ left: `${ci[0] * 100}%`, width: `${(ci[1] - ci[0]) * 100}%` }} /></span></li>);

const Steps = ({ steps }: { steps: [string, string][] }) => (
  <ol className="space-y-0">{steps.map(([t, d], i) => <li key={t} className="flex gap-4"><span className="flex flex-col items-center"><span className="hex flex h-10 w-9 shrink-0 items-center justify-center bg-indigo-600 text-sm font-bold text-white">{i + 1}</span>{i < steps.length - 1 && <span className="w-0.5 flex-1 bg-indigo-200 dark:bg-indigo-800" />}</span><span className="pb-5 pt-1.5"><b className="block text-slate-900 dark:text-white">{t}</b>{d}</span></li>)}</ol>);

export function HowItWorks() {
  const pairs = useMemo(() => model.link.flatMap((r, i) => r.map((v, j) => ({ i, j, v }))).sort((a, b) => b.v - a.v).filter((p, n, all) => !all.slice(0, n).some(q => q.i === p.j && q.j === p.i)).slice(0, 4), []);
  return (
    <Plain>
      <h1 className="text-4xl font-extrabold tracking-tight">How it works</h1>
      <p className="mt-4 text-lg leading-relaxed">It is easier to talk to a stranger when you already know what you both like. So the app does one thing first: it finds people with a taste like yours. Everything else helps you to start talking and keep talking.</p>
      <UseCases />

      <Part title="Hobbies belong together">
        <p>Two people can fit well without one hobby in common. Someone who paints and someone who loves the theatre have more to talk about than their lists show. To know which hobbies go together, the app learned from a survey in which 1,010 young people rated 32 of them. The strongest links it found:</p>
        <ul className="grid gap-2 sm:grid-cols-2">{pairs.map(p => <li key={`${p.i}-${p.j}`} className="rounded-xl bg-indigo-50 px-4 py-2.5 font-medium text-indigo-900 dark:bg-indigo-950 dark:text-indigo-100">{HOBBIES[p.i].name} and {HOBBIES[p.j].name.toLowerCase()}</li>)}</ul>
      </Part>

      <Part title="Try the calculation">
        <p>The chance that you like a hobby starts with how many people like it at all. Then each of your picks moves it up or down.</p>
        <Calculator />
        <Sum><mtext>chance</mtext><mo stretchy="false">(</mo><mi>j</mi><mo stretchy="false">)</mo><mo>=</mo><msub><mi>p</mi><mi>j</mi></msub><mo>+</mo><munder><mo>∑</mo><mrow><mi>i</mi><mo>∈</mo><mtext>picks</mtext></mrow></munder><msub><mi>B</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub></Sum>
        <p>Here <i>p</i> is the share of people who like hobby <i>j</i>, and <i>B</i> is a table with 32 rows and 32 columns that says how much hobby <i>i</i> speaks for hobby <i>j</i>.</p>
      </Part>

      <Part title="Where the table comes from">
        <p>Write the survey as a table <i>X</i> with a row for each person and a column for each hobby, and take away the average of each column. We look for the <i>B</i> that can rebuild everyone’s likes from their other likes:</p>
        <Sum><munder><mi>min</mi><mi>B</mi></munder><msup><mrow><mo>‖</mo><mi>X</mi><mo>−</mo><mi>X</mi><mi>B</mi><mo>‖</mo></mrow><mn>2</mn></msup><mo>+</mo><mi>λ</mi><msup><mrow><mo>‖</mo><mi>B</mi><mo>‖</mo></mrow><mn>2</mn></msup></Sum>
        <p>No hobby may explain itself, so the diagonal of <i>B</i> has to be zero. The second part keeps the numbers small, so that chance pairs in a small survey do not count much. The best strength was λ = {model.lambda}. This has an exact answer, with one matrix to invert:</p>
        <Sum><mi>P</mi><mo>=</mo><msup><mrow><mo stretchy="false">(</mo><msup><mi>X</mi><mi>T</mi></msup><mi>X</mi><mo>+</mo><mi>λ</mi><mi>I</mi><mo stretchy="false">)</mo></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msup><mo>,</mo><mspace width="0.8em" /><msub><mi>B</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><mo>=</mo><mo>−</mo><mfrac><msub><mi>P</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub><msub><mi>P</mi><mrow><mi>j</mi><mi>j</mi></mrow></msub></mfrac></Sum>
        <p>The method is called <a className="link" href="https://arxiv.org/abs/1905.03375">EASE</a>. It needs no graphics card, and the code is about 80 lines long.</p>
      </Part>

      <Part title="From two lists to one percentage">
        <Steps steps={[
          ['Turn your picks into a taste', 'A list of 32 numbers. A hobby you picked counts more if it is rare, and one you did not pick counts by how much your picks speak for it.'],
          ['Compare the directions', 'Two tastes are two arrows in a space with 32 dimensions. The cosine of the angle between them is 1 if they point the same way and 0 if they have nothing to do with each other.'],
          ['Compare with strangers', 'A cosine of 0.3 means nothing to most people. So the app looks at how alike random pairs from the survey are. A match of 80% is more alike than 80 of 100 such pairs.'],
        ]} />
        <Sum><mi>cos</mi><mo stretchy="false">(</mo><mi>a</mi><mo>,</mo><mi>b</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>a</mi><mo>⋅</mo><mi>b</mi></mrow><mrow><mo>‖</mo><mi>a</mi><mo>‖</mo><mo>‖</mo><mi>b</mi><mo>‖</mo></mrow></mfrac></Sum>
      </Part>

      <Part title="Does it help?">
        <p>I kept 169 people away from the learning. The app saw five hobbies of each one and suggested five more. So many of the suggestions were things they really like:</p>
        <ul className="space-y-3">
          <Range name="Random hobbies" mean={0.2868} ci={[0.2669, 0.3071]} /><Range name="The most popular ones" mean={0.5703} ci={[0.54, 0.6014]} /><Range name="This app" mean={0.6087} ci={[0.5807, 0.6364]} ours />
        </ul>
        <p>The yellow line shows how far the number could move with other people. Person by person, the app is 3.8 points better than just naming popular hobbies, with a range of 2.1 to 5.6. That is a real gain, and a small one.</p>
      </Part>

      <Part title="What happens to a message">
        <Steps steps={[
          ['You press send', 'The page sends the text over HTTPS with your session.'],
          ['The server checks it', 'Are you signed in? Has the other person blocked you? Did you send too many in the last minute?'],
          ['It is saved', 'All data is in one place that handles one request at a time, so two people can never change the same thing at once.'],
          ['It is pushed', 'The other page holds a WebSocket open, a line that stays connected. The message arrives without asking for it.'],
          ['It is seen', 'When the chat is on their screen, the same way back brings you the seen mark.'],
        ]} />
        <p>Passwords never travel. Your browser mixes yours with your username and scrambles it 210,000 times (PBKDF2). It sends only the result, and the server keeps a salted fingerprint of that. Someone who steals the database would need a lot of time for every single guess.</p>
      </Part>

      <Part title="How it is built">
        <svg viewBox="0 0 360 250" className="mx-auto w-full max-w-md" role="img" aria-label="The React pages talk to the server through HTTP and WebSocket. Both the server and the demo in the browser use the same rules. The server stores in SQLite, the demo in the browser.">
          <path className={L} d="M180 42L95 82M180 42L265 82M95 122V146M265 122V146M95 186V206M265 186V206" />
          <Hex x={180} y={24} w={150}>Pages in React</Hex><Hex x={95} y={102} w={168}>Server, live</Hex><Hex x={265} y={102} w={168}>Demo, no server</Hex><Hex x={95} y={166} w={168} on>The same rules</Hex><Hex x={265} y={166} w={168} on>The same rules</Hex><Hex x={95} y={226} w={168}>SQLite database</Hex><Hex x={265} y={226} w={168}>This browser</Hex>
        </svg>
        <p>The rules, such as who may read what, are in one file that does not know where it runs. The server gives it a database, and the demo gives it the storage of your browser. The same tests run on both.</p>
      </Part>

      <Part title="Limits and next steps">
        <ul className="list-disc space-y-2 pl-5">
          <li><b>The survey is narrow.</b> Everybody in it was 15 to 30 years old and from Slovakia, in 2013. People in Nepal may like other things together. Learning from connections that people really make here would be better, if they agree to it.</li>
          <li><b>A similar taste is not a friendship.</b> I tested whether people like the same things, not whether they get along.</li>
          <li><b>Messages are not end-to-end encrypted.</b> Whoever runs the server could read them.</li>
          <li><b>One place for all data</b> is simple and safe for a small community. A large one would need to be split, for example by circle.</li>
        </ul>
        <p>The code of the <a className="link" href="https://github.com/Sushan-Adhikari/yourinternetcompanion_frontend">app</a> and the <a className="link" href="https://github.com/Sushan-Adhikari/yourinternetcompanion_backend">server</a> is open.</p>
      </Part>
    </Plain>);
}
