import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

export type ToastType = 'success' | 'error' | 'info';
export interface ToastState { message: string; type: ToastType; id: number }
const ICONS = { success: <CheckCircle size={20} className="shrink-0 text-emerald-400" />, error: <AlertCircle size={20} className="shrink-0" />, info: <Info size={20} className="shrink-0 text-indigo-300" /> };

export const Toast = ({ toast, onClose }: { toast: ToastState | null; onClose: () => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!toast) return;
    ref.current?.showPopover?.(); // above any open dialog
    const t = setTimeout(onClose, toast.type === 'error' ? 6000 : 3500);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  return (
    <div role="status">
      {toast && (
        <div key={toast.id} ref={ref} popover="manual" className={`inset-auto bottom-24 left-1/2 m-0 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl border-0 p-0 shadow-xl lg:bottom-8 ${toast.type === 'error' ? 'bg-red-600' : 'bg-slate-900 dark:bg-slate-700'} text-white`}>
          <div className="flex items-center gap-3 py-3 pl-5 pr-3">
            {ICONS[toast.type]}<span className="text-sm font-medium">{toast.message}</span>
            <button type="button" onClick={onClose} aria-label="Close message" className="rounded-lg p-1.5 hover:bg-white/15"><X size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
};
