import type { ReactNode } from 'react';
import { address } from '../lib/app';
import { signedIn } from '../services/client';
import { Footer } from './Footer';
import { Logo, Wordmark } from './Logo';

/** The frame for pages anybody can read. Signed-in people see them inside the app, so the top is left out. */
export const Plain = ({ children }: { children: ReactNode }) => signedIn() ? <div className="page max-w-3xl">{children}</div> : (
  <div className="flex min-h-dvh flex-col"><header className="mx-auto w-full max-w-3xl px-4 py-5"><a href={address('')} className="inline-flex items-center gap-2.5"><Logo size={44} /><Wordmark /></a></header><main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-4">{children}</main><Footer /></div>
);
