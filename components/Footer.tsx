import { address } from '../lib/app';
import { isLocal } from '../services/client';

export const Footer = () => (
  <footer className="border-t border-slate-200 dark:border-slate-800">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-6 text-sm md:px-8">
      <p className="muted">{isLocal() ? 'Demo without a server. Everything stays in your browser.' : 'Made by Sushan Adhikari.'}</p>
      <nav aria-label="About this site" className="flex flex-wrap gap-x-5 gap-y-2"><a className="hover:underline" href={address('about')}>About</a><a className="hover:underline" href={address('how')}>How it works</a><a className="hover:underline" href={address('help')}>Help</a><a className="hover:underline" href={address('privacy')}>Privacy</a><a className="hover:underline" href={address('terms')}>Terms</a><a className="hover:underline" href="https://github.com/Sushan-Adhikari/yourinternetcompanion_frontend">Source code</a></nav>
    </div>
  </footer>
);
