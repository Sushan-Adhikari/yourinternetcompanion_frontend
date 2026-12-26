export const Logo = ({ size = 40 }: { size?: number }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className="shrink-0"><g strokeLinejoin="round" strokeWidth="7">
    <path d="M23 9.5 37.7 18v17L23 43.5 8.300 35V18z" className="fill-indigo-600 stroke-indigo-600 dark:fill-indigo-500 dark:stroke-indigo-500" />
    <path d="M42.500 26.500 55.500 34v15l-13 7.500-13-7.500V34z" className="fill-honey-400 stroke-white dark:stroke-slate-900" />
  </g></svg>
);
export const Wordmark = () => <span className="text-lg font-extrabold leading-[1.1] tracking-tight text-slate-900 dark:text-white">YourInternet<br />Companion</span>;
