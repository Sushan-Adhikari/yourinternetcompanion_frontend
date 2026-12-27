import { Search } from 'lucide-react';
import { useState } from 'react';
import { Plain } from '../components/Plain';
import { address } from '../lib/app';
import { isLocal } from '../services/client';

const ANSWERS: [string, string][] = [
  ['How does the matching work?', 'It compares the hobbies you picked with those of everybody else. How much two hobbies have in common was learned from a survey in which 1,010 young people rated 32 hobbies. So two people can match well without picking the same things. An 80% match means you two are more alike than 80 of 100 random pairs from that survey. Your messages, posts and pictures are never used.'],
  ['Who are the sample people?', 'Invented profiles, marked with the word Sample, so the site is not empty when you try it. They accept every request, and a program writes their replies.'],
  ['How do I talk to a real person here?', 'Not yet. This is a demo without a server, so everything stays in your browser and friends on other devices cannot see you. You can play both people yourself: open Messages, follow the link to a new tab, and make another account there.'],
  ['What are coins for?', 'You can give them to somebody whose post you liked, or spend 50 to keep your own post at the top for a day. You start with 50 and can collect 20 every day. They cannot be bought or sold.'],
  ['How do I get the verified badge?', 'Open Settings and send a short note. The people who run the site decide. No documents are needed.'],
  ['Can I make my own circle?', 'Not yet. There are ten circles, and you can use #tags inside them for smaller topics.'],
  ['I forgot my password.', 'Use the recovery code you were given when you signed up. Choose “I forgot my password” on the sign-in page.'],
  ['How do I delete my account?', 'Open Settings, then Delete account. Everything you wrote is removed at once.'],
];
export const HelpCenter = () => {
  const [q, setQ] = useState(''), words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const all: [string, string][] = isLocal() ? ANSWERS : ANSWERS.map(([a, b]) => (a.startsWith('How do I talk') ? [a, 'Open your profile and press Invite a friend. The link leads to your profile, and they can connect with you as soon as they have an account. If they already have one, find them with Search.'] : [a, b]));
  const shown = all.filter(([a, b]) => words.every(w => `${a} ${b}`.toLowerCase().includes(w)));
  return (
    <Plain><h1 className="mb-5 text-4xl font-extrabold tracking-tight">Help</h1>
      <div className="relative mb-8"><Search size={20} className="absolute left-3.5 top-3 text-slate-400" /><input aria-label="Search for answers" placeholder="Search for answers" className="field pl-11" value={q} onChange={e => setQ(e.target.value)} /></div>
      {shown.map(([a, b]) => <details key={a} open={!!q || undefined} className="border-t border-slate-200 py-4 dark:border-slate-800"><summary className="cursor-pointer text-lg font-bold text-slate-900 dark:text-white">{a}</summary><p className="mt-3 leading-relaxed">{b}</p></details>)}
      {!shown.length && <p>No answer has those words in it.</p>}
      <p className="mt-10">More about the matching, the messages and the server is in <a className="link" href={address('how')}>how it works</a>.</p>
      <p className="mt-3">Something wrong or missing? <a className="link" href="https://github.com/Sushan-Adhikari/yourinternetcompanion_frontend/issues">Open an issue on GitHub</a>.</p></Plain>
  );
};
