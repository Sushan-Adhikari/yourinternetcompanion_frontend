import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from './Button';

export const RecoveryCode = ({ code, onDone }: { code: string; onDone: () => void }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p>There is no email address on your account, so this code is the only way back in if you forget your password. Write it down now. It will not be shown again.</p>
      <p className="my-5 select-all break-words rounded-xl bg-slate-100 p-4 text-center text-xl font-bold tracking-wider text-slate-900 dark:bg-slate-800 dark:text-white" data-testid="code">{code}</p>
      <div className="flex flex-wrap gap-3"><Button variant="outline" icon={copied ? <Check size={18} /> : <Copy size={18} />} onClick={() => navigator.clipboard.writeText(code).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy'}</Button><Button className="flex-1" onClick={onDone}>I have saved it</Button></div>
    </div>
  );
};
