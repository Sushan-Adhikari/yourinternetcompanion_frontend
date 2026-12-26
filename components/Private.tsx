import { isLocal } from '../services/client';

/** Shown where it matters that this copy has no server behind it. */
export const Private = () => (isLocal() ? <p className="rounded-xl bg-honey-50 px-4 py-3 text-sm text-honey-900 dark:bg-honey-900/50 dark:text-honey-100">This copy keeps everything in your browser. To chat between two people, <a className="font-semibold underline underline-offset-4" href="?guest#/join" target="_blank" rel="noopener">open a second tab as somebody else</a>.</p> : null);
