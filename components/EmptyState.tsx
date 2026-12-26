import type { ReactNode } from 'react';

export const EmptyState = ({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center px-4 py-14 text-center">
    <div className="hex mb-4 flex h-20 w-20 items-center justify-center bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-200">{icon}</div>
    <h3 className="mb-1.5 text-lg font-bold">{title}</h3>
    <p className="muted mb-6 max-w-sm">{description}</p>
    {action}
  </div>
);
