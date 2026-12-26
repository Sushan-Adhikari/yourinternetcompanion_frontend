import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> { label: string; error?: string; hint?: string; icon?: ReactNode }
export const Input = ({ label, error, hint, icon, className = '', ...props }: InputProps) => {
  const id = useId(), note = error || hint;
  return (
    <div className="w-full">
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">{icon}</span>}
        <input id={id} aria-invalid={!!error} aria-describedby={note ? `${id}-note` : undefined} className={`field ${icon ? 'pl-11' : ''} ${error ? 'border-red-500 dark:border-red-500' : ''} ${className}`} {...props} />
      </div>
      {note && <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'text-red-600 dark:text-red-400' : 'muted'}`}>{note}</p>}
    </div>
  );
};
