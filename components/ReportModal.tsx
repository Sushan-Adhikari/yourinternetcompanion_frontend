import { useState } from 'react';
import { useTry } from '../lib/app';
import { api } from '../services/api';
import { Button } from './Button';
import { Modal } from './Modal';

const REASONS = ['Spam or misleading', 'Harassment or bullying', 'Hate speech', 'Inappropriate content', 'Other'];
export const ReportModal = ({ kind, id, onClose }: { kind: 'post' | 'user'; id: string; onClose: () => void }) => {
  const attempt = useTry(), [reason, setReason] = useState(REASONS[0]), [more, setMore] = useState(''), [busy, setBusy] = useState(false);
  return (
    <Modal isOpen onClose={onClose} title={kind === 'post' ? 'Report this post' : 'Report this person'} size="sm">
      <p className="mb-4">The people who run this site will see your report. The person you report will not be told.</p>
      <label className="label" htmlFor="reason">Reason</label>
      <select id="reason" className="field mb-4" value={reason} onChange={e => setReason(e.target.value)}>{REASONS.map(r => <option key={r}>{r}</option>)}</select>
      <label className="label" htmlFor="more">Anything to add? (optional)</label>
      <textarea id="more" className="field mb-5 h-24 resize-none" maxLength={500} value={more} onChange={e => setMore(e.target.value)} />
      <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="danger" isLoading={busy} onClick={async () => { setBusy(true); if (await attempt(() => api.admin.report(kind, id, reason, more), 'Report sent. Thank you.')) onClose(); setBusy(false); }}>Send report</Button></div>
    </Modal>
  );
};
