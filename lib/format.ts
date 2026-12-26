import type { Language } from '../types';

let locale: string = 'en-US';
export const setLocale = (l: Language) => { locale = l; document.documentElement.lang = l; };

const MINUTE = 60e3, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
export function ago(t: number) {
  const d = Date.now() - t, f = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' });
  if (d < MINUTE) return f.format(0, 'second');
  if (d < HOUR) return f.format(-Math.floor(d / MINUTE), 'minute');
  if (d < DAY) return f.format(-Math.floor(d / HOUR), 'hour');
  if (d < 7 * DAY) return f.format(-Math.floor(d / DAY), 'day');
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(t);
}
const date = (o: Intl.DateTimeFormatOptions) => (t: number) => new Intl.DateTimeFormat(locale, o).format(t);
export const clock = date({ hour: 'numeric', minute: '2-digit' });
export const when = date({ weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const month = date({ month: 'long', year: 'numeric' });
export const dayName = date({ weekday: 'short' });
export const fullDay = date({ weekday: 'long', day: 'numeric', month: 'long' });
export const people = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString(locale)} ${n === 1 ? one : many}`;
export const first = (name: string) => name.split(' ')[0];
export const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'; };
