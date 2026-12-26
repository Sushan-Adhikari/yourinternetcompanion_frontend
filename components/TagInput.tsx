import { Plus, X } from 'lucide-react';
import { useId, useState } from 'react';
import { HOBBIES } from 'yourinternetcompanion-backend';
import type { Interest } from '../types';

const SORTED = [...HOBBIES].sort((a, b) => a.name.localeCompare(b.name));
/** Pick hobbies from the list used for matching, and add tags of your own. */
export const TagInput = ({ interests, onChange }: { interests: Interest[]; onChange: (interests: Interest[]) => void }) => {
  const [text, setText] = useState(''), id = useId(), tags = interests.filter(i => i.hobby === undefined), has = (h: Interest) => interests.some(i => i.hobby === h.hobby);
  const toggle = (h: Interest) => onChange(has(h) ? interests.filter(i => i.hobby !== h.hobby) : [...interests, h]);
  const add = () => {
    const name = text.trim().replace(/\s+/g, ' '), known = HOBBIES.find(h => h.name.toLowerCase() === name.toLowerCase());
    if (known ? !has(known) : name && !interests.some(i => i.name.toLowerCase() === name.toLowerCase())) onChange([...interests, known ?? { id: `t-${name.toLowerCase()}`, name }]);
    setText('');
  };
  return (
    <div>
      <div role="group" aria-label="Hobbies" className="flex flex-wrap gap-2">{SORTED.map(h => <button key={h.id} type="button" aria-pressed={has(h)} onClick={() => toggle(h)} className={`chip ${has(h) ? 'on' : ''}`}>{h.name}</button>)}</div>
      <label className="label mt-5" htmlFor={id}>Something else?</label>
      <div className="flex gap-2">
        <input id={id} className="field" maxLength={30} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} placeholder="Pottery, trail running…" />
        <button type="button" onClick={add} disabled={!text.trim()} aria-label="Add tag" className="rounded-xl border border-slate-300 px-4 text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><Plus size={20} /></button>
      </div>
      <p className="muted mt-1.5 text-sm">Your own tags show on your profile. Matching uses the hobbies above.</p>
      {tags.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{tags.map(t => <span key={t.id} className="chip on">{t.name}<button type="button" aria-label={`Remove ${t.name}`} onClick={() => onChange(interests.filter(i => i !== t))} className="-mr-1 rounded-full p-0.5 hover:bg-white/20"><X size={14} /></button></span>)}</div>}
    </div>
  );
};
