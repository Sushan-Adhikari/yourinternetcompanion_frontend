import { isLocal } from '../services/client';

/** Shown where it matters that no server is running behind this site. */
export const Private = () => (isLocal() ? <p className="rounded-xl bg-honey-50 px-4 py-3 text-sm text-honey-900 dark:bg-honey-900/50 dark:text-honey-100">This is a demo without a server. Everything stays in this browser, so the sample people answer you, but friends on other devices cannot. To see a chat between two people, <a className="font-semibold underline underline-offset-4" href="?guest#/join" target="_blank" rel="noopener">play the second person in a new tab</a>.</p> : null);
