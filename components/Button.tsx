import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'honey' | 'outline' | 'ghost' | 'danger' | 'light'; size?: 'sm' | 'md' | 'lg'; isLoading?: boolean; icon?: ReactNode }
const VARIANTS = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
  honey: 'bg-honey-400 text-honey-900 hover:bg-honey-300',
  outline: 'border border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800',
  ghost: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  light: 'bg-white text-indigo-700 hover:bg-indigo-50',
};
const SIZES = { sm: 'px-3.5 py-2 text-sm', md: 'px-5 py-2.5', lg: 'px-6 py-3.5 text-lg' };

export const Button = ({ children, variant = 'primary', size = 'md', isLoading, className = '', disabled, icon, type = 'button', ...props }: ButtonProps) => (
  <button type={type} disabled={isLoading || disabled} aria-busy={isLoading || undefined}
    className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`} {...props}>
    {isLoading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> : icon}
    {children}
  </button>
);
