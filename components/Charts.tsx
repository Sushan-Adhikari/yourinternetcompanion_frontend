import type { Stats } from '../types';
import { dayName, fullDay } from '../lib/format';

/** The seven days so far, as bars with their numbers. */
export const WeekBars = ({ days }: { days: Stats['days'] }) => {
  const most = Math.max(...days.map(d => d.actions), 1), at = (d: string) => new Date(`${d}T12:00`).getTime();
  return <ol className="flex h-44 items-end gap-2">{days.map(d => <li key={d.day} title={fullDay(at(d.day))} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 text-sm"><span className="font-semibold text-slate-900 dark:text-white">{d.actions || ''}</span><span className="w-full max-w-12 rounded-t-md bg-indigo-600 dark:bg-indigo-400" style={{ height: `${Math.max(1.5, (d.actions / most) * 72)}%`, opacity: d.actions ? 1 : 0.25 }} /><span className="muted">{dayName(at(d.day))}</span></li>)}</ol>;
};

/** One hexagon for each hobby, grouped by the kind of hobby. */
export const Footprint = ({ interests }: { interests: Stats['interests'] }) => <ul className="space-y-1.5">{interests.map(i => <li key={i.name} className="flex items-center gap-3 text-sm"><span className="w-20 shrink-0 font-medium">{i.name}</span><span className="flex flex-wrap gap-0.5" aria-hidden="true">{Array.from({ length: i.value }, (_, k) => <span key={k} className="hex h-6 w-[1.35rem] bg-indigo-500 dark:bg-indigo-400" />)}</span><span className="muted">{i.value}</span></li>)}</ul>;
