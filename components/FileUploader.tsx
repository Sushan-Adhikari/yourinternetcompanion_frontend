import { ImagePlus, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { shrink } from '../lib/picture';

export const FileUploader = ({ value, onChange, label = 'Choose a picture' }: { value: string; onChange: (dataUrl: string) => void; label?: string }) => {
  const input = useRef<HTMLInputElement>(null), [error, setError] = useState(''), [over, setOver] = useState(false), [busy, setBusy] = useState(false);
  const take = async (f?: File) => { if (!f) return; setError(''); setBusy(true); try { onChange(await shrink(f, 1000)); } catch (e) { setError((e as Error).message); } setBusy(false); };
  return (
    <div>
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label={label} onChange={e => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      {value
        ? <div className="relative overflow-hidden rounded-xl"><img src={value} alt="The picture you chose" className="max-h-72 w-full object-cover" /><button type="button" aria-label="Remove picture" onClick={() => onChange('')} className="absolute right-2 top-2 rounded-lg bg-slate-950/70 p-2 text-white hover:bg-red-600"><X size={18} /></button></div>
        : <button type="button" onClick={() => input.current!.click()} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files[0]); }}
            className={`flex w-full items-center justify-center gap-2.5 rounded-xl border border-dashed px-4 py-5 text-sm font-semibold ${over ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950' : 'border-slate-300 hover:border-indigo-400 dark:border-slate-700'}`}><ImagePlus size={20} className="text-indigo-500" />{busy ? 'Opening…' : label}</button>}
      {error && <p role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};
