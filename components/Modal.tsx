import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';

interface ModalProps { isOpen: boolean; onClose: () => void; title: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' }
const SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };

/** Uses the browser's own dialog, which keeps the keyboard inside and closes on Escape. */
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => {
    if (!isOpen) return;
    const d = ref.current!, before = document.body.style.overflow;
    d.showModal(); document.body.style.overflow = 'hidden';
    return () => { d.close(); document.body.style.overflow = before; };
  }, [isOpen]);
  if (!isOpen) return null;
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={e => { e.preventDefault(); onClose(); }} onMouseDown={e => { if (e.target === ref.current) onClose(); }}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-700 shadow-2xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 ${SIZES[size]}`}>
      <div className="flex max-h-[90dvh] flex-col animate-in fade-in duration-200">
        <div className="flex shrink-0 items-center justify-between gap-4 px-6 pb-3 pt-5">
          <h2 id={id} className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><X size={20} /></button>
        </div>
        <div className="overflow-y-auto px-6 pb-6 pt-1">{children}</div>
      </div>
    </dialog>
  );
};

export const Confirm = ({ title, text, action, onConfirm, onClose, busy }: { title: string; text: string; action: string; onConfirm: () => void; onClose: () => void; busy?: boolean }) => (
  <Modal isOpen onClose={onClose} title={title} size="sm">
    <p className="mb-6">{text}</p>
    <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="danger" onClick={onConfirm} isLoading={busy}>{action}</Button></div>
  </Modal>
);
