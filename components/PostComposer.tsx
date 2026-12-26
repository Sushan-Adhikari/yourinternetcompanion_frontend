import { useState } from 'react';
import { CIRCLES } from 'yourinternetcompanion-backend';
import { useApp, useTry } from '../lib/app';
import { api } from '../services/api';
import type { Post } from '../types';
import { Button } from './Button';
import { FileUploader } from './FileUploader';
import { Modal } from './Modal';

export const PostComposer = ({ circle = 'General', placeholder, pictures, onClose, onPosted }: { circle?: string; placeholder: string; pictures: boolean; onClose: () => void; onPosted: (p: Post) => void }) => {
  const { refreshMe } = useApp(), attempt = useTry();
  const [text, setText] = useState(''), [where, setWhere] = useState(circle), [image, setImage] = useState(''), [poll, setPoll] = useState<{ question: string; options: string[] } | null>(null), [busy, setBusy] = useState(false);
  const ready = poll ? poll.question.trim() && poll.options.filter(o => o.trim()).length > 1 : text.trim() || image;
  const send = async () => {
    setBusy(true);
    const p = await attempt(() => api.posts.create({ content: text, circle: where, image: image || undefined, poll: poll ?? undefined }), 'Posted.');
    setBusy(false);
    if (p) { onPosted(p); onClose(); void refreshMe(); }
  };
  return (
    <Modal isOpen onClose={onClose} title="New post" size="lg">
      <label className="label" htmlFor="post-circle">Circle</label>
      <select id="post-circle" className="field mb-4" value={where} onChange={e => setWhere(e.target.value)}>{Object.keys(CIRCLES).map(c => <option key={c}>{c}</option>)}</select>
      <textarea aria-label="Your post" autoFocus className="field mb-4 h-32 resize-none text-lg" maxLength={1000} placeholder={placeholder} value={text} onChange={e => setText(e.target.value)} />
      {poll && (
        <div className="mb-4 space-y-2.5 rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
          <input aria-label="Question" placeholder="Your question" maxLength={120} className="field font-semibold" value={poll.question} onChange={e => setPoll({ ...poll, question: e.target.value })} />
          {poll.options.map((o, i) => <input key={i} aria-label={`Answer ${i + 1}`} placeholder={`Answer ${i + 1}`} maxLength={60} className="field py-2" value={o} onChange={e => setPoll({ ...poll, options: poll.options.map((x, j) => (j === i ? e.target.value : x)) })} />)}
          {poll.options.length < 6 && <button type="button" className="link text-sm" onClick={() => setPoll({ ...poll, options: [...poll.options, ''] })}>Add an answer</button>}
        </div>
      )}
      {pictures && <FileUploader value={image} onChange={setImage} label="Add a picture" />}
      <div className="mt-5 flex justify-between"><Button variant="ghost" onClick={() => setPoll(poll ? null : { question: '', options: ['', ''] })}>{poll ? 'Remove poll' : 'Add a poll'}</Button><Button onClick={send} disabled={!ready} isLoading={busy}>Post</Button></div>
    </Modal>
  );
};
