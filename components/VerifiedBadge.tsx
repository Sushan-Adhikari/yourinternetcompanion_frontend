import { BadgeCheck } from 'lucide-react';
export const VerifiedBadge = ({ size = 16 }: { size?: number }) => <span title="Verified by the people who run this site" className="inline-flex shrink-0"><BadgeCheck size={size} className="fill-indigo-600 text-white dark:fill-indigo-400 dark:text-slate-900" role="img" aria-label="Verified" /></span>;
