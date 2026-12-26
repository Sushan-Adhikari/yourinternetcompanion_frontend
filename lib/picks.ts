// The hobbies somebody tried on the front page, kept until they sign up so they need not pick them again.
const KEY = 'yic.picks';
export const readPicks = (): number[] => { try { const v: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter(n => Number.isInteger(n) && n >= 0 && n < 32) : []; } catch { return []; } };
export const keepPicks = (p: number[]) => { try { sessionStorage.setItem(KEY, JSON.stringify(p)); } catch { /* not kept */ } };
