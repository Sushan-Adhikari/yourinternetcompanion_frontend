export const Skeleton = ({ className = '' }: { className?: string }) => <div className={`animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800 ${className}`} />;

/** What a list looks like while it loads, or the reason it did not. */
export const Loading = ({ error, retry, rows = 3, tall = 'h-28' }: { error?: string; retry?: () => void; rows?: number; tall?: string }) => error
  ? <div role="alert" className="card p-6 text-center"><p className="mb-3">{error}</p>{retry && <button type="button" className="link" onClick={retry}>Try again</button>}</div>
  : <div className="space-y-4" aria-label="Loading" role="status">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className={tall} />)}</div>;
