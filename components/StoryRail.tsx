import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { address, useApp, useData, useTry } from '../lib/app';
import { ago, first } from '../lib/format';
import { api } from '../services/api';
import { picture } from '../services/client';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { FileUploader } from './FileUploader';
import { Modal } from './Modal';

export const StoryRail = ({ pictures }: { pictures: boolean }) => {
  const { me, refreshMe } = useApp(), attempt = useTry(), { data: stories = [], reload } = useData(() => api.posts.getStories(), '', ['feed']);
  const [at, setAt] = useState<number | null>(null), [adding, setAdding] = useState(false), [image, setImage] = useState(''), [busy, setBusy] = useState(false), dialog = useRef<HTMLDialogElement>(null);
  const story = at === null ? undefined : stories[at], close = () => { setAt(null); void reload(); }, step = (n: number) => { const next = (at ?? 0) + n; if (stories[next]) setAt(next); else close(); };
  const latest = useRef(step); latest.current = step;
  useEffect(() => {
    if (!story) return;
    dialog.current?.showModal();
    void api.posts.seeStory(story.id).catch(() => {});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => latest.current(1), 6000);
    return () => clearTimeout(t);
  }, [story?.id]);
  return (
    <>
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
        {pictures && <button type="button" onClick={() => setAdding(true)} className="w-[4.5rem] shrink-0 text-center text-xs font-medium"><span className="relative mx-auto block h-[4.5rem] w-[4.5rem]"><span className="hex block h-full w-full bg-slate-300 p-[3px] dark:bg-slate-700"><span className="hex block h-full w-full bg-slate-50 p-[3px] dark:bg-slate-950"><Avatar person={me} size="full" className="h-full w-full [&>span]:text-lg" /></span></span><span className="absolute bottom-0 right-0 rounded-full border-2 border-slate-50 bg-indigo-600 p-1 text-white dark:border-slate-950"><Plus size={13} strokeWidth={3} /></span></span><span className="mt-1.5 block">Add story</span></button>}
        {stories.map((s, i) => <button key={s.id} type="button" onClick={() => setAt(i)} aria-label={`Story by ${s.author.name}${s.isSeen ? '' : ', new'}`} className="w-[4.5rem] shrink-0 text-center text-xs font-medium"><span className={`hex mx-auto block h-[4.5rem] w-[4.5rem] p-[4px] ${s.isSeen ? 'bg-slate-300 dark:bg-slate-700' : 'bg-honey-400'}`}><span className="hex block h-full w-full bg-slate-50 p-[3px] dark:bg-slate-950"><Avatar person={s.author} size="full" className="h-full w-full [&>span]:text-lg" /></span></span><span className="mt-1.5 block truncate">{first(s.author.name)}</span></button>)}
      </div>
      {story && (
        <dialog ref={dialog} aria-label={`Story by ${story.author.name}`} onCancel={e => { e.preventDefault(); close(); }} onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft' && at) step(-1); }} className="m-0 h-dvh max-h-none w-screen max-w-none bg-slate-950 p-0 text-white">
          <div className="relative mx-auto flex h-full max-w-lg flex-col">
            <div className="absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-slate-950 to-transparent p-4 pb-10">
              <div className="mb-3 flex gap-1.5" aria-hidden="true">{stories.map((s, i) => <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"><span key={`${s.id}${at}`} className="block h-full bg-white" style={i < at! ? {} : i > at! ? { width: 0 } : { animation: 'story 6s linear' }} /></span>)}</div>
              <div className="flex items-center gap-3"><Avatar person={story.author} size="sm" /><a href={address('user', story.author.id)} onClick={() => setAt(null)} className="font-bold hover:underline">{story.author.name}</a><span className="text-sm text-white/75">{ago(story.at)}</span><span className="ml-auto flex">{story.author.id === me.id && <button type="button" aria-label="Delete story" className="rounded-lg p-2 hover:bg-white/15" onClick={async () => { if (await attempt(() => api.posts.removeStory(story.id), 'Story deleted.')) close(); }}><Trash2 size={20} /></button>}<button type="button" aria-label="Close" className="rounded-lg p-2 hover:bg-white/15" onClick={close}><X size={22} /></button></span></div>
            </div>
            <img src={picture(story.image)} alt={`Picture shared by ${story.author.name}`} className="h-full w-full object-contain" />
            <button type="button" aria-label="Previous story" disabled={!at} onClick={() => step(-1)} className="absolute left-2 top-1/2 rounded-full bg-slate-950/50 p-2 hover:bg-slate-950/80 disabled:hidden"><ChevronLeft /></button>
            <button type="button" aria-label="Next story" onClick={() => step(1)} className="absolute right-2 top-1/2 rounded-full bg-slate-950/50 p-2 hover:bg-slate-950/80"><ChevronRight /></button>
          </div>
          <style>{'@keyframes story { from { width: 0 } to { width: 100% } }'}</style>
        </dialog>
      )}
      <Modal isOpen={adding} onClose={() => setAdding(false)} title="Add to your story" size="sm">
        <p className="mb-4">A picture that disappears after 24 hours.</p>
        <FileUploader value={image} onChange={setImage} />
        <div className="mt-5 flex justify-end"><Button disabled={!image} isLoading={busy} onClick={async () => { setBusy(true); if (await attempt(() => api.posts.addStory(image), 'Your story is up for 24 hours.')) { setAdding(false); setImage(''); void reload(); void refreshMe(); } setBusy(false); }}>Share story</Button></div>
      </Modal>
    </>
  );
};
