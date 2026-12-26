import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

export const ScrollToTop = () => {
  const [show, setShow] = useState(false);
  useEffect(() => { const f = () => setShow(scrollY > 900); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return show ? <button type="button" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} className="card fixed bottom-24 left-4 z-30 p-3 text-slate-600 shadow-lg hover:text-indigo-600 lg:bottom-8 lg:left-auto lg:right-8 dark:text-slate-300"><ArrowUp size={22} /></button> : null;
};
